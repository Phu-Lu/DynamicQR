# Dynamic QR Code System

QR code tĩnh → redirect URL động — đổi link không cần in lại QR.

## Cấu trúc

```
dynamic-qr/
├── api/r/[code].js      # Vercel serverless function
├── vercel.json          # Routing config
├── scripts/
│   └── generate_qr.py  # Tạo QR code PNG
└── README.md
```

---

## Bước 1 — Setup Google Sheet

1. Tạo Google Sheet mới
2. Tạo header row: `code`, `url`, `label`
3. Thêm data:
   ```
   code      | url                        | label
   ABC123    | https://san-pham-a.com     | Sản phẩm A
   XYZ789    | https://san-pham-b.com     | Sản phẩm B
   ```
4. **Publish to web:**
   - File → Share → Publish to web
   - Chọn tab chứa data → Format: **CSV**
   - Nhấn Publish → Copy URL

---

## Bước 2 — Deploy lên Vercel

```bash
# Cài Vercel CLI
npm i -g vercel

# Vào thư mục project
cd dynamic-qr

# Deploy
vercel

# Set environment variable
vercel env add SHEET_CSV_URL
# Paste URL CSV từ Google Sheet vào
```

Sau deploy mày có URL kiểu: `https://your-app.vercel.app`

---

## Bước 3 — Tạo QR codes

```bash
cd scripts

# Cài thư viện
pip install qrcode pillow requests

# Sửa 2 dòng config trong generate_qr.py:
# SHEET_CSV_URL = "https://docs.google.com/..."  ← URL CSV của mày
# VERCEL_BASE_URL = "https://your-app.vercel.app/r"  ← URL Vercel của mày

# Chạy
python generate_qr.py
```

QR PNG sẽ xuất ra thư mục `qr_output/`

---

## Đổi link (không cần in lại QR!)

1. Mở Google Sheet
2. Sửa cột `url` của code cần đổi
3. Xong — có hiệu lực ngay lập tức ✅

---

## Flow

```
QR vật lý được scan
      ↓
your-app.vercel.app/r/ABC123
      ↓
Vercel đọc Google Sheet
      ↓
302 redirect → URL thực tế
```
