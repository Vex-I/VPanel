import Content from "../models/content.js";
import { renderMarkdown, wikilinkRender } from '../services/renderMarkdown.js';

//TODO: Implement Pagination.

// Fields managed by the server or used as the lookup key; never taken from the request body.
const PROTECTED_FIELDS = new Set(["_id", "__v", "createdAt", "updatedAt", "slug"]);
const EDITABLE_FIELDS = Object.keys(Content.schema.paths).filter((f) => !PROTECTED_FIELDS.has(f));

const pickEditable = (body) => {
    const picked = {};
    for (const field of EDITABLE_FIELDS) {
        if (body[field] !== undefined && body[field] !== null) picked[field] = body[field];
    }
    return picked;
};

const render = (markdown, method) => (
    method === "obsidian" ? wikilinkRender(markdown) : renderMarkdown(markdown)
);

const findContent = (baseFilter) => async (req, res) => {
    const { tags, slug, type } = req.query;

    if (slug) {
        const content = await Content.find({ ...baseFilter, slug });
        return res.status(200).json(content);
    }

    const filter = { ...baseFilter };
    if (tags) filter['tags.name'] = { $in: Array.isArray(tags) ? tags : [tags] };
    if (type) filter.type = type;

    const content = await Content.find(filter);
    if (content.length === 0) {
        return res.status(404).json({ message: "No content found." });
    }
    res.status(200).json(content);
};

// Public: published content only.
export const getContent = findContent({ published: true });

// Authenticated: includes unpublished content.
export const getAllContent = findContent({});

// Accepts either a JSON body { contentList: [...] } or a single item as
// (multipart) form fields.
export const createContent = async (req, res) => {
    const items = Array.isArray(req.body.contentList) ? req.body.contentList : [req.body];

    const docs = items.map((item) => new Content({ ...pickEditable(item), slug: item.slug }));
    // Validate everything up front so one bad item doesn't leave a partial insert.
    await Promise.all(docs.map((doc) => doc.validate()));

    const created = await Content.insertMany(docs);
    res.status(201).json(created);
};

export const updateContent = async (req, res) => {
    const { slug } = req.body;
    if (!slug) return res.status(400).json({ message: "No slug specified" });

    const content = await Content.findOneAndUpdate(
        { slug },
        { $set: pickEditable(req.body) },
        { new: true, runValidators: true }
    );

    if (!content) {
        return res.status(404).json({ message: "Content not found" });
    }
    res.status(200).json(content);
};

export const incrementRead = async (req, res) => {
    const result = await Content.updateOne(
        { slug: req.params.slug, published: true },
        { $inc: { reader: 1 } }
    );
    if (result.matchedCount === 0) {
        return res.status(404).json({ message: "Content not found" });
    }
    res.status(200).json({ message: "Incremented Reader" });
};

export const deleteContent = async (req, res) => {
    const { slug } = req.query;
    if (!slug) return res.status(400).json({ message: "No slug specified" });

    const content = await Content.findOneAndDelete({ slug });
    if (!content) {
        return res.status(404).json({ message: "Content not found" });
    }
    res.status(200).json({ message: "Content deleted successfully" });
};

// Slug may be given as a path parameter (/content/rerender/:slug) or as ?slug=.
export const rerenderMarkdown = async (req, res) => {
    const slug = req.params.slug ?? req.query.slug;
    if (!slug) return res.status(400).json({ message: "No slug specified" });

    const content = await Content.findOne({ slug });
    if (!content) {
        return res.status(404).json({ message: "No content with the specified slug exists" });
    }
    if (!content.markdown) {
        return res.status(400).json({ message: "The specified Content entry does not have any markdown file associated with it" });
    }

    content.html = await render(content.markdown, req.headers["method"]);
    await content.save();
    res.status(200).json({ message: "Successfully re-rendered markdown" });
};
