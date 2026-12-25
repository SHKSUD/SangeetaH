const { put } = require("@vercel/blob");

const PASSCODE = process.env.DROPBOX_PASSCODE || "4488";

module.exports = async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const passcode = req.headers["x-passcode"];
    if (passcode !== PASSCODE) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    const rawName = req.headers["x-filename"] || "file";
    const fileName = decodeURIComponent(rawName).replace(/[^a-zA-Z0-9._\-\s()]/g, "_");

    try {
        const blob = await put(`shared/${fileName}`, req, {
            access: "public",
            addRandomSuffix: false,
        });
        return res.status(200).json({
            url: blob.url,
            downloadUrl: blob.downloadUrl || blob.url,
            name: fileName,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || "Upload failed" });
    }
};

module.exports.config = {
    api: {
        bodyParser: false,
    },
};
