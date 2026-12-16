---
theme: default
title: Học Tăng Cường (Reinforcement Learning)
lang: vi
colorSchema: light
aspectRatio: 16/9
canvasWidth: 1280
transition: fade
fonts:
  provider: none
layout: cover
---

# Học Tăng Cường
<p style="font-size: 32px; font-weight: 700; color: #52525B; margin-top: -4px;">Reinforcement Learning</p>

<div style="width: 64px; height: 2px; background: #004B8D; margin: 12px 0;"></div>

Từ thử và sai đến Q-Learning &amp; Q-Learning Xấp Xỉ

<div style="margin-top: 28px; font-size: 23px; color: #52525B; line-height: 1.55;">
  Trình bày: <strong>Người 1 &amp; Người 2</strong> &nbsp;·&nbsp; Thời lượng: ~70 phút (40 slide kèm demo trực tiếp)
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 0.5 phút · Nguồn: CS188 L10 trang 1–3, L11 trang 1–2.

Lời dẫn:
"Xin chào thầy/cô và các bạn. Hôm nay nhóm mình trình bày chủ đề Học tăng cường (Reinforcement Learning), tham khảo từ bài giảng CS188 UC Berkeley.
Trong bài toán này, tác tử chưa có sẵn bản đồ hay đáp án đúng; nó tự thử hành động, nhận phần thưởng và học từ trải nghiệm. Bài gồm 2 phần kèm các mô phỏng trực quan ngay trên slide."
-->

---
layout: default
title: "Nội dung trình bày"
section: "Tổng quan"
---

<div class="fit-two-col" style="margin-top: 28px;">
  <div>
    <div class="fit-col-heading">Phần 1 · Người 1 (35 phút)</div>
    <ul>
      <li>Vòng lặp Tác tử – Môi trường &amp; MDP</li>
      <li>Học có mô hình vs. Không mô hình</li>
      <li>Học sai phân thời gian (TD Learning)</li>
      <li>Thuật toán Q-Learning &amp; bài tập</li>
    </ul>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Phần 2 · Người 2 (30p + 5p hỏi đáp)</div>
    <ul>
      <li>Đánh đổi Khám phá vs. Khai thác</li>
      <li>Demo Gridworld &amp; thí nghiệm ε</li>
      <li>Hàm khám phá &amp; chi phí học (Regret)</li>
      <li>Q-Learning Xấp Xỉ &amp; Demo Pacman</li>
    </ul>
  </div>
</div>

<div class="fit-note-line">
  Slide 01–20: Người 1 &nbsp;|&nbsp; Slide 21–39: Người 2 &nbsp;|&nbsp; Slide 40: Hỏi đáp chung (5 phút)
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.0 phút · Nguồn: Bố cục tổng hợp từ L10 & L11.

Lời dẫn:
"Buổi trình bày dài khoảng 70 phút, chia đều 2 phần:
- Phần 1 (35 phút): từ vòng lặp thử-sai, ước lượng giá trị qua TD Learning đến công thức Q-Learning, kèm một bài tập tính nhẩm cuối phần 1.
- Phần 2 (30 phút nội dung + 5 phút hỏi đáp): Người 2 chạy demo Gridworld trực tiếp để xem tác tử học đường đi, so sánh chiến lược khám phá và mở rộng sang Q-Learning Xấp Xỉ."
-->

---
layout: section
---

## Phần 1
# Nền tảng, TD Learning &amp; Q-Learning

Người trình bày: Người 1 · 35 phút

<!--
Người trình bày: Người 1 · Thời lượng: 0.5 phút · Nguồn: L10 trang 1–3.

Lời dẫn:
"Chúng ta bắt đầu Phần 1: làm sao một tác tử học từ trải nghiệm mà không biết trước quy luật môi trường."
-->

---
layout: default
title: "Vòng lặp Tác tử – Môi trường"
section: "Phần 1 · Nền tảng"
---

<AgentLoop />

<!--
Người trình bày: Người 1 · Thời lượng: 2.5 phút · Nguồn: L10 trang 3–12, L11 trang 2, 4.

