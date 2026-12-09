import multer from 'multer';

export const notFound = (req, res) => {
    res.status(404).json({ message: "Not found" });
};

// Central error handler. Express 5 forwards errors thrown in async handlers here.
// Client errors get a useful message; server errors are logged and never
// leak stacks, internal messages or request bodies.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
    if (err instanceof multer.MulterError || err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
        const fields = Object.keys(err.keyValue ?? err.writeErrors?.[0]?.err?.keyValue ?? {});
        return res.status(409).json({ message: `Duplicate value for: ${fields.join(", ") || "unique field"}` });
    }
    // Errors with an explicit 4xx status, e.g. malformed JSON bodies or rejected uploads.
    const status = err.status ?? err.statusCode;
    if (status >= 400 && status < 500) {
        return res.status(status).json({ message: err.expose === false ? "Bad request" : err.message });
    }

    console.error(err);
    res.status(500).json({ message: "Internal server error" });
};
