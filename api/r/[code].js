// Vercel Serverless Function: /api/r/[code].js
// Đọc Google Sheet → có url thì 302 redirect, không có url thì hiện trang thông tin

export default async function handler(req, res) {
  const code = String(req.query.code ?? "").replace(/\/+$/, "").trim();
  if (!code) return res.status(400).send("Missing QR code");

  // Không cache, để điện thoại không giữ link cũ
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  try {
    const items = await loadItems();
    const item = items.find((i) => i.code === code);

    if (!item) {
      return sendPage(res, 404, "❌ QR code không hợp lệ", [["Code", code]]);
    }
    if (/^https?:\/\//i.test(item.url ?? "")) {
      return res.redirect(302, item.url);
    }
    // Google Sheet hay tự đổi link vừa dán thành tiêu đề trang, CSV chỉ còn chữ
    const urlError = /^[^\s]+\.[^\s]+$/.test(item.url ?? "")
      ? "⚠️ Link thiếu https://"
      : "⚠️ Cột url trong Sheet đang là chữ, không phải link. Dán lại bằng Ctrl+Shift+V";
    return sendPage(res, 200, item.label || code, [
      ["Code", code],
      ["Vị trí", item.location],
      ["Ghi chú", item.note],
      [urlError, item.url],
    ]);
  } catch (err) {
    console.error("SHEET_ERROR", err);
    return sendPage(res, 500, "Hệ thống tạm gián đoạn, vui lòng quét lại sau", []);
  }
}

// Google Sheet phải được publish dạng CSV: File → Share → Publish to web → CSV
// Trả về mảng object theo tên cột: { code, url, label, location, note }
async function loadItems() {
  const r = await fetch(process.env.SHEET_CSV_URL, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error("Sheet HTTP " + r.status);

  const [header, ...rows] = parseCsv((await r.text()).replace(/^\uFEFF/, ""));
  const names = header.map((h) => h.toLowerCase());
  if (!names.includes("code")) throw new Error("Sheet không có cột 'code'");

  return rows.map((row) => Object.fromEntries(names.map((n, i) => [n, row[i]])));
}

// Đọc đúng dấu phẩy, ngoặc kép và xuống dòng trong ô (giống hàm trong public/index.html)
function parseCsv(text) {
  const rows = [[]];
  for (const m of text.matchAll(/(?:"((?:[^"]|"")*)"|([^,\r\n]*))(,|\r?\n|$)/g)) {
    rows.at(-1).push((m[1]?.replaceAll('""', '"') ?? m[2]).trim());
    if (m[3] !== ",") rows.push([]);
  }
  return rows;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function sendPage(res, status, title, fields) {
  const body = fields
    .filter(([, value]) => value)
    .map(([name, value]) => `<p><small>${name}</small><br>${esc(value)}</p>`)
    .join("");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(status).send(`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
  body { font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 20px; color: #222; }
  p { white-space: pre-line; overflow-wrap: anywhere; line-height: 1.5; }
  small { color: #666; }
</style>
</head>
<body><h2>${esc(title)}</h2>${body}</body>
</html>`);
}