Lời dẫn:
(Bấm nút "Bước tiếp →" hoặc "Tự chạy" trên demo AgentLoop)
"Không có thầy dạy 'ở ô này phải đi đâu'. Robot chỉ lặp lại 3 nhịp:
1. Quan sát vị trí hiện tại s.
2. Thử một hành động a (ví dụ bước sang phải).
3. Môi trường đưa Robot tới s' và trả thưởng r (bước thường −1, tới kho báu +20).
Mỗi vòng lặp tạo đúng 1 mẫu trải nghiệm (s, a, r, s'). Toàn bộ bài học hôm nay dùng các mẫu này để rút kinh nghiệm."
-->

---
layout: default
title: "Khung bài toán MDP trong Học Tăng Cường"
section: "Phần 1 · Nền tảng"
---

<div style="margin-top: 22px;">
  <ul>
    <li><strong>S</strong>: Tập các trạng thái (vị trí của tác tử trên bản đồ).</li>
    <li><strong>A</strong>: Tập các hành động hợp lệ có thể chọn.</li>
    <li><strong>T(s, a, s′) &amp; R(s, a, s′)</strong>: Xác suất chuyển và phần thưởng — <em>chưa biết trước</em>.</li>
    <li><strong>π(s)</strong>: Chính sách quyết định hành động nên chọn tại trạng thái <em>s</em>.</li>
  </ul>
</div>

<div v-click="1" class="fit-note-line">
  Khác biệt cốt lõi: ở bài trước đã có sẵn T và R để lập kế hoạch; trong RL phải tự thử mới biết.
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.5 phút · Nguồn: L10 trang 12, 21.

Lời dẫn:
"Bài toán vẫn dùng khung MDP gồm S, A, T, R và chính sách π(s).
Điểm khác biệt duy nhất so với Search/MDP bài trước là T và R bị ẩn đi — tác tử phải tương tác trực tiếp với môi trường mới thu được dữ liệu."
-->

---
layout: default
title: "Tổng thưởng & Hệ số chiết khấu γ"
section: "Phần 1 · Nền tảng"
---

<div style="display: flex; align-items: baseline; justify-content: space-between; border-bottom: 1px solid #E4E4E7; padding-bottom: 12px; margin-bottom: 18px;">
  <div style="font-size: 30px; font-weight: 700;" class="fit-num">
    G<sub>t</sub> = r<sub>t+1</sub> + <span style="color: #004B8D;">γ</span> r<sub>t+2</sub> + <span style="color: #004B8D;">γ²</span> r<sub>t+3</sub> + …
  </div>
  <div style="font-size: 22px; color: #52525B;">
    <strong style="color: #004B8D;">γ ∈ [0, 1]</strong>: độ coi trọng phần thưởng tương lai
  </div>
</div>

<GammaCompare />

<!--
Người trình bày: Người 1 · Thời lượng: 2.0 phút · Nguồn: L10 trang 24–27.

Lời dẫn:
"Mục tiêu của tác tử là tối đa hóa tổng thưởng dài hạn G_t. Hệ số γ ∈ [0, 1] cân bằng giữa cái lợi trước mắt và tương lai:
(Kéo thanh trượt γ hoặc bấm preset γ = 0.5 / γ = 0.9)
- Khi γ = 0.9 (nhìn xa): 0.9 × 10 = 9 > 8 → chọn B.
- Khi γ = 0.5 (ưu tiên trước mắt): 0.5 × 10 = 5 < 8 → chọn A."
-->

---
layout: default
title: "Phân loại phương pháp Học Tăng Cường"
section: "Phần 1 · Nền tảng"
---

<table class="fit-table" style="margin-top: 22px;">
  <thead>
    <tr>
      <th>Tình huống</th>
      <th>Mục tiêu</th>
      <th>Phương pháp tiêu biểu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Biết trước T, R</strong></td>
      <td>Tính V*, Q*, π* trên mô hình</td>
      <td>Value / Policy Iteration</td>
    </tr>
    <tr>
      <td><strong>Học có mô hình</strong></td>
      <td>Ước lượng bảng T, R từ mẫu rồi giải</td>
      <td>Model-Based Learning</td>
    </tr>
    <tr v-click="1">
      <td><strong>Không mô hình · Thụ động</strong></td>
      <td>Đánh giá chính sách cố định π</td>
      <td>Direct Evaluation &amp; <strong>TD Learning</strong></td>
    </tr>
    <tr v-click="2">
      <td><strong style="color: #004B8D;">Không mô hình · Chủ động</strong></td>
      <td>Tự chọn hành động tìm π*</td>
      <td><strong style="color: #004B8D;">Q-Learning &amp; Q Xấp Xỉ</strong></td>
    </tr>
  </tbody>
</table>

<div v-click="2" class="fit-note-line">
  Lộ trình bài học: từ học thụ động theo π cố định (TD) sang tự tìm hành động tối ưu (Q-Learning).
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.5 phút · Nguồn: L10 trang 13–20, 31–32; L11 trang 3.

Lời dẫn:
"Đây là bản đồ tổng quát để lớp dễ định vị các thuật toán sắp học:
- Nếu đã biết T, R: chỉ cần lập kế hoạch (Value/Policy Iteration).
- Nếu chưa biết T, R: ta có thể ước lượng lại T, R (Model-Based), hoặc học trực tiếp giá trị từ trải nghiệm (Model-Free).
(Click 1) Ở mức thụ động, ta giữ cố định chính sách π để chấm điểm từng trạng thái V^π.
(Click 2) Ở mức chủ động, tác tử tự quyết định bước đi để tìm chính sách tối ưu — đó là Q-Learning."
-->

---
layout: default
title: "Học có mô hình (Model-Based Learning)"
section: "Phần 1 · Học thụ động"
---

<CrossMapDemo mode="model-based" />

<!--
Người trình bày: Người 1 · Thời lượng: 2.5 phút · Nguồn: L10 trang 14–16.

Lời dẫn:
"Hãy xem cách làm Model-Based trên Bản đồ Chữ thập 5 ô (A, B, C, D, E) của CS188.
Ta quan sát 4 lượt đi dưới chính sách cố định. (Bấm nút Lượt 1, rồi Lượt 3)
Nhìn Robot di chuyển: ở Lượt 3, khi từ C đi sang Đông, Robot bị trượt lên A (−10)!
Tổng hợp cả 4 lượt ở (C, Đông): 3 lần tới D, 1 lần trượt lên A.
Từ đây ta ước lượng: T(C, Đông, D) = 3/4 = 0.75 và T(C, Đông, A) = 1/4 = 0.25, rồi giải MDP trên mô hình ước lượng này."
-->

---
layout: default
title: "Đánh giá trực tiếp (Direct Evaluation)"
section: "Phần 1 · Học thụ động"
---

<CrossMapDemo mode="direct" />

<!--
Người trình bày: Người 1 · Thời lượng: 2.5 phút · Nguồn: L10 trang 17–22.

Lời dẫn:
"Nếu không muốn dựng bảng xác suất T thì sao? Ta dùng Đánh giá trực tiếp (Direct Evaluation):
Mỗi lần đi qua ô nào, đợi hết lượt rồi ghi tổng thưởng thực tế từ ô đó, sau đó lấy trung bình cộng.
(Bấm Lượt 1..4 và thử nút 'Xem giá trị lượt này' / 'Xem trung bình 4 lượt')
Tại ô C (γ = 1): 3 lượt nhận +9, 1 lượt trượt nhận −11. Trung bình V(C) ≈ (9 + 9 − 11 + 9)/4 = 4.
Ưu điểm: rất dễ hiểu, không cần T và R!"
-->

---
layout: default
title: "Hạn chế của Đánh giá trực tiếp"
section: "Phần 1 · Học thụ động"
---

<div class="fit-two-col" style="margin-top: 26px; align-items: center;">
  <div>
    <svg viewBox="0 0 500 280" style="width: 100%; height: 280px;">
      <defs>
        <marker id="arr-b" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
        </marker>
      </defs>
      <rect x="25" y="24" width="160" height="86" rx="3" fill="#FFFFFF" stroke="#18181B" stroke-width="1.5" />
      <text x="105" y="58" text-anchor="middle" fill="#18181B" style="font-size: 26px; font-weight: 700;">B</text>
      <text x="105" y="92" text-anchor="middle" fill="#004B8D" style="font-size: 23px; font-weight: 700;">V(B) = +8</text>
      <rect x="25" y="170" width="160" height="86" rx="3" fill="#FFFFFF" stroke="#9E2A2B" stroke-width="1.5" />
      <text x="105" y="204" text-anchor="middle" fill="#18181B" style="font-size: 26px; font-weight: 700;">E</text>
      <text x="105" y="238" text-anchor="middle" fill="#9E2A2B" style="font-size: 23px; font-weight: 700;">V(E) = −2</text>
      <rect x="320" y="97" width="160" height="86" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
      <text x="400" y="131" text-anchor="middle" fill="#18181B" style="font-size: 26px; font-weight: 700;">C</text>
      <text x="400" y="165" text-anchor="middle" fill="#004B8D" style="font-size: 23px; font-weight: 700;">V(C) = +4</text>
      <line x1="190" y1="74" x2="314" y2="128" stroke="#004B8D" stroke-width="3" marker-end="url(#arr-b)" />
      <text x="254" y="88" text-anchor="middle" fill="#52525B" style="font-size: 21px; font-weight: 700;">−1</text>
      <line x1="190" y1="210" x2="314" y2="156" stroke="#004B8D" stroke-width="3" marker-end="url(#arr-b)" />
      <text x="254" y="206" text-anchor="middle" fill="#52525B" style="font-size: 21px; font-weight: 700;">−1</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Cùng đi tới C nhưng V(B) ≠ V(E)!</div>
    <ul>
      <li>Mỗi trạng thái tính trung bình riêng lẻ.</li>
      <li>Bỏ phí mối liên kết sang V(C).</li>
      <li>Phải chờ hết lượt mới học được.</li>
    </ul>
  </div>
</div>

<div v-click="1" class="fit-note-line">
  Khắc phục: cập nhật ngay sau từng bước dựa vào ước lượng V(s′) của ô kế tiếp.
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 2.0 phút · Nguồn: L10 trang 22–25.

Lời dẫn:
"Nhìn kết quả vừa tính: cả B và E đều đi thẳng tới C với cùng thưởng bước −1, vậy đáng lẽ giá trị phải như nhau!
Nhưng do mẫu hữu hạn (B gặp 2 lượt tốt; E gặp 1 lượt xấu −12 và 1 lượt tốt +8), Direct Evaluation lại cho V(B) = +8 và V(E) = −2.
Lý do: mỗi trạng thái học cô lập, không tận dụng việc cả hai đều dẫn về V(C) = +4.
(Click 1) Giải pháp: Học sai phân thời gian (TD Learning) — cập nhật ngay sau từng bước!"
-->

---
layout: default
title: "Ý tưởng Học sai phân thời gian (TD Learning)"
section: "Phần 1 · TD Learning"
---

<div style="margin-top: 18px;">
  <svg viewBox="0 0 1040 186" style="width: 100%; height: 186px; margin-bottom: 20px;">
    <defs>
      <marker id="tdi-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
      </marker>
    </defs>
    <rect x="40" y="24" width="210" height="82" rx="3" fill="#FFFFFF" stroke="#004B8D" stroke-width="2" />
    <text x="145" y="60" text-anchor="middle" fill="#004B8D" style="font-size: 24px; font-weight: 700;">Trạng thái s</text>
    <text x="145" y="90" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Đang ước lượng V(s)</text>
    <line x1="256" y1="65" x2="394" y2="65" stroke="#004B8D" stroke-width="3" marker-end="url(#tdi-arr)" />
    <text x="325" y="50" text-anchor="middle" fill="#18181B" style="font-size: 21px; font-weight: 700;">Thử a → nhận r</text>
    <rect x="402" y="24" width="240" height="82" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="522" y="60" text-anchor="middle" fill="#004B8D" style="font-size: 24px; font-weight: 700;">Trạng thái s′</text>
    <text x="522" y="90" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Có sẵn ước lượng V(s′)</text>
    <path d="M 522 112 C 420 144, 240 144, 145 112" fill="none" stroke="#004B8D" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#tdi-arr)" />
    <text x="335" y="170" text-anchor="middle" fill="#004B8D" style="font-size: 20px; font-weight: 700;">Kéo V(s) về phía r + γ V(s′) ngay lập tức</text>
    <rect x="700" y="24" width="300" height="82" rx="3" fill="#F8F9FA" stroke="#D4D4D8" stroke-width="1.5" />
    <text x="850" y="60" text-anchor="middle" fill="#18181B" style="font-size: 22px; font-weight: 700;">Bootstrap</text>
    <text x="850" y="90" text-anchor="middle" fill="#52525B" style="font-size: 19px;">Cập nhật ước lượng từ ước lượng</text>
  </svg>
  <ul>
    <li>Không đợi kết thúc cả lượt — học ngay sau <strong>một bước đi</strong>.</li>
    <li>Vừa giữ lại kinh nghiệm cũ, vừa nhích dần về quan sát thực tế mới.</li>
  </ul>
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.5 phút · Nguồn: L10 trang 26–27.

Lời dẫn:
"Ý tưởng cốt lõi của TD Learning cực kỳ tự nhiên:
Khi bước từ s sang s' và nhận thưởng r, ta không cần đi tới tận cuối game mới biết tổng thưởng. Ta lấy r cộng với chính ước lượng V(s') hiện tại làm mục tiêu, rồi nhích V(s) về phía đó ngay lập tức."
-->

