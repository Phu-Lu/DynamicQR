// Vercel Serverless Function: /api/r/[code].js
// Đọc Google Sheet → 302 redirect đến URL thực

export default async function handler(req, res) {
  const { code } = req.query;

  if (!code) {
    return res.status(400).send("Missing QR code");
  }

  try {
    // Google Sheet phải được publish dạng CSV
    // Vào Sheet → File → Share → Publish to web → CSV
    const SHEET_CSV_URL = process.env.SHEET_CSV_URL;

    const response = await fetch(SHEET_CSV_URL);
    const text = await response.text();

    // Parse CSV đơn giản
    const rows = text.trim().split("\n").map((row) => row.split(","));

    // rows[0] = header: code, url, label
    // rows[1..] = data
    const match = rows.slice(1).find((row) => row[0]?.trim() === code.trim());

    if (!match) {
      return res.status(404).send(`
        <html>
          <body style="font-family:sans-serif;text-align:center;padding:40px">
            <h2>❌ QR code không hợp lệ</h2>
            <p>Code: <code>${code}</code></p>
          </body>
        </html>
      `);
    }

    const targetUrl = match[1]?.trim();

    if (!targetUrl) {
      return res.status(404).send("URL not configured");
    }

    // 302 redirect — temporary (không cache, đổi link được ngay)
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    return res.redirect(302, targetUrl);
  } catch (err) {
    console.error(err);
    return res.status(500).send("Server error: " + err.message);
  }
}
