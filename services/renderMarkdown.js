import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkWikiLink from "remark-wiki-link";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";

const defaultProcessor = unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeStringify);

//Parse the obsidian wiki links inside the markdown into the standard
//hyperlink format for markdown.
//The destination of the hyperlink is simply /[title], with the title
//being forced into lowercase and whitespaces replaced by dash.
//Then, turn it into HTML.
const wikilinkProcessor = unified()
    .use(remarkParse)
    .use(remarkWikiLink)
    .use(remarkRehype)
    .use(rehypeStringify);

export const renderMarkdown = async (md) => String(await defaultProcessor.process(md));

export const wikilinkRender = async (md) => String(await wikilinkProcessor.process(md));
