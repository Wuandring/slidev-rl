# AGENTS.md — slidev-rl

Bộ slide thuyết trình tiếng Việt về Học Tăng Cường (Reinforcement Learning), 47 slide / ~70 phút, 2 người trình bày, phong cách FIT@HCMUS. Có 10 demo tương tác chạy offline. Deploy lên GitHub Pages khi push vào `main`.

## Stack
- Slidev 51 + Vue 3 + TypeScript, Node >= 20 (máy local đang dùng Node 26), npm (có `package-lock.json`).
- Test: Vitest. QA giao diện: Playwright-core + Microsoft Edge (đường dẫn Edge viết cứng trong `scripts/verify-slides.mjs`).

## Lệnh
- Cài: `npm ci --include=dev` (máy này đặt `NODE_ENV=production`, thiếu `--include=dev` sẽ không có vitest).
- Chạy slide: `npm run dev` → http://localhost:3030 (phím `P` hoặc `/presenter` để xem ghi chú).
- Test engine RL: `npm test`
- Build: `npm run build` → `dist/`
- QA 47/47 slide + demo: `npm run qa` (cần build trước)
- Xuất PDF: `node scripts/export-pdf.mjs` → `slides-backup.pdf`

## Cấu trúc
- `slides.md` — toàn bộ 47 slide; mỗi slide có frontmatter (`layout`, `title`, `section`) và ghi chú người nói trong `<!-- ... -->` (người trình bày, thời lượng, nguồn CS188, lời dẫn).
- `layouts/` — `cover`, `section`, `default`.
- `components/` — demo Vue (GridWorldDemo, TDWalkthrough, ApproxPacmanDemo, ExplorationLab...).
- `lib/` — logic thuần TS: `rl-engine.ts` (TD, Q-learning, ε-greedy), `approx-q.ts`, `cross-map.ts`, `slide-hook.ts`.
- `tests/rl-engine.test.ts` — unit test cho `lib/`.
- `style.css` — theme FIT; `.github/workflows/deploy.yml` — CI test + build + Pages.

## Quy ước
- Nội dung slide và ghi chú viết tiếng Việt, có dấu, UTF-8.
- Giữ phong cách: nền trắng `#FFFFFF`, màu nhấn xanh FIT `#004B8D`, font Roboto / Be Vietnam Pro tải offline (không dùng font CDN, `fonts.provider: none`).
- Giữ đúng 47 slide và phân công (Người 1 — Bùi Phương Nam, 24120502: slide 01–23; Người 2 — Nguyễn Lê Minh Quân, 24120219: slide 24–47); đổi số slide thì sửa `TOTAL_SLIDES` trong `scripts/verify-slides.mjs` và README.
- Logic thuật toán để trong `lib/` và có test; component chỉ lo hiển thị.
- Công thức dùng KaTeX (`$...$`); mỗi ký hiệu mới cần chú thích trên slide.
- Thuật ngữ đối chiếu CS188; từ chưa có bản dịch học thuật thống nhất thì giữ tiếng Anh. Mỗi demo có dòng `fit-task` (Đề bài) 1 dòng; ghi chú mỗi slide có dòng "Chuyển tiếp → slide N". Đổi thứ tự slide thì sửa các chỉ số slide trong `scripts/verify-slides.mjs`.
- Trước khi xong việc: `npm test` và `npm run build` phải qua.
