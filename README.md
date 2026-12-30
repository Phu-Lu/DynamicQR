# Dynamic QR Code System

QR code tĩnh → redirect URL động — đổi link không cần in lại QR.

## Hướng dẫn dùng

**Thêm món mới**

1. Mở Google Sheet, thêm một dòng:

   | code | url | label | location | note |
   |---|---|---|---|---|
   | BOOK001 | | Nhà Giả Kim | Kệ 2 | Cho Nam mượn |
   | CARD01 | https://... | eCard | | |

2. Chờ khoảng 5 phút.
3. Mở https://dynamic-qr-orcin.vercel.app → **Tải Sheet** → **Tải PNG** → in.

**Quét ra gì?**

- Có `url`: mở link đó.
- Không có `url`: hiện tên, vị trí, ghi chú.

**Đổi link hoặc thông tin:** sửa trong Sheet, chờ khoảng 5 phút. Không cần in lại tem.

**Quy tắc**

- `code`: viết liền, không dấu, không trùng. Phân biệt chữ hoa và thường. **In tem rồi thì đừng đổi.**
- `url`: dán bằng **Ctrl + Shift + V**, ô phải hiện nguyên chữ `https://...`. Dán thường thì Google Sheet có thể đổi link thành tiêu đề trang, và app không đọc được link nữa.
- Giữ nguyên tên các cột, và để `code`, `url`, `label` là 3 cột đầu theo đúng thứ tự.
- Giữ viền trắng quanh QR, in thử một tem trước khi in nhiều.
- Sheet là public: đừng ghi giá trị tài sản, số serial, chỗ cất đồ quý.

**Khi bị lỗi**

| Thấy gì | Làm gì |
|---|---|
| "QR code không hợp lệ" | Kiểm tra `code` trong Sheet, hoặc chờ thêm vài phút |
| "Link thiếu https://" | Thêm `https://` vào cột `url` |
| "Cột url ... không phải link" | Xóa ô `url`, dán lại link bằng Ctrl + Shift + V |
| "Hệ thống tạm gián đoạn" | Thử lại sau. Nếu vẫn bị, kiểm tra Sheet còn Publish to web dạng CSV không |

**Sửa code:** commit rồi `git push`, Vercel tự deploy.

**Đừng xóa hay đổi tên** project trên Vercel. Mất địa chỉ `dynamic-qr-orcin.vercel.app` là mọi tem đã in chết theo.

---

## Cấu trúc

```
DynamicQR/
├── api/r/[code].js      # Vercel serverless function
├── public/index.html    # Trang tạo QR code PNG
├── vercel.json          # Routing config
└── README.md
```

---

## Cài từ đầu: Bước 1 — Setup Google Sheet

1. Tạo Google Sheet mới
2. Tạo header row: `code`, `url`, `label`, `location`, `note` (`location` và `note` không bắt buộc)
3. **Publish to web:**
   - File → Share → Publish to web
   - Chọn tab chứa data → Format: **CSV**
   - Nhấn Publish → Copy URL
4. Dán URL đó vào ô `sheetUrl` trong `public/index.html` để trang tạo QR điền sẵn

---

## Cài từ đầu: Bước 2 — Deploy lên Vercel

1. Vào Vercel → import repo GitHub này
2. Settings → Environment Variables → thêm `SHEET_CSV_URL` = URL CSV từ Google Sheet
3. Redeploy một lần để nhận biến môi trường

Từ đó mỗi lần push lên `main` là Vercel tự deploy. URL có dạng: `https://your-app.vercel.app`

---

## Flow

```
QR vật lý được scan
      ↓
your-app.vercel.app/r/ABC123
      ↓
Vercel đọc Google Sheet
      ↓
Có url → 302 redirect; không có url → trang thông tin
```
