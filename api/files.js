const { list, del } = require("@vercel/blob");

const PASSCODE = process.env.DROPBOX_PASSCODE || "4488";

module.exports = async function handler(req, res) {
    const passcode = req.headers["x-passcode"];
    if (passcode !== PASSCODE) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    try {
        if (req.method === "GET") {
            const { blobs } = await list({ prefix: "shared/" });
            const files = blobs.map((b) => ({
                url: b.url,
                downloadUrl: b.downloadUrl || b.url,
                name: b.pathname.replace(/^shared\//, ""),
                size: b.size,
                uploadedAt: b.uploadedAt,
            }));
            return res.status(200).json({ files });
        }

        if (req.method === "DELETE") {
            const url = req.query.url || req.body?.url;
            if (!url) {
                return res.status(400).json({ error: "Missing file url" });
            }
            await del(url);
            return res.status(200).json({ ok: true });
        }

        return res.status(405).json({ error: "Method not allowed" });
    } catch (err) {
        return res.status(500).json({ error: err.message || "Storage error" });
    }
};