---
layout: default
title: "Công thức Học sai phân thời gian (TD Learning)"
section: "Phần 1 · TD Learning"
---

<div class="fit-formula-row">

$$y = r + \gamma \, V(s')$$

$$V(s) \leftarrow V(s) + {\color{#004B8D} \alpha} \big[\, y - V(s) \,\big]$$

</div>

<div class="fit-sym-grid">
  <div class="fit-sym-item"><span class="fit-sym-key">y</span><span>Mục tiêu vừa quan sát từ thưởng r và ô kế tiếp s′</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">α ∈ (0, 1]</span><span>Tốc độ học (tỷ lệ tin vào trải nghiệm mới)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">y − V(s)</span><span>Sai số TD (mức chênh giữa mục tiêu và dự đoán cũ)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Nếu s′ kết thúc</span><span>Không còn bước sau nên V(s′) = 0, suy ra y = r</span></div>
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 2.0 phút · Nguồn: L10 trang 27–28.

Lời dẫn:
"Công thức TD Learning gồm đúng 2 dòng:
- Dòng 1 tính mục tiêu y = r + γ·V(s'): cộng phần thưởng vừa nhận với giá trị ước lượng của ô mới s'.
- Dòng 2 kéo V(s) cũ về phía y một tỷ lệ α. Khoảng lệch y − V(s) gọi là sai số TD."
-->

---
layout: default
title: "Demo TD: Lan truyền giá trị & Tốc độ học α"
section: "Phần 1 · TD Learning"
---

<TDWalkthrough />

<!--
Người trình bày: Người 1 · Thời lượng: 3.5 phút · Nguồn: L10 trang 29.

Lời dẫn:
"Xem trực tiếp trên Bản đồ Chữ thập (γ = 1, α = 0.5, D đang có sẵn 8):
- (Bấm Bước 1: B → C) Thưởng r = −2, C đang bằng 0 → y = −2. V(B) bị kéo từ 0 xuống −1.
- (Bấm Bước 2: C → D) Nhìn mũi tên nét đứt từ D truyền sang C: dù r = −2 nhưng V(D) = 8 → y = +6, kéo V(C) lên +3!
- (Bấm Bước 3: B → C lại) Nhờ C vừa tăng lên +3, lần này V(B) được kéo ngược lên 0!
(Kéo thanh trượt α) Quan sát thanh kéo co ở dưới: α nhỏ thì nhích chậm nhưng ổn định; α lớn thì kéo sát về y ngay lập tức."
-->

---
layout: default
title: "Vì sao V(s) chưa đủ để chọn hành động?"
section: "Phần 1 · Q-Learning"
---

<div class="fit-two-col" style="margin-top: 26px;">
  <div>
    <div class="fit-col-heading">Nếu chỉ học V(s)</div>
    <p style="margin-top: 12px;">
      Muốn chọn hướng tốt nhất phải tính:
    </p>
    <div style="font-size: 26px; font-weight: 700; padding: 16px 18px; background: #F8F9FA; border-left: 3px solid #71717A; margin: 16px 0;" class="fit-num">
      argmax<sub>a</sub> Σ<sub>s′</sub> T(s,a,s′) [ R + γ V(s′) ]
    </div>
    <p style="color: #9E2A2B; font-weight: 700;">
      Bế tắc: thiếu T và R nên không tính được!
    </p>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Học thẳng Q(s, a)</div>
    <p style="margin-top: 12px;">
      Chấm điểm từng cặp (trạng thái, hành động):
    </p>
    <div style="font-size: 28px; font-weight: 700; padding: 16px 18px; background: #F0F4F8; border-left: 3px solid #004B8D; margin: 16px 0;" class="fit-num">
      π(s) = argmax<sub>a</sub> <span style="color: #004B8D;">Q(s, a)</span>
    </div>
    <p style="color: #004B8D; font-weight: 700;">
      Chỉ cần so sánh 4 số Q rồi chọn max!
    </p>
  </div>
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 2.0 phút · Nguồn: L10 trang 30–34.

Lời dẫn:
"TD Learning giúp đánh giá V(s) khi đã biết sẵn chính sách π. Nhưng nếu ta muốn TỰ TÌM hành động tối ưu thì sao?
- Nhìn bên trái: chỉ biết điểm của từng ô V(s) là chưa đủ, vì không biết đi hướng nào sẽ trượt sang ô nào (thiếu T và R).
- Nhìn bên phải: thay vì chấm điểm ô V(s), ta chấm điểm trực tiếp từng mũi tên Q(s, a). Khi có Q, chỉ cần so sánh các giá trị Q rồi chọn max!"
-->

---
layout: default
title: "Thuật toán Q-Learning"
section: "Phần 1 · Q-Learning"
---

<div class="fit-formula-row">

$$y = r + \gamma \, {\color{#004B8D} \max_{a'} Q(s', a')} \qquad \text{(nếu } s' \text{ kết thúc: } y = r\text{)}$$

$$Q(s, a) \leftarrow Q(s, a) + {\color{#004B8D} \alpha} \big[\, y - Q(s, a) \,\big]$$

</div>

<div class="fit-sym-grid">
  <div class="fit-sym-item"><span class="fit-sym-key">Q(s, a)</span><span>Giá trị ước lượng khi ở s và chọn hành động a</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">max Q(s′, a′)</span><span>Giả định ở ô kế tiếp s′ sẽ chọn hướng tốt nhất</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">α ∈ (0, 1]</span><span>Tốc độ học dùng để kéo Q(s, a) về mục tiêu y</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">y = r (terminal)</span><span>Vào đích hoặc bẫy thì không còn bước tương lai</span></div>
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 2.0 phút · Nguồn: L10 trang 33–35, L11 trang 5–6.

Lời dẫn:
"Đây là công thức Q-Learning. Khác biệt chính so với TD là thay V(s') bằng max_{a'} Q(s', a').
Lưu ý quan trọng: khi s' là trạng thái kết thúc (terminal), phần tương lai bằng 0 nên y = r."
-->

---
layout: default
title: "Tính chất Học ngoài chính sách (Off-policy)"
section: "Phần 1 · Q-Learning"
---

<div style="margin-top: 22px;">
  <ul>
    <li><strong>Hành động đang đi thử</strong> ở ô <em>s</em> có thể ngẫu nhiên để dò đường.</li>
    <li><strong>Mục tiêu cập nhật</strong> luôn lấy <strong style="color: #004B8D;">max<sub>a′</sub> Q(s′, a′)</strong> tại ô kế tiếp.</li>
    <li>Nhờ vậy, dù lúc học đi chưa tối ưu, bảng Q vẫn hội tụ về <strong>Q* tối ưu</strong>.</li>
  </ul>
</div>

<div v-click="1" class="fit-note-line">
  Ta vừa có thể mạo hiểm khám phá bản đồ mới, vừa học đúng giá trị tối ưu thật sự.
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.5 phút · Nguồn: L10 trang 36, L11 trang 6.

Lời dẫn:
"Một điểm rất hay của Q-Learning gọi là học ngoài chính sách (off-policy):
Khi thử bước đi để khám phá, tác tử không cần phải luôn đi theo chính sách tối ưu — nó cứ đi thử ngẫu nhiên, nhưng phép cập nhật vẫn dùng max ở ô kế tiếp nên bảng Q vẫn tiến về Q* tối ưu."
-->

---
layout: default
title: "Điều kiện hội tụ của Q-Learning"
section: "Phần 1 · Q-Learning"
---

<div class="fit-two-col" style="margin-top: 24px;">
  <div>
    <div class="fit-col-heading">Điều kiện lý thuyết (Dạng bảng)</div>
    <ul>
      <li>Thử mọi cặp (s, a) đủ nhiều lần.</li>
      <li>Giảm α đủ chậm theo thời gian.</li>
      <li>Số trạng thái và hành động hữu hạn.</li>
    </ul>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Lưu ý khi áp dụng</div>
    <ul>
      <li>Giảm α quá nhanh dễ kẹt giá trị sai.</li>
      <li>Ngừng khám phá sớm dễ bỏ sót đích lớn.</li>
      <li>Khi sang hàm xấp xỉ, không còn đảm bảo hội tụ.</li>
    </ul>
  </div>
</div>

<div class="fit-note-line">
  Trong phần demo kế tiếp, ta cố định α = 0.3 để quan sát rõ tác động từng bước cập nhật.
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.5 phút · Nguồn: L10 trang 37, L11 trang 6.

Lời dẫn:
"Q-Learning dạng bảng hội tụ về Q* nhưng đòi hỏi phải thử mọi cặp (s, a) đủ nhiều và giảm tốc độ học α hợp lý.
Nếu ngừng khám phá quá sớm hoặc khi sang Q-Learning Xấp Xỉ (Phần 2), đảm bảo hội tụ vô điều kiện không còn đúng nữa."
-->

---
layout: default
title: "Bài tập nhanh: Tự tính cập nhật Q"
section: "Phần 1 · Thực hành"
---

<QExercise />

<!--
Người trình bày: Người 1 · Thời lượng: 3.5 phút · Nguồn: Công thức L10 trang 34 / L11 trang 5 (Ví dụ số tự soạn).

Lời dẫn:
"Mời cả lớp tính nhanh trong 30 giây: Q(s, a) đang là 2, vừa đi nhận r = 4, ô tiếp theo có max Q = 6. Biết α = 0.5, γ = 0.9, s' chưa kết thúc.
(Chờ lớp trả lời → bấm '1. Hiện Mục tiêu y' ra 9.4 → bấm '2. Hiện Q mới' ra 5.7)
Nhắc lỗi hay sai: quên nhân γ = 0.9, hoặc gán thẳng Q = 9.4 mà quên nhân α = 0.5.
(Bấm 'Thử trường hợp s' kết thúc') Nếu s' là đích thì y = 4 và Q mới chỉ là 3.0!"
-->

---
layout: default
title: "Tóm tắt Phần 1: Từ Trải nghiệm đến Q-Learning"
section: "Phần 1 · Tổng kết"
---

<div style="margin-top: 26px;">
  <svg viewBox="0 0 1120 130" style="width: 100%; height: 130px; margin-bottom: 28px;">
    <defs>
      <marker id="p1-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
      </marker>
    </defs>
    <rect x="10" y="20" width="310" height="84" rx="3" fill="#FFFFFF" stroke="#A1A1AA" stroke-width="1.5" />
    <text x="165" y="54" text-anchor="middle" fill="#18181B" style="font-size: 24px; font-weight: 700;">1. Trải nghiệm (s,a,r,s′)</text>
    <text x="165" y="86" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Không cần biết T, R</text>
    <line x1="324" y1="62" x2="396" y2="62" stroke="#004B8D" stroke-width="3" marker-end="url(#p1-arr)" />
    <rect x="404" y="20" width="310" height="84" rx="3" fill="#FFFFFF" stroke="#004B8D" stroke-width="1.5" />
    <text x="559" y="54" text-anchor="middle" fill="#004B8D" style="font-size: 24px; font-weight: 700;">2. TD Learning</text>
    <text x="559" y="86" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Học từng bước qua V(s)</text>
    <line x1="718" y1="62" x2="790" y2="62" stroke="#004B8D" stroke-width="3" marker-end="url(#p1-arr)" />
    <rect x="798" y="20" width="310" height="84" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="953" y="54" text-anchor="middle" fill="#004B8D" style="font-size: 24px; font-weight: 700;">3. Q-Learning</text>
    <text x="953" y="86" text-anchor="middle" fill="#18181B" style="font-size: 20px;">Tự chọn argmax Q(s, a)</text>
  </svg>
  <ul>
    <li>Không cần biết trước T, R vẫn đánh giá được trạng thái và hành động.</li>
    <li>Chỉ cần giữ lại mẫu (s, a, r, s′) và cập nhật tăng dần từng bước.</li>
  </ul>
</div>

<!--
Người trình bày: Người 1 · Thời lượng: 1.0 phút · Nguồn: Tổng hợp L10.

Lời dẫn:
"Tóm lại Phần 1, ta đã đi từ việc thu mẫu (s,a,r,s'), sang học từng bước qua TD Learning để đánh giá V(s), và tiến tới Q-Learning để tự chọn hành động tối ưu."
-->

---
layout: default
title: "Hai câu hỏi lớn mở ra Phần 2"
section: "Chuyển tiếp"
---

<div style="margin-top: 26px;">
  <ul>
    <li><strong>Chọn hành động khi học:</strong> Luôn chọn Q cao nhất hay mạo hiểm thử đường mới?</li>
    <li><strong>Bài toán không gian lớn:</strong> Khi có hàng triệu trạng thái như Pacman, bảng Q có chứa nổi không?</li>
  </ul>
</div>

<div v-click="1" class="fit-note-line">
  Phần 2 sẽ giải đáp cả hai câu hỏi này bằng Demo Gridworld và Q-Learning Xấp Xỉ.
</div>

<!--
Người trình bày: Người 1 chuyển sang Người 2 · Thời lượng: 1.0 phút · Nguồn: Cầu nối L10 → L11.

Lời dẫn:
"Từ Q-Learning, nảy sinh 2 câu hỏi thực tế rất lớn:
1. Lúc đang học nên chọn an toàn hay thử đường mới?
2. Nếu bản đồ có hàng triệu trạng thái thì sao lưu hết vào bảng Q?
Xin mời Người 2 tiếp tục Phần 2."
-->

---
layout: section
---

## Phần 2
# Khám phá, Gridworld &amp; Q-Learning Xấp Xỉ

Người trình bày: Người 2 · 30 phút nội dung + 5 phút hỏi đáp

<!--
Người trình bày: Người 2 · Thời lượng: 0.5 phút · Nguồn: L11 trang 1–2.

Lời dẫn:
"Xin chào thầy/cô và các bạn, mình là Người 2. Trong 30 phút tiếp theo, chúng ta sẽ trả lời 2 câu hỏi vừa đặt ra bằng chính demo trực quan."
-->

---
layout: default
title: "Khám phá vs. Khai thác"
section: "Phần 2 · Chiến lược học"
---

<div class="fit-two-col" style="margin-top: 28px;">
  <div>
    <div class="fit-col-heading">Khai thác (Exploitation)</div>
    <p style="margin-top: 14px;">
      Chọn hành động đang có <strong>Q cao nhất</strong> theo kinh nghiệm hiện tại.
    </p>
    <p style="margin-top: 16px; color: #52525B; font-size: 24px !important;">
      Ví dụ: Vào quán ăn quen biết chắc chắn ngon.
    </p>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Khám phá (Exploration)</div>
    <p style="margin-top: 14px;">
      Thử hành động <strong>chưa quen</strong> để tìm cơ hội tốt hơn.
    </p>
    <p style="margin-top: 16px; color: #52525B; font-size: 24px !important;">
      Ví dụ: Thử quán mới — có thể dở, nhưng có thể ngon vượt trội.
    </p>
  </div>
</div>

<div v-click="1" class="fit-note-line">
  Chỉ khai thác dễ kẹt ở thưởng nhỏ gần nhất; khám phá mãi sẽ mất nhiều thưởng vì đi sai.
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L10 trang 32, L11 trang 8–9.

Lời dẫn:
"Khi học chủ động, tác tử luôn đứng trước ngã ba đường:
- Khai thác: ăn chắc những gì đã biết là tốt.
- Khám phá: thử hướng chưa biết để xem có kho báu lớn hơn không.
(Click 1) Cần cân bằng cả hai: không khám phá sẽ kẹt ở phần thưởng nhỏ ngay trước mắt."
-->

---
layout: default
title: "Quy tắc ε-Greedy"
section: "Phần 2 · Chiến lược học"
---

<div style="margin-top: 22px;">
  <svg viewBox="0 0 1040 265" style="width: 100%; height: 265px;">
    <defs>
      <marker id="eg-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#52525B" />
      </marker>
    </defs>
    <rect x="300" y="10" width="440" height="66" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="520" y="52" text-anchor="middle" fill="#004B8D" style="font-size: 26px; font-weight: 700;">Ở trạng thái s: tung xác suất</text>
    <path d="M 420 76 L 250 148" stroke="#52525B" stroke-width="2.5" marker-end="url(#eg-arr)" />
    <path d="M 620 76 L 790 148" stroke="#52525B" stroke-width="2.5" marker-end="url(#eg-arr)" />
    <rect x="40" y="154" width="420" height="94" rx="3" fill="#FFFFFF" stroke="#A1A1AA" stroke-width="1.5" />
    <text x="250" y="192" text-anchor="middle" fill="#18181B" style="font-size: 25px; font-weight: 700;">Xác suất ε (Khám phá)</text>
    <text x="250" y="228" text-anchor="middle" fill="#52525B" style="font-size: 22px;">Chọn ngẫu nhiên đều các hành động</text>
    <rect x="580" y="154" width="420" height="94" rx="3" fill="#F8F9FA" stroke="#004B8D" stroke-width="2" />
    <text x="790" y="192" text-anchor="middle" fill="#004B8D" style="font-size: 25px; font-weight: 700;">Xác suất 1 − ε (Khai thác)</text>
    <text x="790" y="228" text-anchor="middle" fill="#18181B" style="font-size: 22px;">Chọn hướng có Q(s, a) lớn nhất</text>
  </svg>
</div>

<div v-click="1" class="fit-note-line">
  Ví dụ ε = 0.2: 20% số bước thử ngẫu nhiên để dò đường, 80% đi theo kinh nghiệm tốt nhất.
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 9.

Lời dẫn:
"Quy tắc đơn giản nhất là ε-Greedy:
- Xác suất nhỏ ε: chọn ngẫu nhiên 1 trong 4 hướng để dò bản đồ.
- Xác suất lớn 1 − ε: đi theo hướng có Q cao nhất.
(Click 1) Hãy xem quy tắc này hoạt động thực tế trên Demo Gridworld ngay sau đây."
-->

---
layout: default
title: "Demo Gridworld: Luật chơi Hai Đích"
section: "Phần 2 · Demo Gridworld"
---

<GridWorldDemo mode="rules" />

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: Ý tưởng L10 trang 34–35, L11 trang 6–7 (Môi trường 2 đích tự thiết kế).

Lời dẫn:
(Bấm vào từng nút chú giải để làm sáng các ô trên lưới)
"Môi trường Gridworld 5×5 có một tình huống rất thực tế:
- Robot xuất phát ở ô S bên trái.
- Có một thưởng gần +6 ở góc dưới: an toàn, dễ tìm.
- Ở góc trên phải có Kho báu lớn +20, nhưng ngay dưới là Bẫy lửa −20!
- Mỗi bước đi trừ −1 để ép Robot chọn đường ngắn nhất (6 bước → tổng thưởng +15)."
-->

---
layout: default
title: "Demo Gridworld: Q-Learning học từng bước"
section: "Phần 2 · Demo Gridworld"
---

<GridWorldDemo mode="stepper" />

<!--
Người trình bày: Người 2 · Thời lượng: 3.0 phút · Nguồn: Mô phỏng deterministic từ engine (lib/rl-engine.ts).

Lời dẫn:
"1. Bấm 'Chạy thử chưa học': Q = 0 nên Robot đi lúng túng ngẫu nhiên.
2. Bấm 'Đặt lại' rồi bấm 'Bước pha tiếp' 4 lần để xem 4 pha của một bước: Chọn → Đi & r → Tính y → Sửa Q.
3. Bấm 'Tua tới sát Kho báu (+20)' rồi bấm 'Bước pha tiếp' 4 lần: chứng kiến khoảnh khắc chạm đích +20 (y = +20, bỏ phần tương lai) và đổi sang 'Bảng Q 4 hướng' để thấy giá trị Q sáng lên!"
-->

---
layout: default
title: "Demo Gridworld: Huấn luyện & Đánh giá"
section: "Phần 2 · Demo Gridworld"
---

<GridWorldDemo mode="trainer" />

<!--
Người trình bày: Người 2 · Thời lượng: 3.0 phút · Nguồn: Mô phỏng deterministic từ engine (lib/rl-engine.ts).

Lời dẫn:
"1. Để ε = 0.2, bấm '+500 lượt'. Quan sát đồ thị thưởng đi lên và chuyển sang 'Bảng Q 4 hướng' để thấy giá trị lan từ Kho báu +20 về ô S.
2. Bấm nút 'Chạy thử chính sách (ε = 0, Q đóng băng)': Robot đi theo đường chấm xanh đúng 6 bước tới +20 (tổng thưởng +15).
3. Chuyển lên chọn 'ε = 0' rồi '+500 lượt' và 'Chạy thử': Robot chỉ tìm thấy đồng xu +6 ở dưới và kẹt mãi ở đó!"
-->

---
layout: default
title: "Thí nghiệm: So sánh 4 chiến lược khám phá"
section: "Phần 2 · Thí nghiệm"
---

<ExplorationLab />

<!--
Người trình bày: Người 2 · Thời lượng: 3.0 phút · Nguồn: Ý tưởng L11 trang 9–14; số liệu đo từ engine Two-Goal 5×5 (seed = 42, 500 lượt).

Lời dẫn:
"So sánh công bằng cùng seed = 42, 500 lượt độc lập:
- (Bấm dòng ε = 0) Không khám phá → Kẹt ở +6 (+2 điểm). Nhìn mini-grid mũi tên chỉ thẳng xuống +6.
- (Bấm dòng ε = 0.2) Tìm ra Kho báu +20 (+15 điểm), trung bình 50 lượt cuối 12.14.
- (Bấm dòng ε = 0.8) Thử quá nhiều → vẫn biết +20 nhưng lúc học rơi bẫy −20 liên tục, trung bình tụt xuống −13.66, regret tới 14,806!
- (Bấm dòng f(u,n)) Tìm ra +20 nhanh nhất và ít sai lầm nhất (14.90, regret chỉ 1,946)!"
-->

---
layout: default
title: "Hàm khám phá (Exploration Function)"
section: "Phần 2 · Hàm khám phá"
---

<div class="fit-formula-row">

$$f(u, n) = u + {\color{#004B8D} \frac{k}{n}} \qquad (n > 0)$$

</div>

<div class="fit-sym-list">
  <div class="fit-sym-item"><span class="fit-sym-key">u</span><span>Giá trị Q ước lượng hiện tại của hành động</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">n</span><span>Số lần hành động đó đã được thử trước đây</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">k / n</span><span>Điểm cộng tò mò: n càng nhỏ thì cộng càng nhiều</span></div>
</div>

<div v-click="1" class="fit-note-line">
  Thay vì thử ngẫu nhiên mù quáng, tác tử ưu tiên có chọn lọc những hướng ít được thử.
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 12–13.

Lời dẫn:
"Tại sao f(u, n) vượt trội ε-greedy? Thay vì chọn ngẫu nhiên kể cả ô đã quá quen, nó cộng điểm tò mò k/n cho những hành động ít được thử (n nhỏ)."
-->

---
layout: default
title: "Demo: Cách hàm khám phá tự cân bằng"
section: "Phần 2 · Hàm khám phá"
---

<ExplorationFuncDemo />

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 12–13.

Lời dẫn:
"(Bấm 'Thử đường đang thắng' nhiều lần)
Lúc đầu Đường B có phần thưởng tò mò k/n rất dài nên thắng. Nhưng mỗi lần thử, n tăng làm thanh k/n co ngắn lại; cuối cùng Robot tự quay về Đường A tốt thật sự và không tốn bước đi thừa!"
-->

---
layout: default
title: "Regret — Chi phí của sai lầm khi học"
section: "Phần 2 · Regret"
---

<div class="fit-two-col" style="margin-top: 24px; align-items: center;">
  <div>
    <svg viewBox="0 0 490 260" style="width: 100%; height: 260px;">
      <text x="16" y="34" fill="#18181B" style="font-size: 21px; font-weight: 700;">Nếu luôn chọn tốt nhất (5 + 5 + 5 = 15):</text>
      <rect x="16" y="48" width="440" height="44" rx="2" fill="#F8F9FA" stroke="#18181B" stroke-width="1.5" />
      <text x="236" y="77" text-anchor="middle" fill="#18181B" style="font-size: 22px; font-weight: 700;">Tổng tối ưu = 15</text>
      <text x="16" y="136" fill="#004B8D" style="font-size: 21px; font-weight: 700;">Thực tế lúc học (2 + 5 + 2 = 9):</text>
      <rect x="16" y="150" width="264" height="44" rx="2" fill="#F0F4F8" stroke="#004B8D" stroke-width="1.5" />
      <text x="148" y="179" text-anchor="middle" fill="#004B8D" style="font-size: 22px; font-weight: 700;">Thực nhận = 9</text>
      <rect x="284" y="150" width="172" height="44" rx="2" fill="#FFFFFF" stroke="#9E2A2B" stroke-width="1.5" stroke-dasharray="6 4" />
      <text x="370" y="179" text-anchor="middle" fill="#9E2A2B" style="font-size: 22px; font-weight: 700;">Regret = 6</text>
      <text x="16" y="236" fill="#52525B" style="font-size: 20px; font-weight: 500;">Regret = Thưởng tối ưu − Thưởng thực nhận</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <ul>
      <li>Cùng học ra π*, nhưng chi phí sai lầm rất khác nhau.</li>
      <li>Ở thí nghiệm trước, <strong>ε = 0.8</strong> tốn Regret gấp gần <strong>8 lần</strong> hàm <strong>f(u, n)</strong>.</li>
    </ul>
  </div>
</div>

<div class="fit-note-line">
  Mục tiêu tốt hơn: vừa học đúng đáp án cuối, vừa trả ít sai lầm nhất trong lúc học.
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 14 (Ví dụ số minh họa 15 − 9 = 6).

Lời dẫn:
"Regret đo tổng 'học phí' phải trả trong lúc thử và sai: lấy phần thưởng nếu đi tối ưu từ đầu trừ đi phần thưởng thực nhận khi học.
Trong demo lúc nãy: ε = 0.8 và f(u, n) đều đạt +15 khi đánh giá, nhưng ε = 0.8 trả Regret tới 14,806 còn f(u, n) chỉ tốn 1,946."
-->

---
layout: default
title: "Giới hạn của Bảng Q (Tabular Q-Learning)"
section: "Phần 2 · Q-Learning Xấp Xỉ"
---

<div class="fit-two-col" style="margin-top: 24px; align-items: center;">
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 22px;">
    <div style="text-align: center;">
      <div style="font-size: 21px; font-weight: 700; color: #004B8D; margin-bottom: 10px;">Bàn đã học kỹ</div>
      <svg viewBox="0 0 180 180" style="width: 180px; height: 180px; border: 1.5px solid #004B8D; background: #FFFFFF;">
        <rect x="65" y="16" width="50" height="26" fill="#3F3F46" />
        <path d="M45,125 L62,115 A19,19 0 1,0 62,135 Z" fill="#D97706" stroke="#78350F" stroke-width="1.4" />
        <path d="M121,70 L121,54 A14,14 0 0,1 149,54 L149,70 L143,66 L138,70 L135,66 L132,70 L127,66 Z" fill="#9E2A2B" />
        <circle cx="96" cy="125" r="7" fill="#004B8D" />
        <circle cx="136" cy="125" r="7" fill="#004B8D" />
      </svg>
    </div>
    <div style="text-align: center;">
      <div style="font-size: 21px; font-weight: 700; color: #52525B; margin-bottom: 10px;">Dời 1 chấm mồi → ?</div>
      <svg viewBox="0 0 180 180" style="width: 180px; height: 180px; border: 1.5px solid #A1A1AA; background: #FFFFFF;">
        <rect x="65" y="16" width="50" height="26" fill="#3F3F46" />
        <path d="M45,125 L62,115 A19,19 0 1,0 62,135 Z" fill="#D97706" stroke="#78350F" stroke-width="1.4" />
        <path d="M121,70 L121,54 A14,14 0 0,1 149,54 L149,70 L143,66 L138,70 L135,66 L132,70 L127,66 Z" fill="#9E2A2B" />
        <circle cx="96" cy="125" r="7" fill="#004B8D" />
        <circle cx="45" cy="56" r="7" fill="#004B8D" />
      </svg>
    </div>
  </div>
  <div class="fit-col-ruled">
    <ul>
      <li>Bảng Q lưu riêng từng cặp (s, a).</li>
      <li>Game thực có quá nhiều trạng thái để thử hết.</li>
      <li>Dời 1 chấm mồi là thành bàn mới hoàn toàn.</li>
    </ul>
  </div>
</div>

<div v-click="1" class="fit-note-line">
  Giải pháp: không học thuộc từng bản đồ — mô tả tình huống bằng Đặc trưng (Features).
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 15–20.

Lời dẫn:
"Gridworld chỉ có 25 ô nên bảng Q chạy tốt. Nhưng nhìn game Pacman:
Chỉ cần dời 1 chấm mồi sang góc khác, mọi kinh nghiệm trong bảng Q ở bàn bên trái không dùng lại được cho bàn bên phải!
(Click 1) Để khái quát hóa sang tình huống mới, ta chuyển sang Q-Learning Xấp Xỉ dùng Đặc trưng."
-->

---
layout: default
title: "Đặc trưng & Hàm Q Tuyến Tính"
section: "Phần 2 · Q-Learning Xấp Xỉ"
---

<div class="fit-formula-row">

$$Q(s, a) = w_0 f_0(s,a) + w_1 f_1(s,a) + w_2 f_2(s,a) = \sum_i {\color{#004B8D} w_i} f_i(s,a)$$

</div>

<div class="fit-sym-grid">
  <div class="fit-sym-item"><span class="fit-sym-key">f₀(s, a) = 1</span><span>Đặc trưng hằng số nền (bias)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">f₁(s, a)</span><span>Độ gần mồi (càng sát mồi f₁ càng lớn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">f₂(s, a)</span><span>Độ gần ma (càng sát ma f₂ càng lớn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">wᵢ</span><span>Trọng số chung dùng lại cho mọi bản đồ</span></div>
</div>

<div v-click="1" class="fit-note-line">
  Chỉ cần học vài trọng số w (w₁ &gt; 0 thích mồi, w₂ &lt; 0 sợ ma) thay cho bảng hàng triệu ô.
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 21–22.

Lời dẫn:
"Thay vì lưu bảng cho mọi bức ảnh bàn cờ, ta rút trích vài đặc trưng f_i(s, a) như độ gần mồi f₁ và độ gần ma f₂.
Hàm Q(s, a) chỉ là tổng có trọng số Σ w_i f_i(s, a).
(Click 1) Toàn bộ kinh nghiệm gói vào một vector w vài con số: trọng số dương khuyến khích ăn mồi, trọng số âm giúp né ma ở mọi bản đồ."
-->

---
layout: default
title: "Công thức cập nhật Trọng số w"
section: "Phần 2 · Q-Learning Xấp Xỉ"
---

<div class="fit-formula-row">

$$\delta = \big(r + \gamma \max_{a'} Q(s', a')\big) - Q(s, a)$$

$$w_i \leftarrow w_i + {\color{#004B8D} \alpha} \cdot \delta \cdot f_i(s, a)$$

</div>

<div class="fit-sym-list">
  <div class="fit-sym-item"><span class="fit-sym-key">δ</span><span>Sai số dự đoán: dương nếu kết quả tốt hơn mong đợi, âm nếu tệ hơn</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">fᵢ(s, a)</span><span>Mức độ liên quan của đặc trưng i (nếu fᵢ = 0 thì wᵢ giữ nguyên)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Cập nhật đồng thời</span><span>Dùng chung một sai số δ để điều chỉnh toàn bộ vector w</span></div>
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.5 phút · Nguồn: L11 trang 23.

Lời dẫn:
"Làm sao cập nhật trọng số w từ kinh nghiệm thực tế?
Ta tính một sai số dự đoán δ chung cho cả bước vừa đi, rồi điều chỉnh mỗi trọng số w_i tỷ lệ thuận với đặc trưng f_i(s, a) của nó. Đặc trưng nào không xuất hiện (f_i = 0) thì w_i giữ nguyên."
-->

---
layout: default
title: "Ví dụ “Bị Ma Bắt” — Cập nhật từng bước"
section: "Phần 2 · Q-Learning Xấp Xỉ"
---

<ApproxQWalkthrough />

<!--
Người trình bày: Người 2 · Thời lượng: 2.5 phút · Nguồn: Công thức L11 trang 23 (Ví dụ "Bị ma bắt" tự soạn).

Lời dẫn:
"Hãy xem bộ trọng số w tự sửa thế nào sau một tình huống thực tế 'Bị ma bắt':
- Đang ở sát ma (f₂ = 2, không có mồi nên f₁ = 0). Dự đoán Q cũ = 0, nhưng bị ma bắt r = −10.
(Bấm '1. Tính sai số δ') Sai số δ = −10 − 0 = −10.
(Bấm '2. Sửa đồng thời w') Dùng CHUNG δ = −10 sửa cả 3 trọng số cùng lúc:
  · w₁ (gần mồi) có f₁ = 0 → giữ nguyên 2 (vì thua không phải lỗi tại mồi).
  · w₂ (gần ma) có f₂ = 2 → tụt mạnh từ −0.5 xuống −2.5!
(Bấm '3. Kiểm tra Q mới') Q ngay tại tình huống sát ma giảm xuống −5.0 cho mọi bản đồ về sau!"
-->

---
layout: default
title: "Demo Q Xấp Xỉ: Khái quát sang Bản đồ Mới"
section: "Phần 2 · Demo Pacman"
---

<ApproxPacmanDemo />

<!--
Người trình bày: Người 2 · Thời lượng: 3.0 phút · Nguồn: Ý tưởng Pacman L11 trang 17, 22–24 (Demo Mini-Pacman tự thiết kế).

Lời dẫn:
"Đây là demo minh họa trực quan bằng tia đo khoảng cách tới mồi và tới ma:
1. Đang mở 'Bản đồ 2 (Mới)' chưa từng gặp bao giờ. Bảng Q truyền thống hoàn toàn mù tịt ('?'), nhưng Q Xấp Xỉ nhìn tia đo f₁, f₂ và né hướng Lên có Ma (Q = −3.70). Bấm 'Tự đi' để xem Pacman ăn mồi an toàn!
2. Thử kéo thanh trượt w₂ về 0: Pacman hết sợ ma và đâm thẳng vào ma.
3. Bấm tab 'Hạn chế: Ngõ cụt' và di chuột vào hàng Lên / Xuống: hai hướng này có độ dài tia tới Mồi và Ma BẰNG HỆT NHAU nên f₁ = 0.25, f₂ = 0.25 giống nhau → Q Xấp Xỉ không nhận ra hướng Lên là ngõ cụt nếu thiếu đặc trưng nhìn tường!"
-->

---
layout: default
title: "Cơ sở toán học: Giảm Sai số Bình phương"
section: "Phần 2 · Lý thuyết xấp xỉ"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: center;">
  <div>
    <svg viewBox="0 0 440 230" style="width: 100%; height: 230px;">
      <line x1="36" y1="200" x2="415" y2="200" stroke="#52525B" stroke-width="2" />
      <line x1="36" y1="20" x2="36" y2="200" stroke="#52525B" stroke-width="2" />
      <line x1="55" y1="176" x2="395" y2="48" stroke="#004B8D" stroke-width="3.5" />
      <circle cx="110" cy="136" r="6" fill="#18181B" />
      <line x1="110" y1="136" x2="110" y2="155" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="4 3" />
      <circle cx="215" cy="74" r="6" fill="#18181B" />
      <line x1="215" y1="74" x2="215" y2="115" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="4 3" />
      <text x="225" y="102" fill="#9E2A2B" style="font-size: 20px; font-weight: 700;">δ = y − Q</text>
      <circle cx="325" cy="102" r="6" fill="#18181B" />
      <line x1="325" y1="102" x2="325" y2="74" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="4 3" />
      <text x="395" y="38" text-anchor="end" fill="#004B8D" style="font-size: 20px; font-weight: 700;">Đường dự đoán Q</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <div style="font-size: 29px; font-weight: 700; margin-bottom: 16px;" class="fit-num">
      L = ½ [ y − Q(s, a) ]²
    </div>
    <ul>
      <li>Mục tiêu là thu nhỏ chênh lệch bình phương giữa <em>y</em> và <em>Q</em>.</li>
      <li>Quy tắc sửa <em>w</em> chính là một bước giảm đạo hàm theo <em>L</em>.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.0 phút · Nguồn: L11 trang 26–27.

Lời dẫn:
"Về mặt toán học, quy tắc cập nhật trọng số vừa rồi xuất phát từ việc tối thiểu hóa hàm mất mát bình phương L = 1/2 (y − Q)² — kéo đường thẳng dự đoán Q lại gần các mục tiêu thực tế y."
-->

---
layout: default
title: "Cẩn thận Quá khớp (Overfitting)"
section: "Phần 2 · Lý thuyết xấp xỉ"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: center;">
  <div>
    <svg viewBox="0 0 440 230" style="width: 100%; height: 230px;">
      <line x1="36" y1="200" x2="415" y2="200" stroke="#52525B" stroke-width="2" />
      <line x1="36" y1="20" x2="36" y2="200" stroke="#52525B" stroke-width="2" />
      <line x1="55" y1="172" x2="395" y2="54" stroke="#004B8D" stroke-width="3" />
      <path d="M 55 170 C 85 120, 95 152, 110 142 S 165 166, 195 118 S 220 66, 230 72 S 280 166, 310 124 S 345 52, 355 62 S 380 140, 395 106" fill="none" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="6 3" />
      <circle cx="110" cy="142" r="5.5" fill="#18181B" />
      <circle cx="230" cy="72" r="5.5" fill="#18181B" />
      <circle cx="355" cy="62" r="5.5" fill="#18181B" />
      <text x="395" y="160" text-anchor="end" fill="#9E2A2B" style="font-size: 19px; font-weight: 700;">Quá khớp (nhiễu)</text>
      <text x="395" y="42" text-anchor="end" fill="#004B8D" style="font-size: 19px; font-weight: 700;">Mô hình gọn</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <ul>
      <li>Dùng quá nhiều đặc trưng làm đường dự đoán uốn lượn theo nhiễu.</li>
      <li>Đạt điểm rất đẹp trên mẫu cũ nhưng dự đoán kém ở bàn mới.</li>
      <li>Ưu tiên ít đặc trưng có ý nghĩa thật sự.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.0 phút · Nguồn: L11 trang 28–30.

Lời dẫn:
"Tương tự học máy nói chung, dùng quá nhiều đặc trưng rườm rà sẽ gây quá khớp (overfitting) — nhớ vẹt mẫu cũ nhưng sai ở bản đồ mới. Hãy chọn bộ đặc trưng gọn và có ý nghĩa."
-->

---
layout: default
title: "Tìm kiếm Chính sách (Policy Search)"
section: "Phần 2 · Mở rộng"
---

<div style="margin-top: 24px;">
  <ul>
    <li>Để chọn đúng hành động, ta chỉ cần <strong>đúng thứ tự lớn nhỏ</strong> của Q — không cần khớp chính xác từng con số.</li>
    <li><strong>Policy Search:</strong> Bắt đầu từ một bộ trọng số <em>w</em> khả quan (hoặc học từ Q-Learning).</li>
    <li>Thử nhích từng trọng số trong <em>w</em>, chạy vài lượt game rồi giữ lại bộ có tổng thưởng cao hơn.</li>
  </ul>
</div>

<div v-click="1" class="fit-note-line">
  Nhược điểm: không dùng được đạo hàm trực tiếp như Q-Learning nếu không gian trọng số rất lớn.
</div>

<!--
Người trình bày: Người 2 · Thời lượng: 1.0 phút · Nguồn: L11 trang 31–33.

Lời dẫn:
"Một hướng tiếp cận khác gọi là Policy Search: đôi khi hàm Q tuyến tính không cần đoán đúng y hệt điểm số thật, miễn nó xếp hạng đúng hành động tốt nhất lên đầu. Ta có thể nhích trực tiếp trọng số w rồi đánh giá bằng tổng thưởng cả ván."
-->

---
layout: default
title: "Tổng kết 4 phương pháp Học Tăng Cường"
section: "Tổng kết"
---

<table class="fit-table" style="margin-top: 22px;">
  <thead>
    <tr>
      <th>Phương pháp</th>
      <th>Học đại lượng nào?</th>
      <th>Cần bảng T, R?</th>
      <th>Khái quát bàn mới?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Model-Based</strong></td>
      <td>Ước lượng bảng T, R</td>
      <td>Tự ước lượng</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>Direct / TD Learning</strong></td>
      <td>V<sup>π</sup>(s) của chính sách cố định</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>Q-Learning (Bảng)</strong></td>
      <td>Bảng giá trị tối ưu Q(s, a)</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong style="color: #004B8D;">Q-Learning Xấp Xỉ</strong></td>
      <td>Vector trọng số chung <strong>w</strong></td>
      <td>Không</td>
      <td><strong style="color: #004B8D;">Có</strong></td>
    </tr>
  </tbody>
</table>

<!--
Người trình bày: Người 2 · Thời lượng: 1.0 phút · Nguồn: Tổng hợp L10–L11.

Lời dẫn:
"Bảng này tổng kết trọn vẹn 4 phương pháp trong hai bài giảng: từ Model-Based → Direct/TD → Q-Learning bảng → Q-Learning Xấp Xỉ giúp khái quát hóa sang bản đồ mới."
-->

---
layout: default
title: "Hỏi đáp & Tài liệu tham khảo"
section: "Kết thúc"
---

<div style="margin-top: 20px; display: flex; flex-direction: column; gap: 26px;">
  <div style="border-left: 4px solid #004B8D; padding-left: 22px;">
    <div style="font-size: 34px; font-weight: 900; color: #004B8D;">Cảm ơn thầy/cô và các bạn đã lắng nghe!</div>
    <div style="font-size: 25px; color: #52525B; margin-top: 6px;">
      Mời lớp đặt câu hỏi hoặc yêu cầu thử lại bất kỳ kịch bản nào trên Demo.
    </div>
  </div>
  <div>
    <div style="font-size: 23px; font-weight: 700; color: #004B8D; margin-bottom: 12px;">Tài liệu tham khảo &amp; Mô phỏng:</div>
    <ul>
      <li style="font-size: 24px !important; margin-bottom: 12px;"><strong>CS188 UC Berkeley (Fall 2026)</strong> — Dan Klein &amp; Pieter Abbeel</li>
      <li style="font-size: 24px !important; margin-bottom: 12px;">Lecture 10: <em>Reinforcement Learning</em> · Lecture 11: <em>Reinforcement Learning II</em></li>
      <li style="font-size: 24px !important; margin-bottom: 0;">Bộ demo Gridworld Hai Đích &amp; Mini-Pacman được lập trình cục bộ phục vụ bài giảng.</li>
    </ul>
  </div>
  <div v-click="1" class="fit-note-line">
    Câu hỏi gợi mở: Vì sao ngay cả khi đã có bảng Q, tác tử vẫn có thể bỏ lỡ đích tốt hơn?
  </div>
</div>

<!--
Người trình bày: Cả hai · Thời lượng: 5.0 phút · Nguồn: L10 trang 1, L11 trang 1, 34.

Lời dẫn & 3 câu hỏi dự phòng nếu lớp chưa hỏi:
1. Vì sao đã có Q vẫn cần khám phá?
   → Q ban đầu chỉ là ước lượng từ vài mẫu đầu tiên; không thử đường mới dễ kẹt ở phần thưởng nhỏ (như ε = 0 kẹt ở +6).
2. Tác tử chạm đích 1 lần đã coi là học xong chưa?
   → Chưa, cần nhiều lượt để giá trị lan ngược về ô xuất phát và phải đánh giá ở chế độ đóng băng Q (ε = 0).
3. Q-Learning bảng khác Q Xấp Xỉ thế nào?
   → Bảng lưu từng ô (s, a) rời rạc; Q Xấp Xỉ học vector trọng số w chung qua đặc trưng f nên khái quát được sang bản đồ mới.
-->
