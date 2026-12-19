# Slide thuyết trình Học tăng cường (FIT@HCMUS Style)

- **Slide trực tuyến (GitHub Pages):** https://wuandring.github.io/slidev-rl/
- **Bản PDF dự phòng (47 trang):** [`slides-backup.pdf`](./slides-backup.pdf)

Dự án **Slidev + Vue 3 + TypeScript** cho bài thuyết trình tiếng Việt (~70 phút, **47 slide**, chia 2 người trình bày), thiết kế theo phong cách học thuật tối giản **FIT@HCMUS** (nền trắng sạch `#FFFFFF`, một màu nhấn xanh dương FIT `#004B8D`, font `Roboto` đóng gói offline), kèm **Cây kỹ năng mở khóa 5 chặng** và **10 demo tương tác tối giản dễ bấm chuột khi thuyết trình**.

## 1. Chạy slide thuyết trình

```bash
cd slidev-rl
npm install
npm run dev
```

- Mở trình duyệt tại `http://localhost:3030/` (bấm phím **`P`** hoặc vào `/presenter` để xem Presenter Notes tiếng Việt và thời lượng từng slide).

## 2. Phân công trình bày (~70 phút · 47 slide)

- **Phần 1 — Bùi Phương Nam (Slide 01–23, ~35 phút):** Bìa, Cây kỹ năng tổng quan, Động lực RL, Vòng lặp Tác tử–Môi trường, Khung MDP & Online Learning, Tổng thưởng & $\gamma$, Model-Based Learning (Bản đồ Chữ thập), Vì sao sang Model-Free Learning (Expected Age), Passive RL & Direct Evaluation, Hạn chế Direct Evaluation, Lấy mẫu kiểu Bellman, TD Learning (Temporal Difference) & EMA, Demo TD, Chặng 1 Cây kỹ năng (sang Active RL), Vì sao cần $Q(s,a)$, Q-Value Iteration, Q-Learning, Off-Policy Learning, Điều kiện hội tụ, Bài tập nhanh, Chuyển tiếp Phần 2.
- **Phần 2 — Nguyễn Lê Minh Quân (Slide 24–47, ~35 phút):** Demo Gridworld Hai Đích (Luật chơi / Q-Learning từng bước 4 pha), Exploration vs. Exploitation, $\varepsilon$-Greedy, Gridworld: Huấn luyện & Đánh giá các mức $\varepsilon$, Hạn chế $\varepsilon$ cố định, Hàm khám phá $f(u,n) = u + k/n$ & Modified Q-Update, Demo $f(u,n)$, Regret, Thí nghiệm so sánh 4 chiến lược, Chặng 2 Cây kỹ năng, Giới hạn Bảng Q, Đặc trưng & Hàm Q tuyến tính, Approximate Q-Learning & Ví dụ “Bị ma bắt”, Demo Mini-Pacman, Least Squares & Gradient Descent, Thiếu đặc trưng & Overfitting, Policy Search, Cây kỹ năng hoàn chỉnh, Bảng đối chiếu, Cảm ơn & tài liệu tham khảo.

## 3. Kiểm thử, Build & Xuất PDF

```bash
npm test                     # Kiểm thử đơn vị engine RL (Vitest)
npm run build                # Build bản tĩnh SPA vào dist/
npm run qa                   # Playwright + Edge kiểm tra 47/47 slide và 13 bài kiểm thử demo
node scripts/export-pdf.mjs  # Xuất bản PDF vector 47 trang (slides-backup.pdf)
```
