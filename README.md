# Slide thuyết trình Học Tăng Cường (FIT@HCMUS Style)

- **Slide trực tuyến (GitHub Pages):** https://wuandring.github.io/slidev-rl/
- **Bản PDF dự phòng (40 trang):** [`slides-backup.pdf`](./slides-backup.pdf)

Dự án **Slidev + Vue 3 + TypeScript** cho bài thuyết trình tiếng Việt (70 phút, **40 slide**, chia 2 người nói), thiết kế theo phong cách học thuật tối giản **FIT@HCMUS** (nền trắng sạch `#FFFFFF`, một màu nhấn xanh dương FIT `#004B8D`, font `Roboto` đóng gói offline, mỗi slide tách ý thoáng chữ, công thức có chú thích từng ký hiệu), kèm **10 demo tương tác trực quan chạy offline**.

## 1. Chạy slide thuyết trình

```bash
cd slidev-rl
npm install
npm run dev
```

- Mở trình duyệt tại `http://localhost:3030/` (bấm phím **`P`** hoặc vào `/presenter` để xem Presenter Notes tiếng Việt và thời lượng từng slide).

## 2. Phân công và thời lượng (70 phút · 40 slide)

- **Mở đầu & Phần 1 — Người 1 (Slide 01–20, 35 phút):** Bìa, Nội dung, Vòng lặp Robot–Môi trường, Khung MDP, Tổng thưởng & $\gamma$, Phân loại RL, Model-Based & Direct Evaluation (Bản đồ Chữ thập), Ý tưởng & Công thức TD Learning, Demo TD + thanh kéo co $\alpha$, Vì sao cần $Q(s,a)$, Q-Learning, Off-policy, Hội tụ, Bài tập nhanh, Tóm tắt & Câu hỏi chuyển tiếp.
- **Phần 2 — Người 2 (Slide 21–40, 30 phút nội dung + 5 phút hỏi đáp):** Khám phá vs. Khai thác, $\varepsilon$-Greedy, Demo Gridworld Hai Đích (Luật chơi / Từng bước 4 pha / Huấn luyện & Đánh giá), Thí nghiệm so sánh 4 chiến lược, Công thức & Demo Hàm khám phá $f(u,n) = u + k/n$, Regret, Giới hạn Bảng Q, Đặc trưng & Q Tuyến Tính, Cập nhật trọng số $w$ & Ví dụ “Bị Ma Bắt”, Demo Mini-Pacman (tia đo tới Mồi & Ma + Ngõ cụt), Sai số Bình phương, Quá khớp (Overfitting), Policy Search, Tổng kết 4 phương pháp & Hỏi đáp.

## 3. Kiểm thử, Build & Xuất PDF

```bash
npm test                     # Kiểm thử đơn vị engine RL (Vitest)
npm run build                # Build bản tĩnh SPA vào dist/
npm run qa                   # Playwright + Edge kiểm tra 40/40 slide và các demo
node scripts/export-pdf.mjs  # Xuất bản PDF vector 40 trang (slides-backup.pdf)
```
