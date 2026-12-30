# Dynamic QR Code System

QR code tĩnh → redirect URL động — đổi link không cần in lại QR.

## Cấu trúc

```
DynamicQR/
├── api/r/[code].js      # Vercel serverless function
├── public/index.html    # Trang tạo QR code PNG
├── vercel.json          # Routing config
└── README.md
```

---

## Bước 1 — Setup Google Sheet

1. Tạo Google Sheet mới
2. Tạo header row: `code`, `url`, `label`, `location`, `note` (`location` và `note` không bắt buộc)
3. Thêm data:
   ```
   code      | url                        | label         | location | note
   ABC123    | https://san-pham-a.com     | Sản phẩm A    |          |
   BOOK001   |                            | Nhà Giả Kim   | Kệ 2     | Cho Nam mượn
   ```
   - Có `url` (phải bắt đầu bằng `https://`) → redirect
   - Không có `url` → hiện trang thông tin (tên, vị trí, ghi chú)
   - Sheet này public: đừng ghi giá trị tài sản, số serial, chỗ cất đồ quý
4. **Publish to web:**
   - File → Share → Publish to web
   - Chọn tab chứa data → Format: **CSV**
   - Nhấn Publish → Copy URL

---

## Bước 2 — Deploy lên Vercel

1. Vào Vercel → import repo GitHub này
2. Settings → Environment Variables → thêm `SHEET_CSV_URL` = URL CSV từ Google Sheet
3. Redeploy một lần để nhận biến môi trường

Từ đó mỗi lần push lên `main` là Vercel tự deploy. URL có dạng: `https://your-app.vercel.app`

---

## Bước 3 — Tạo QR codes

1. Mở `https://your-app.vercel.app` (link production, vì trang này ghi địa chỉ đang mở vào QR)
2. Kiểm tra URL Sheet đã điền sẵn → bấm **Tải Sheet**
3. Tải PNG từng cái hoặc **Tải tất cả**

URL Sheet điền sẵn nằm ở ô `sheetUrl` trong `public/index.html`.

---

## Đổi link (không cần in lại QR!)

1. Mở Google Sheet
2. Sửa cột `url` của code cần đổi
3. Xong — Google có thể mất khoảng 5 phút để cập nhật CSV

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
