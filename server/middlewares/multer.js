import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";

const uploadDir = path.resolve("public");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set([
    "application/pdf",
    "application/x-pdf",
]);

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname || "").toLowerCase() === ".pdf" ? ".pdf" : ".bin";
        const randomName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
        cb(null, randomName);
    },
});

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const isPdf = ALLOWED_MIME_TYPES.has(file.mimetype) || ext === ".pdf";
    if (!isPdf) {
        const err = new Error("Only PDF resume files (.pdf, max 5 MB) are supported.");
        err.statusCode = 400;
        return cb(err, false);
    }
    cb(null, true);
};

export const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 },
});
