# Taomod — BlockForge

Web tự động build mod Minecraft Java (`.jar`) và Bedrock/PE (`.mcpack`, `.mcaddon`).

## Cách đưa web lên GitHub Pages

### Cách 1 (Khuyên dùng — bản đầy đủ React)
1. Đẩy toàn bộ mã nguồn (bao gồm `.github/workflows/deploy.yml`) lên nhánh `main` của GitHub repo.
2. Vào **Settings → Pages → Build and deployment → Source** và chọn **GitHub Actions**.
3. Chờ tab **Actions** chạy xong (~1 phút), web sẽ hiển thị tại địa chỉ GitHub Pages của bạn.

> Lưu ý: GitHub Pages chỉ host giao diện tĩnh nên tính năng AI Gemini cần chạy kèm máy chủ `server.ts`. Chức năng dán code, chọn mẫu và tự build mod `.jar` / `.mcpack` / `.mcaddon` vẫn hoạt động đầy đủ trên trình duyệt.

### Cách 2 (Chỉ upload 3 file HTML / CSS / JS)
Nếu bạn muốn bật GitHub Pages kiểu **Deploy from a branch** (`main` / `(root)`):
- Lấy 3 file trong thư mục `public/web/` (`index.html`, `style.css`, `script.js`) và đặt thẳng vào **thư mục gốc** của repo GitHub Pages.
- Không dùng `index.html` ở gốc của bản React vì file đó gọi `/src/main.tsx` cần bước build Vite.