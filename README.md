# Taomod — BlockForge

Web tự động đóng gói mod Minecraft Java (`.jar`) và Bedrock/PE (`.mcpack`, `.mcaddon`).

## 3 file chính đặt ngay ở thư mục gốc
- `index.html` — Giao diện chính (mẫu code, cấu hình, icon, lịch sử, hướng dẫn, nút Sáng / Tối)
- `style.css` — Giao diện xanh dương & trắng + chế độ tối, tối ưu cho điện thoại và máy tính
- `script.js` — Logic tự nhận diện, đóng gói `.mcaddon` / `.mcpack` / `.jar` / Gradle `.zip`, lưu lịch sử

## Đưa lên GitHub Pages
1. Đẩy cả repo (hoặc chỉ 3 file `index.html`, `style.css`, `script.js` + `.nojekyll`) lên nhánh `main`.
2. Vào **Settings → Pages → Build and deployment → Source** chọn **Deploy from a branch** → nhánh `main` → thư mục **`/ (root)`** → **Save**.
3. Hoặc chọn **GitHub Actions** (đã có sẵn `.github/workflows/deploy.yml`).

> Tính năng AI Gemini cần chạy kèm máy chủ `server.ts`. Khi chạy tĩnh trên GitHub Pages, toàn bộ tính năng dán code, 8 mẫu code, cấu hình, lịch sử, lưu ý và build mod offline vẫn hoạt động đầy đủ.