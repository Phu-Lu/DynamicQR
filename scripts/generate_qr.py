"""
generate_qr.py
Đọc Google Sheet CSV → tạo QR code PNG cho từng code

Cài đặt:
    pip install qrcode pillow requests

Chạy:
    python generate_qr.py
"""

import csv
import io
import os
import requests
import qrcode
from PIL import Image

# ── CONFIG ──────────────────────────────────────────────
# URL CSV từ Google Sheet (publish to web)
SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRoCjiUPXEq7HYOPwUQhJ7CL__MbrdoJP1I9myIZhQ3qP1SIxH9ypdmA6X8LrAFGyORJU2xc7zdli48/pub?gid=0&single=true&output=csv"

# Base URL của Vercel app
VERCEL_BASE_URL = "https://dynamic-qr-orcin.vercel.app/r"

# Thư mục output
OUTPUT_DIR = "qr_output"
# ────────────────────────────────────────────────────────


def fetch_sheet_data(url):
    resp = requests.get(url)
    resp.raise_for_status()
    reader = csv.DictReader(io.StringIO(resp.text))
    return list(reader)


def generate_qr(code, label=""):
    qr_url = f"{VERCEL_BASE_URL}/{code}"

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=4,
    )
    qr.add_data(qr_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white").convert("RGB")

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    filename = f"{OUTPUT_DIR}/{code}.png"
    img.save(filename)

    print(f"✅ {code} → {qr_url}  [{label}]  saved: {filename}")
    return filename


def main():
    print(f"📥 Đang đọc Sheet...")
    rows = fetch_sheet_data(SHEET_CSV_URL)

    print(f"🔧 Tạo {len(rows)} QR codes...\n")
    for row in rows:
        code = row.get("code", "").strip()
        label = row.get("label", "").strip()
        if code:
            generate_qr(code, label)

    print(f"\n✨ Xong! QR codes lưu tại thư mục: ./{OUTPUT_DIR}/")


if __name__ == "__main__":
    main()
