---
theme: default
title: Học tăng cường (Reinforcement Learning)
lang: vi
colorSchema: light
aspectRatio: 16/9
canvasWidth: 1280
transition: fade
fonts:
  provider: none
layout: cover
---

# Học tăng cường
<p style="font-size: 32px; font-weight: 700; color: #52525B; margin-top: -4px;">Reinforcement Learning</p>

<div style="width: 64px; height: 2px; background: #004B8D; margin: 12px 0;"></div>

Từ thử và sai đến Q-Learning và Approximate Q-Learning

<div style="margin-top: 28px; font-size: 23px; color: #52525B; line-height: 1.55;">
  Trình bày: <strong>Bùi Phương Nam &amp; Nguyễn Lê Minh Quân</strong> &nbsp;·&nbsp; Thời lượng: ~70 phút
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 0.5 phút · Nguồn: L10 trang 1–3, L11 trang 1–2.

Lời dẫn:
"Xin chào thầy/cô và các bạn. Hôm nay nhóm mình trình bày chủ đề Học tăng cường (Reinforcement Learning), tham khảo từ giáo trình CS188 UC Berkeley.
Trong bài toán này, tác tử không được cho sẵn bản đồ chuyển trạng thái hay đáp án đúng ở từng tình huống. Nó phải tự thử hành động, quan sát phản hồi thưởng phạt và rút kinh nghiệm dần. Bài trình bày đi theo một mạch xuyên suốt kèm các mô phỏng chạy trực tiếp trên slide."

Chuyển tiếp → slide 2: "Bài toán RL gồm nhiều kỹ thuật nối tiếp nhau — làm sao nhìn thấy toàn bộ lộ trình và lý do ra đời của từng thuật toán ngay từ đầu?"
-->

---
layout: default
title: "Bản đồ hành trình: Cây kỹ năng RL"
section: "Tổng quan"
---

<RLSkillTree stage="overview" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: Tổng hợp lộ trình CS188 L10 & L11 (đối chiếu L11 trang 3).

Lời dẫn:
"Thay vì liệt kê mục lục rời rạc, nhóm dùng một cây kỹ năng để theo dõi câu chuyện của cả buổi hôm nay.
- Phần 1 (nửa trên, Bùi Phương Nam): xuất phát từ vòng lặp thử và sai, ta thử dựng lại mô hình (Model-Based Learning), rồi bỏ mô hình với Direct Evaluation, cải tiến thành cập nhật từng bước với TD Learning, và mở khóa Q-Learning để tự chọn hành động.
- Phần 2 (nửa dưới, Nguyễn Lê Minh Quân): khi có Q-Learning dạng bảng, ta vấp phải hai bài toán thực tế là cân bằng khám phá khi học và bùng nổ số trạng thái — dẫn tới hàm khám phá f(u, n), Regret, Approximate Q-Learning và Policy Search.
Mỗi kỹ năng phía sau đều sinh ra để giải quyết đúng điểm nghẽn của kỹ năng ngay trước nó."

Chuyển tiếp → slide 3: "Bắt đầu hành trình với Phần 1: làm sao tác tử đi từ thử và sai ban đầu tới thuật toán Q-Learning?"
-->

---
layout: section
---

## Phần 1
# Từ thử và sai đến Q-Learning

Người trình bày: Bùi Phương Nam · ~35 phút

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 0.5 phút · Nguồn: L10 trang 1–3.

Lời dẫn:
"Chúng ta bắt đầu Phần 1 với câu hỏi gốc: khi nào một hệ thống AI cần tự học từ thử và sai, và làm thế nào để biến chuỗi trải nghiệm rời rạc thành quyết định tối ưu?"

Chuyển tiếp → slide 4: "Trong thực tế, vì sao ta không thể lập kế hoạch sẵn như bài MDP trước mà buộc phải dùng Reinforcement Learning?"
-->

---
layout: default
title: "Khi nào cần Học tăng cường?"
section: "Phần 1 · Nền tảng"
---

<div class="fit-center-stage">
  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px;">
    <div style="border-top: 2px solid #A1A1AA; padding-top: 14px;">
      <div style="font-size: 22px; font-weight: 700; color: #52525B; margin-bottom: 10px;">1. Lúc mới thử</div>
      <svg viewBox="0 0 280 110" style="width: 100%; height: 110px; background: #F8F9FA; border: 1px solid #E4E4E7;">
        <line x1="20" y1="88" x2="260" y2="88" stroke="#A1A1AA" stroke-width="2" />
        <g transform="translate(86, 36) rotate(-22, 35, 30)">
          <rect x="10" y="18" width="52" height="24" rx="4" fill="#FFFFFF" stroke="#52525B" stroke-width="2" />
          <circle cx="56" cy="18" r="8" fill="#FFFFFF" stroke="#52525B" stroke-width="2" />
          <line x1="18" y1="42" x2="10" y2="58" stroke="#52525B" stroke-width="3" />
          <line x1="52" y1="42" x2="64" y2="56" stroke="#52525B" stroke-width="3" />
        </g>
        <text x="195" y="42" fill="#9E2A2B" style="font-size: 18px; font-weight: 700;">Ngã · r &lt; 0</text>
      </svg>
      <p style="font-size: 22px !important; margin-top: 12px; line-height: 1.45 !important;">
        Chưa biết phối hợp khớp chân; bước thử vụng về và mất thăng bằng.
      </p>
    </div>
    <div style="border-top: 2px solid #004B8D; padding-top: 14px;">
      <div style="font-size: 22px; font-weight: 700; color: #004B8D; margin-bottom: 10px;">2. Thử và nhận thưởng</div>
      <svg viewBox="0 0 280 110" style="width: 100%; height: 110px; background: #F8F9FA; border: 1px solid #E4E4E7;">
        <line x1="20" y1="88" x2="260" y2="88" stroke="#A1A1AA" stroke-width="2" />
        <g transform="translate(88, 30)">
          <rect x="10" y="20" width="52" height="24" rx="4" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
          <circle cx="58" cy="20" r="8" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
          <line x1="18" y1="44" x2="16" y2="58" stroke="#004B8D" stroke-width="3" />
          <line x1="52" y1="44" x2="58" y2="58" stroke="#004B8D" stroke-width="3" />
        </g>
        <path d="M 164 56 L 204 56" stroke="#004B8D" stroke-width="2.5" stroke-dasharray="4 3" />
        <text x="172" y="38" fill="#004B8D" style="font-size: 18px; font-weight: 700;">Tiến nhẹ</text>
      </svg>
      <p style="font-size: 22px !important; margin-top: 12px; line-height: 1.45 !important;">
        Giữ lại chuỗi động tác giúp tiến xa hơn và tránh các tư thế làm ngã.
      </p>
    </div>
    <div style="border-top: 2px solid #1E6B43; padding-top: 14px;">
      <div style="font-size: 22px; font-weight: 700; color: #1E6B43; margin-bottom: 10px;">3. Sau ~1.000 lượt thử</div>
      <svg viewBox="0 0 280 110" style="width: 100%; height: 110px; background: #F8F9FA; border: 1px solid #E4E4E7;">
        <line x1="20" y1="88" x2="260" y2="88" stroke="#A1A1AA" stroke-width="2" />
        <g transform="translate(106, 28)">
          <rect x="10" y="20" width="54" height="24" rx="4" fill="#E9F4ED" stroke="#1E6B43" stroke-width="2" />
          <circle cx="60" cy="18" r="8" fill="#E9F4ED" stroke="#1E6B43" stroke-width="2" />
          <line x1="18" y1="44" x2="12" y2="60" stroke="#1E6B43" stroke-width="3" />
          <line x1="54" y1="44" x2="62" y2="60" stroke="#1E6B43" stroke-width="3" />
        </g>
        <path d="M 44 56 L 94 56" stroke="#1E6B43" stroke-width="3" />
        <text x="190" y="38" fill="#1E6B43" style="font-size: 18px; font-weight: 700;">Bước vững</text>
      </svg>
      <p style="font-size: 22px !important; margin-top: 12px; line-height: 1.45 !important;">
        Tự tìm được dáng đi ổn định mà không cần lập trình sẵn quy luật vật lý.
      </p>
    </div>
  </div>

  <div class="fit-cue">
    Trong bài toán thực tế (robot tập đi, điều khiển cánh tay, chơi game), ta <strong>không có bộ phương trình chuyển trạng thái</strong> để giải trước; mọi kinh nghiệm đều đến từ mẫu quan sát khi tương tác.
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 4–11 (AIBO Learning to Walk, Snake, Toddler Robot, Crawler).

Lời dẫn:
"Ở bài trước về MDP, ta giả sử đã biết sẵn xác suất chuyển trạng thái T và hàm thưởng R. Nhưng ngoài thực tế — như robot chó AIBO tập đi, robot rắn leo dốc hay con Crawler trong CS188 — không ai viết nổi công thức chính xác ma sát mặt sàn hay động lực học từng khớp chân.
Thay vào đó, robot tự thử động tác, nhận điểm thưởng dựa trên quãng đường tiến được và tự điều chỉnh qua hàng trăm lượt. Để mô hình hóa quá trình đó một cách chặt chẽ, ta rút gọn nó thành vòng lặp Tác tử – Môi trường."

Chuyển tiếp → slide 5: "Quá trình robot thử động tác và nhận phản hồi từ thế giới được chuẩn hóa thành vòng lặp tương tác và mẫu dữ liệu nào?"
-->

---
layout: default
title: "Vòng lặp tương tác tác tử – môi trường"
section: "Phần 1 · Nền tảng"
---

<div class="fit-task"><b>Đề bài:</b> Lưới 1×4 (Ô 1 → Đích), luôn đi Phải (bước thường r = −1, Đích r = +20). Viết 3 mẫu (s, a, r, s′) liên tiếp.</div>

<AgentLoop />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 3, 12; L11 trang 4.

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: Dải 4 ô [Ô 1, Ô 2, Ô 3, Đích]. Robot xuất phát tại Ô 1, luôn chọn hành động a = Phải →. Mỗi bước vào ô thường nhận r = −1, bước vào ô Đích nhận r = +20. Tìm 3 bộ mẫu chuyển trạng thái (s, a, r, s′) liên tiếp.
- Lời giải từng bước:
  + Bước 1: Từ s = Ô 1 đi Phải → sang s′ = Ô 2, nhận r = −1 ⇒ mẫu 1: (Ô 1, Phải →, −1, Ô 2).
  + Bước 2: Từ s = Ô 2 đi Phải → sang s′ = Ô 3, nhận r = −1 ⇒ mẫu 2: (Ô 2, Phải →, −1, Ô 3).
  + Bước 3: Từ s = Ô 3 đi Phải → vào s′ = Đích, nhận r = +20 ⇒ mẫu 3: (Ô 3, Phải →, +20, Đích).
  (Tổng thưởng không chiết khấu cả lượt: −1 − 1 + 20 = +18.)

Lời dẫn:
(Bấm nút "Bước tiếp →" 3 lần để hoàn tất mẫu đầu, hoặc bấm "Tự chạy" trên demo AgentLoop)
"Đây là nhịp tương tác cơ bản của mọi tác tử Reinforcement Learning:
1. Quan sát trạng thái hiện tại s.
2. Chọn và thực hiện hành động a (ví dụ đi sang phải).
3. Môi trường chuyển tác tử sang trạng thái mới s' và trả phần thưởng r (bước thường −1, vào đích +20).
Mỗi nhịp tạo ra đúng một mẫu trải nghiệm (s, a, r, s'). Toàn bộ các thuật toán hôm nay đều học trực tiếp từ dòng mẫu này."

Chuyển tiếp → slide 6: "Đặt vòng lặp (s, a, r, s′) vào khung toán học MDP, điểm khác biệt cốt lõi giữa giải MDP ngoại tuyến và học RL trực tuyến là gì?"
-->

---
layout: default
title: "Khung bài toán MDP: Offline vs. Online Learning"
section: "Phần 1 · Nền tảng"
---

<div class="fit-two-col" style="margin-top: 18px; align-items: center;">
  <div>
    <div class="fit-col-heading">Vẫn là khung MDP, nhưng bị che T và R</div>
    <ul style="margin-top: 8px;">
      <li><strong>S</strong>: Tập các trạng thái hợp lệ.</li>
      <li><strong>A</strong>: Tập các hành động có thể chọn.</li>
      <li><strong>T(s, a, s′), R(s, a, s′)</strong>: <em>Chưa biết trước</em>.</li>
      <li><strong>π(s)</strong>: Chính sách chọn hành động cần tìm.</li>
    </ul>
  </div>

  <div class="fit-col-ruled">
    <div class="fit-col-heading">Lập kế hoạch vs. Học trực tuyến</div>
    <svg viewBox="0 0 510 265" style="width: 100%; height: 265px; margin-top: 6px;">
      <rect x="8" y="10" width="494" height="110" rx="3" fill="#F8F9FA" stroke="#A1A1AA" stroke-width="1.5" />
      <text x="26" y="42" fill="#52525B" style="font-size: 20px; font-weight: 700;">MDP ngoại tuyến (Offline Planning)</text>
      <text x="26" y="74" fill="#18181B" style="font-size: 19px;">Biết sẵn T, R nên tính nháp trong đầu trước khi đi.</text>
      <text x="26" y="102" fill="#52525B" style="font-size: 18px;">Ví dụ: nhìn sơ đồ hố lửa đã vẽ sẵn để né trước.</text>
      <rect x="8" y="142" width="494" height="112" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
      <text x="26" y="174" fill="#004B8D" style="font-size: 20px; font-weight: 700;">RL trực tuyến (Online Learning)</text>
      <text x="26" y="206" fill="#18181B" style="font-size: 19px;">Không biết T, R nên phải thử thật mới biết kết quả.</text>
      <text x="26" y="234" fill="#004B8D" style="font-size: 18px;">Đôi khi phải rơi xuống bẫy ít nhất một lần mới biết né.</text>
    </svg>
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 12–13.

Lời dẫn:
"Về mặt toán học, thế giới vẫn tuân theo một MDP gồm S, A, T, R. Nhưng điểm rẽ nhánh quan trọng là: ở bài MDP trước, tác tử được phát sẵn bảng T và R nên chỉ việc ngồi tính ngoại tuyến (offline) trong đầu để ra chính sách tối ưu.
Còn trong RL trực tuyến (online), bảng T và R nằm ẩn bên trong môi trường. Muốn biết ô nào là bẫy lửa hay hành động nào dễ bị trượt, tác tử buộc phải thực sự hành động trong thế giới và nếm trải kết quả."

Chuyển tiếp → slide 7: "Khi phải hành động qua nhiều bước liên tiếp, tác tử cộng gộp phần thưởng hiện tại và tương lai theo công thức nào?"
-->

---
layout: default
title: "Mục tiêu dài hạn: Tổng thưởng và hệ số chiết khấu γ"
section: "Phần 1 · Nền tảng"
---

<div class="fit-formula-row" style="padding: 8px 0 14px 0; margin-bottom: 18px;">

$$G_t = r_{t+1} + {\color{#004B8D}\gamma}\, r_{t+2} + {\color{#004B8D}\gamma^2}\, r_{t+3} + \dots$$

</div>

<p style="font-size: 21px !important; color: #52525B; margin: 0 0 22px 0;">
  <strong style="color: #004B8D;">G<sub>t</sub></strong>: tổng thưởng chiết khấu từ bước <em>t</em> · <strong style="color: #004B8D;">r<sub>t+k</sub></strong>: thưởng nhận sau <em>k</em> bước · <strong style="color: #004B8D;">γ ∈ [0, 1]</strong>: hệ số chiết khấu.
</p>

<div class="fit-task"><b>Đề bài:</b> Chọn A (nhận 8 ngay) hay B (chờ 1 bước nhận 10) khi γ = 0.9 và γ = 0.5? Tìm γ để hai lựa chọn hòa nhau.</div>

<GammaCompare />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 3, 21, 24 (ôn tập chiết khấu từ bài MDP).

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: Phương án A nhận thưởng 8 ngay ở bước đầu (r_1 = 8, các bước sau bằng 0). Phương án B bước đầu nhận 0, bước kế tiếp nhận 10 (r_1 = 0, r_2 = 10). So sánh G_A và G_B tại γ = 0.9, γ = 0.5 và tìm γ để G_A = G_B.
- Lời giải từng bước:
  + Tổng thưởng chiết khấu của A: G_A = 8 + γ·0 = 8.0 (không phụ thuộc γ).
  + Tổng thưởng chiết khấu của B: G_B = 0 + γ·10 = 10γ.
  + Khi γ = 0.9: G_B = 0.9 × 10 = 9.0 > 8.0 ⇒ Chọn B.
  + Khi γ = 0.5: G_B = 0.5 × 10 = 5.0 < 8.0 ⇒ Chọn A.
  + Điểm hòa nhau: G_A = G_B ⇔ 10γ = 8 ⇔ γ = 0.8.

Lời dẫn:
"Tác tử không chỉ tối đa hóa phần thưởng của một bước trước mắt, mà là tổng thưởng chiết khấu G_t theo thời gian.
(Thử bấm γ = 0.9 rồi γ = 0.5)
- Với γ = 0.9 (nhìn xa): phần thưởng +10 ở bước sau còn giá trị 9.0 > 8.0 nên tác tử chọn chờ sang B.
- Với γ = 0.5 (ưu tiên ngắn hạn): +10 chỉ còn 5.0 < 8.0 nên tác tử chọn nhận +8 ngay ở A (ngưỡng cân bằng là γ = 0.8)."

Chuyển tiếp → slide 8: "Đã xác định mục tiêu tối đa hóa kỳ vọng G_t nhưng chưa biết T và R — hướng tiếp cận đầu tiên là tự đếm mẫu để dựng lại T, R như thế nào?"
-->

---
layout: default
title: "Cách nghĩ đầu tiên: Model-Based Learning"
section: "Phần 1 · Model-Based vs. Model-Free"
---

<div class="fit-task"><b>Đề bài:</b> Bản đồ Chữ thập (γ = 1), 4 lượt theo π (tại C đi Đông: 3 lần sang D, 1 lần trượt A). Ước lượng T̂(C, Đông, s′).</div>

<CrossMapDemo mode="model-based" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 14–16.

Đề bài đầy đủ & lời giải tính tay (theo đúng thứ tự 4 tập mẫu CS188 L10 trang 16):
- Dữ kiện: Bản đồ Chữ thập 5 ô {A, B, C, D, E}, γ = 1, chính sách cố định π: B→Đông, C→Đông, E→Bắc, A→Thoát, D→Thoát. Quan sát 4 lượt (episodes):
  + Lượt 1: (B, Đông, C, −1), (C, Đông, D, −1), (D, Thoát, x, +10)
  + Lượt 2: (B, Đông, C, −1), (C, Đông, D, −1), (D, Thoát, x, +10)
  + Lượt 3: (E, Bắc, C, −1), (C, Đông, D, −1), (D, Thoát, x, +10)
  + Lượt 4: (E, Bắc, C, −1), (C, Đông, A, −1), (A, Thoát, x, −10)  [lượt bị trượt C → A]
- Lời giải từng bước:
  + Bước 1 — Đếm tần suất chuyển trạng thái cho từng cặp (s, a):
    · (B, Đông): 2 lần đều sang C ⇒ T̂(B, Đông, C) = 2/2 = 1.00.
    · (E, Bắc): 2 lần đều sang C ⇒ T̂(E, Bắc, C) = 2/2 = 1.00.
    · (C, Đông): tổng 4 lần thử, gồm 3 lần sang D (Lượt 1, 2, 3) và 1 lần sang A (Lượt 4) ⇒ T̂(C, Đông, D) = 3/4 = 0.75; T̂(C, Đông, A) = 1/4 = 0.25.
  + Bước 2 — Ghi nhận hàm thưởng thực nghiệm R̂(s, a, s′):
    · R̂(B, Đông, C) = −1; R̂(E, Bắc, C) = −1; R̂(C, Đông, D) = −1; R̂(C, Đông, A) = −1; R̂(D, Thoát, x) = +10; R̂(A, Thoát, x) = −10.
  + Bước 3: Giải MDP ước lượng (T̂, R̂) bằng Policy Evaluation hoặc Value Iteration.

Lời dẫn:
"Nếu chưa biết T và R, ý tưởng tự nhiên nhất là đếm tần suất kết quả để dựng lại mô hình thực nghiệm T̂ và R̂ — đó là Model-Based Learning (học dựa trên mô hình).
Trên Bản đồ Chữ thập 5 ô (A, B, C, D, E) với chính sách π cố định:
(Bấm nút 'Lượt tiếp →' hoặc chọn nhanh L1..L4)
Trong 3 lượt đầu, từ C đi Đông đều tới D (+10); đến Lượt 4 (theo thứ tự CS188), từ C đi Đông bị trượt lên A (−10). Tổng cộng tại (C, Đông) có 3/4 lần tới D và 1/4 lần trượt lên A, nên T̂(C, Đông, D) = 0.75 và T̂(C, Đông, A) = 0.25.
Khi đã có mô hình T̂ và R̂, ta giải MDP như bài trước."

Chuyển tiếp → slide 9: "Ước lượng bảng T̂(s, a, s′) cần tới |S|²|A| tham số khi không gian trạng thái lớn — liệu ta có thể tính kỳ vọng giá trị mà không cần dựng T̂?"
-->

---
layout: default
title: "Vì sao chuyển sang Model-Free Learning?"
section: "Phần 1 · Model-Based vs. Model-Free"
---

<div class="fit-center-stage" style="gap: 18px;">
  <div style="font-size: 23px; color: #18181B;">
    Model-Based gặp rào cản khi không gian lớn (bảng <strong>T(s, a, s′)</strong> có <strong>|S|²|A|</strong> ô). Nếu thu trực tiếp <strong>N</strong> mẫu <strong>a₁, …, a<sub>N</sub></strong>, ta có cần dựng phân phối trung gian không?
  </div>

<div class="fit-katex-sm" style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; margin-top: 4px;">
<div style="padding: 18px 20px; border-top: 2px solid #71717A; background: #F8F9FA;">
  <div style="font-size: 22px; font-weight: 700; color: #18181B; margin-bottom: 10px;">Model-Based (ước lượng P̂(a))</div>

$$\hat{P}(a) = \frac{\text{num}(a)}{N}, \qquad E[A] \approx \sum_a \hat{P}(a)\cdot a$$

  <div style="font-size: 20px; color: #52525B; margin-top: 10px;">
    Đếm số lần xuất hiện num(a) để học mô hình P̂(a) rồi mới tính kỳ vọng.
  </div>
</div>
<div style="padding: 18px 20px; border-top: 2.5px solid #004B8D; background: #F0F4F8;">
  <div style="font-size: 22px; font-weight: 700; color: #004B8D; margin-bottom: 10px;">Model-Free (trung bình mẫu thẳng)</div>

$$E[A] \approx \frac{1}{N}\sum_{i=1}^{N} a_i$$

  <div style="font-size: 20px; color: #18181B; margin-top: 10px;">
    Cộng trực tiếp N mẫu aᵢ rồi chia N, bỏ qua bước dựng bảng P̂(a).
  </div>
</div>
</div>

  <div class="fit-cue">
    Ví dụ <strong>Expected Age</strong> (tuổi kỳ vọng sinh viên CS188): Model-Free vẫn đúng vì <strong>các mẫu aᵢ tự xuất hiện theo đúng tần suất thật</strong> của phân phối ẩn.
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 17–18 (Expected Age & Model-Free Learning).

Lời dẫn:
"Model-Based rất trực quan, nhưng khi bản đồ có hàng nghìn trạng thái, việc ước lượng bảng T(s, a, s') kích thước |S|²|A| rất tốn kém. Câu hỏi đặt ra: ta có bắt buộc phải học phân phối xác suất trước khi tính kỳ vọng không?
CS188 minh họa bằng bài toán tính tuổi kỳ vọng E[A] của sinh viên trong lớp khi chưa biết P(A), thay vào đó thu thập N mẫu tuổi [a_1, a_2, ..., a_N]:
- Cách Model-Based đếm num(a)/N cho từng độ tuổi để ước lượng P^(a) rồi mới nhân tổng trọng số — đúng vì dần dần học đúng mô hình.
- Cách Model-Free cộng thẳng các mẫu a_i rồi chia cho N — vẫn đúng vì các mẫu tự khắc xuất hiện với tần suất đúng của phân phối thật!
Đưa ý tưởng Model-Free này vào bài toán đánh giá chính sách cố định π, ta có phương pháp đầu tiên: Direct Evaluation."

Chuyển tiếp → slide 10: "Áp dụng cách lấy trung bình mẫu trực tiếp lên một chính sách cố định π trong Passive RL, ta tính giá trị V^π(s) của từng ô như thế nào?"
-->

---
layout: default
title: "Passive RL: Direct Evaluation"
section: "Phần 1 · Passive RL"
---

<div class="fit-task"><b>Đề bài:</b> Từ 4 lượt trên Bản đồ Chữ thập (γ = 1, π cố định), tính V(A), V(B), V(C), V(D), V(E) bằng Direct Evaluation.</div>

<CrossMapDemo mode="direct" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 19–22.

Đề bài đầy đủ & lời giải tính tay (theo đúng 4 lượt CS188 L10 trang 22, γ = 1):
- Dữ kiện: Chính sách cố định π (B→Đông, C→Đông, E→Bắc, A & D→Thoát), γ = 1. Bốn lượt quan sát:
  + Lượt 1: B (−1) → C (−1) → D (+10) → Thoát. Tổng thưởng từ từng ô: G(B) = −1 − 1 + 10 = +8; G(C) = −1 + 10 = +9; G(D) = +10.
  + Lượt 2: B (−1) → C (−1) → D (+10) → Thoát. G(B) = +8; G(C) = +9; G(D) = +10.
  + Lượt 3: E (−1) → C (−1) → D (+10) → Thoát. G(E) = −1 − 1 + 10 = +8; G(C) = +9; G(D) = +10.
  + Lượt 4: E (−1) → C (−1) → A (−10) → Thoát (trượt tại C). G(E) = −1 − 1 − 10 = −12; G(C) = −1 − 10 = −11; G(A) = −10.
- Lời giải từng bước (trung bình cộng các mẫu tổng thưởng tại mỗi trạng thái):
  + V(A) = (−10) / 1 = −10
  + V(D) = (10 + 10 + 10) / 3 = +10
  + V(B) = (8 + 8) / 2 = +8
  + V(E) = (8 − 12) / 2 = −2
  + V(C) = (9 + 9 + 9 − 11) / 4 = 16 / 4 = +4

Lời dẫn:
"Trong Passive Reinforcement Learning (đánh giá một policy cho sẵn), tác tử được giao sẵn chính sách cố định π ('along for the ride') và chỉ cần học giá trị trạng thái V^π(s) qua trải nghiệm thực tế.
Với Direct Evaluation, mỗi lần đi qua trạng thái s, ta ghi lại tổng thưởng chiết khấu từ s tới cuối lượt rồi lấy trung bình cộng.
(Bấm 'Lượt tiếp →' qua L1..L4 và thử nút 'Xem từng lượt' / 'Xem TB 4 lượt')
Ở ô C (với γ = 1): Lượt 1, 2, 3 đều đạt +9, riêng Lượt 4 bị trượt sang A nhận −11, nên V(C) = (9 + 9 + 9 − 11)/4 = +4. Tương tự V(B) = +8, V(E) = −2, hoàn toàn không cần biết T hay R."

Chuyển tiếp → slide 11: "Hãy để ý kết quả V(B) = +8 nhưng V(E) = −2 dù cả B và E đều đi thẳng vào C — vì sao Direct Evaluation lại sinh ra mâu thuẫn này?"
-->

---
layout: default
title: "Hạn chế của Direct Evaluation"
section: "Phần 1 · Passive RL"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: center;">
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
    <div class="fit-col-heading">Cùng đi tới C nhưng V(B) ≠ V(E)</div>
    <ul>
      <li>Mỗi ô tính trung bình hoàn toàn cô lập.</li>
      <li>Bỏ phí thông tin nối tiếp từ <strong>V(C)</strong>.</li>
      <li>Học rất chậm (và phải chờ hết lượt mới có mẫu).</li>
    </ul>
  </div>
</div>

<div v-click="1" class="fit-bridge-q">
  Muốn học nhanh hơn, ta cần tận dụng mối liên kết giữa các trạng thái như phương trình Bellman, nhưng làm sao làm được khi không có T và R?
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 23.

Lời dẫn:
"Direct Evaluation có ưu điểm là dễ hiểu, không cần biết T, R và về lâu dài vẫn hội tụ đúng giá trị trung bình. Nhưng nhược điểm của nó lộ rất rõ ngay sau 4 lượt vừa xem:
Ô B và ô E đều đi chắc chắn tới C với cùng bước thưởng −1, lẽ ra giá trị của B và E phải bằng nhau! Thế nhưng Direct Evaluation lại ra V(B) = +8 còn V(E) = −2, chỉ vì B tình cờ rơi vào 2 lượt may mắn còn E dính đúng Lượt 4 bị trượt ở C.
Lý do là mỗi trạng thái học tách biệt, bỏ phí thông tin kết nối giữa các ô nên tốn rất nhiều thời gian để học. Vậy làm sao tận dụng liên kết kiểu Bellman mà không cần T, R?"

Chuyển tiếp → slide 12: "Nếu ta thay phép tính tổng có trọng số T trong Policy Evaluation bằng cách lấy nhiều mẫu trực tiếp từ trạng thái s thì sẽ vướng rào cản nào?"
-->

---
layout: default
title: "Thử tận dụng liên kết: Lấy mẫu kiểu Bellman?"
section: "Phần 1 · TD Learning"
---

<div class="fit-formula-row" style="padding: 8px 0 14px 0; margin-bottom: 18px;">

$$V_{k+1}^\pi(s) \leftarrow \sum_{s'} T(s, \pi(s), s')\big[\, R(s, \pi(s), s') + \gamma V_k^\pi(s') \,\big]$$

</div>

<div class="fit-two-col" style="align-items: center;">
  <div>
    <div class="fit-col-heading">Ý tưởng lấy mẫu ngay tại s</div>
    <p style="font-size: 24px !important;">
      Với <em>V<sub>k</sub><sup>π</sup>(s)</em> ở vòng <em>k</em>, thay tổng theo <em>T</em> bằng trung bình các mẫu <em>sample<sub>i</sub></em> từ <em>s</em>:
    </p>
    <div style="font-size: 23px; padding: 12px 16px; background: #F8F9FA; border-left: 3px solid #004B8D; margin-top: 10px;" class="fit-num">
      sample<sub>i</sub> = r<sub>i</sub> + γ V<sub>k</sub><sup>π</sup>(s′<sub>i</sub>) &nbsp;→&nbsp; chia trung bình <em>n</em> mẫu
    </div>
  </div>

  <div class="fit-col-ruled">
    <div class="fit-col-heading">Rào cản thực tế</div>
    <svg viewBox="0 0 410 144" style="width: 100%; height: 168px;">
      <defs>
        <marker id="sb-arr" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M1,1 L8,4.5 L1,8 Z" fill="#004B8D" />
        </marker>
      </defs>
      <circle cx="44" cy="72" r="24" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
      <text x="44" y="79" text-anchor="middle" fill="#004B8D" style="font-size: 22px; font-weight: 700;">s</text>
      <line x1="72" y1="60" x2="152" y2="28" stroke="#52525B" stroke-width="2" marker-end="url(#sb-arr)" />
      <line x1="72" y1="72" x2="152" y2="72" stroke="#004B8D" stroke-width="2.5" marker-end="url(#sb-arr)" />
      <line x1="72" y1="84" x2="152" y2="116" stroke="#52525B" stroke-width="2" marker-end="url(#sb-arr)" />
      <circle cx="174" cy="24" r="16" fill="#FFFFFF" stroke="#A1A1AA" stroke-width="1.5" />
      <text x="174" y="30" text-anchor="middle" fill="#52525B" style="font-size: 16px;">s′₁</text>
      <circle cx="174" cy="72" r="16" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
      <text x="174" y="78" text-anchor="middle" fill="#004B8D" style="font-size: 16px; font-weight: 700;">s′₂</text>
      <circle cx="174" cy="120" r="16" fill="#FFFFFF" stroke="#A1A1AA" stroke-width="1.5" />
      <text x="174" y="126" text-anchor="middle" fill="#52525B" style="font-size: 16px;">s′₃</text>
      <text x="206" y="65" fill="#9E2A2B" style="font-size: 20px; font-weight: 700;">Không thể tua ngược</text>
      <text x="206" y="94" fill="#52525B" style="font-size: 19px;">để đứng mãi ở s lấy mẫu</text>
    </svg>
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 24–25.

Lời dẫn:
"Trong Policy Evaluation của bài trước, mỗi vòng lặp ta cập nhật V^π(s) bằng trung bình có trọng số nhìn trước một bước (one-step look-ahead) qua các ô s'. Khi không biết T và R, ý tưởng đầu tiên là thực hiện hành động π(s) nhiều lần tại s để thu các mẫu sample_i = R(s, π(s), s'_i) + γ V_k^π(s'_i) rồi chia trung bình.
Nhưng trong tương tác trực tuyến, vừa bước từ s sang s'_2 là tác tử đã ở trạng thái mới — ta không thể 'tua ngược thời gian' (rewind time) để đứng lại ở s lấy tiếp mẫu thứ 2, thứ 3.
Vậy thay vì gom nhiều mẫu một lúc tại s, ta kết hợp trung bình trượt ngay mỗi lần đi qua s."

Chuyển tiếp → slide 13: "Không thể tua ngược thời gian để lấy nhiều mẫu tại một chỗ — làm sao học cuốn chiếu ngay từ từng bước chuyển đơn lẻ (s, a, r, s′)?"
-->

---
layout: default
title: "Ý tưởng TD Learning (Temporal Difference)"
section: "Phần 1 · TD Learning"
---

<div class="fit-center-stage">
  <svg viewBox="0 0 1040 198" style="width: 100%; height: 198px;">
    <defs>
      <marker id="tdi-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
      </marker>
    </defs>
    <rect x="80" y="20" width="250" height="86" rx="4" fill="#FFFFFF" stroke="#004B8D" stroke-width="2" />
    <text x="205" y="56" text-anchor="middle" fill="#004B8D" style="font-size: 25px; font-weight: 700;">Trạng thái s</text>
    <text x="205" y="88" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Đang ước lượng V<sup>π</sup>(s)</text>
    <line x1="336" y1="63" x2="674" y2="63" stroke="#004B8D" stroke-width="3" marker-end="url(#tdi-arr)" />
    <text x="505" y="48" text-anchor="middle" fill="#18181B" style="font-size: 22px; font-weight: 700;">Đi theo π(s) → nhận r</text>
    <rect x="684" y="20" width="276" height="86" rx="4" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="822" y="56" text-anchor="middle" fill="#004B8D" style="font-size: 25px; font-weight: 700;">Trạng thái s′</text>
    <text x="822" y="88" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Dùng sẵn ước lượng V<sup>π</sup>(s′)</text>
    <path d="M 822 112 C 660 156, 370 156, 205 112" fill="none" stroke="#004B8D" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#tdi-arr)" />
    <rect x="275" y="146" width="470" height="32" rx="3" fill="#FFFFFF" />
    <text x="510" y="170" text-anchor="middle" fill="#004B8D" style="font-size: 21px; font-weight: 700;">Bootstrapping: nhích V(s) về phía r + γ V(s′) ngay sau 1 bước</text>
  </svg>

  <ul>
    <li>Học từ mọi trải nghiệm: cập nhật <strong>V<sup>π</sup>(s)</strong> ngay sau mỗi bước chuyển <strong>(s, a, s′, r)</strong> (chính sách <strong>π</strong> vẫn cố định).</li>
    <li>Kết quả <strong>s′</strong> nào có xác suất cao sẽ tự xuất hiện thường xuyên hơn và đóng góp nhiều lần cập nhật hơn.</li>
  </ul>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 26–27.

Lời dẫn:
"Đó chính là ý tưởng của TD Learning (Temporal Difference Learning):
Chính sách π vẫn giữ cố định — ta vẫn đang làm nhiệm vụ đánh giá chính sách (policy evaluation). Nhưng mỗi khi trải nghiệm một bước chuyển từ s sang s' và nhận thưởng r, ta ghép ngay r với ước lượng hiện có V^π(s') thành mẫu mục tiêu sample = r + γ V^π(s'), rồi dịch chuyển V^π(s) một phần về phía mẫu đó theo trung bình trượt.
Kỹ thuật dùng ước lượng hiện tại của trạng thái kế tiếp V^π(s') để cập nhật V^π(s) gọi là bootstrapping. Các trạng thái s' có xác suất cao tự khắc xảy ra nhiều hơn, nên trung bình trượt sẽ mô phỏng đúng cập nhật Bellman."

Chuyển tiếp → slide 14: "Phép dịch chuyển V^π(s) theo trung bình trượt được viết thành công thức cụ thể như thế nào và vì sao nó giúp quên dần các ước lượng sai ban đầu?"
-->

---
layout: default
title: "Công thức TD Learning và trung bình trượt hàm mũ"
section: "Phần 1 · TD Learning"
---

<div class="fit-formula-row" style="padding: 6px 0 12px 0; margin-bottom: 16px;">

$$y = r + \gamma \, V^\pi(s')$$

$$V^\pi(s) \leftarrow (1 - {\color{#004B8D}\alpha})\, V^\pi(s) + {\color{#004B8D}\alpha}\, y \;=\; V^\pi(s) + {\color{#004B8D}\alpha}\big[\, y - V^\pi(s) \,\big]$$

</div>

<div class="fit-sym-grid" style="gap: 14px 40px;">
  <div class="fit-sym-item"><span class="fit-sym-key">y (sample)</span><span>Mẫu mục tiêu mới (nếu s′ kết thúc thì y = r)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">α ∈ (0, 1]</span><span>Tốc độ học (learning rate): tỷ trọng tin vào mẫu mới</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">y − V<sup>π</sup>(s)</span><span>Sai số TD (TD error) giữa mẫu mới và dự đoán cũ</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Trọng số (1−α)ⁿ</span><span>Mẫu càng cũ có trọng số càng nhỏ khi α cố định</span></div>
</div>

<div class="fit-cue" style="margin-top: 18px;">
  <strong>Exponential Moving Average (EMA):</strong> Ưu tiên mẫu gần đây và quên dần quá khứ xa (vốn dùng V<sup>π</sup>(s′) lúc đầu còn sai); chọn lịch giảm <strong>α</strong> phù hợp để hội tụ.
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 27–28.

Lời dẫn:
"Về công thức, TD Learning gói gọn trong 2 bước:
- Bước 1: Tính mẫu mục tiêu y = r + γ V^π(s') (trong slide CS188 ký hiệu là sample; nếu s' là trạng thái kết thúc thì y = r).
- Bước 2: Kết hợp giá trị cũ và mẫu mới với tốc độ học α: (1−α)V^π(s) + α·y, viết tương đương là cộng thêm α nhân sai số TD (y − V^π(s)).
Cách kết hợp này gọi là Exponential Moving Average (EMA): với α cố định, mẫu càng cũ có trọng số càng nhỏ. Lịch giảm α còn cần thỏa điều kiện hội tụ, không chỉ đơn giản là giảm về 0."

Chuyển tiếp → slide 15: "Hãy thử tính tay và chạy trực tiếp TD Learning trên Bản đồ Chữ thập để xem giá trị lan truyền ngược qua từng bước đi như thế nào."
-->

---
layout: default
title: "Demo TD Learning: Lan truyền giá trị và tốc độ học α"
section: "Phần 1 · TD Learning"
---

<div class="fit-task"><b>Đề bài:</b> Cho V ban đầu (D = 8, ô khác = 0), γ = 1, α = 0.5. Tính V(B), V(C) sau 3 mẫu r = −2: B→C, C→D, rồi lại B→C.</div>

<TDWalkthrough />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 3.5 phút · Nguồn: L10 trang 29 (Bước 1–2 khớp ví dụ PDF; Bước 3 mở rộng thêm 1 lượt B→C để thấy giá trị lan ngược về B).

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: Bản đồ Chữ thập với V_0 = {A: 0, B: 0, C: 0, D: 8, E: 0}, γ = 1, α = 1/2 = 0.5. Quan sát lần lượt 3 bước chuyển đều có thưởng r = −2: (1) B, Đông, C, −2; (2) C, Đông, D, −2; (3) lặp lại B, Đông, C, −2 ở lượt kế.
- Lời giải từng bước (với α = 0.5, γ = 1):
  + Bước 1 (B → C, r = −2):
    y_1 = r + γ V(C) = −2 + 1 × 0 = −2.
    V(B) ← 0 + 0.5 × (−2 − 0) = −1. (Bảng V: B = −1, C = 0, D = 8 — khớp L10 trang 29).
  + Bước 2 (C → D, r = −2):
    y_2 = r + γ V(D) = −2 + 1 × 8 = +6.
    V(C) ← 0 + 0.5 × (6 − 0) = +3. (Bảng V: B = −1, C = 3, D = 8 — khớp L10 trang 29).
  + Bước 3 (B → C lặp lại, r = −2):
    Nhờ V(C) đã tăng lên 3 ở Bước 2, mục tiêu mới là y_3 = −2 + 1 × 3 = +1.
    V(B) ← −1 + 0.5 × (1 − (−1)) = −1 + 1 = 0. (Giá trị tốt từ D đã lan ngược qua C về B!).
  (Đối chiếu nhanh α khác trên thanh trượt: nếu α = 0.2 thì sau 3 bước V(C) = 1.2, V(B) = −0.56; nếu α = 0.8 thì V(C) = 4.8, V(B) = +1.92.)

Lời dẫn:
"Ta xem trực tiếp TD Learning xử lý ví dụ trên L10 trang 29 (γ = 1, α = 0.5, D đang có giá trị 8):
- (Bấm nút chính lần 1: B → C) Thưởng r = −2, V(C) = 0 nên y = −2; V(B) giảm từ 0 xuống −1.
- (Bấm nút chính lần 2: C → D) Dù r = −2 nhưng V(D) = 8 nên y = +6, kéo V(C) từ 0 lên +3 — đúng kết quả trên slide CS188.
- (Bấm nút chính lần 3: B → C lại) Nhờ C vừa tăng lên +3, mục tiêu y = −2 + 3 = +1 kéo V(B) từ −1 ngược lên 0. Giá trị từ D đã lan ngược về B mà không cần T, R!
(Bấm nhanh 0.2 / 0.5 / 0.8) α nhỏ cập nhật dè dặt, ổn định trước nhiễu; α lớn kéo rất mạnh về mẫu vừa gặp."

Chuyển tiếp → slide 16: "TD Learning đã giải xong bài toán đánh giá chính sách cố định π — giờ nếu muốn tác tử tự tìm chính sách tối ưu π*, ta bước sang chặng tiếp theo trên cây kỹ năng."
-->

---
layout: default
title: "Cây kỹ năng (Chặng 1): Sang Active RL"
section: "Phần 1 · Chuyển tiếp"
---

<RLSkillTree stage="after-td" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.0 phút · Nguồn: L10 trang 30–32.

Lời dẫn:
"Nhìn lại cây kỹ năng sau chặng 1: chúng ta đã mở khóa được kỹ năng đánh giá chính sách cố định π một cách hiệu quả qua từng bước bằng TD Learning.
Nhưng từ đầu tới giờ vẫn là Passive RL — tác tử chỉ đi theo chính sách π cho sẵn ('along for the ride'). Bây giờ bước sang Active RL (L10 trang 31–32), tác tử phải TỰ CHỌN hành động để tìm chính sách tối ưu π*. Liệu chỉ học V(s) có đủ để chọn hành động không?"

Chuyển tiếp → slide 17: "Nếu đã học được bảng giá trị trạng thái V(s), vì sao tác tử vẫn bế tắc khi muốn tự rút ra hành động tối ưu mà không có T và R?"
-->

---
layout: default
title: "Vì sao biết V(s) vẫn chưa đủ để chọn hành động?"
section: "Phần 1 · Q-Learning"
---

<div class="fit-two-col fit-katex-sm" style="margin-top: 24px;">
<div>
  <div class="fit-col-heading">Nếu chỉ học V(s)</div>
  <p style="margin-top: 10px; font-size: 24px !important;">
    Muốn chọn hướng tốt nhất tại ô <em>s</em>, ta buộc phải tính:
  </p>
  <div style="padding: 8px 16px; background: #F8F9FA; border-left: 3px solid #71717A; margin: 14px 0;">

$$\arg\max_a \sum_{s'} T(s, a, s')\big[\, R(s, a, s') + \gamma V(s') \,\big]$$

  </div>
  <p style="color: #9E2A2B; font-weight: 700; font-size: 24px !important;">
    Bế tắc: thiếu bảng T và R nên không tính nổi.
  </p>
</div>
<div class="fit-col-ruled">
  <div class="fit-col-heading">Học thẳng Q(s, a)</div>
  <p style="margin-top: 10px; font-size: 24px !important;">
    Gắn giá trị cho từng q-state (trạng thái <em>s</em>, hành động <em>a</em>):
  </p>
  <div style="padding: 8px 16px; background: #F0F4F8; border-left: 3px solid #004B8D; margin: 14px 0;">

$$\pi(s) = \arg\max_a {\color{#004B8D} Q(s, a)}$$

  </div>
  <p style="color: #004B8D; font-weight: 700; font-size: 24px !important;">
    Chọn hành động cũng hoàn toàn Model-Free!
  </p>
</div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 30–32.

Lời dẫn:
"Câu trả lời là không! Nhìn bên trái (L10 trang 30): TD Value Learning giúp đánh giá V(s) không cần mô hình, nhưng khi muốn biến V(s) thành chính sách mới, công thức tính Q(s, a) từ V(s') vẫn đòi hỏi tổng theo xác suất T(s, a, s') và R(s, a, s') đang bị ẩn.
Ý tưởng đột phá ở bên phải: hãy học trực tiếp Q-values thay vì state values! Khi đã có Q(s, a), việc chọn hành động argmax_a Q(s, a) cũng trở nên hoàn toàn Model-Free."

Chuyển tiếp → slide 18: "Đã chuyển mục tiêu sang học Q(s, a) — về mặt công thức quy hoạch động, Q-Value Iteration đảo vị trí max và tổng Σ T ra sao để lấy mẫu được?"
-->

---
layout: default
title: "Cầu nối: Từ Value Iteration sang Q-Value Iteration"
section: "Phần 1 · Q-Learning"
---

<div class="fit-center-stage" style="gap: 18px;">
  <div style="padding: 12px 20px; border-left: 3px solid #71717A; background: #F8F9FA;">
    <div style="font-size: 20px; font-weight: 700; color: #52525B; margin-bottom: 4px;">
      Value Iteration (V₀(s) = 0): max nằm ngoài tổng Σ T
    </div>

$$V_{k+1}(s) \leftarrow \max_a \sum_{s'} T(s, a, s')\big[\, R(s, a, s') + \gamma V_k(s') \,\big]$$

  </div>

  <div style="padding: 12px 20px; border-left: 3px solid #004B8D; background: #F0F4F8;">
    <div style="font-size: 20px; font-weight: 700; color: #004B8D; margin-bottom: 4px;">
      Q-Value Iteration (Q₀(s, a) = 0): tổng Σ T nằm ngoài cùng (thay được bằng mẫu!)
    </div>

$$Q_{k+1}(s, a) \leftarrow \sum_{s'} T(s, a, s')\big[\, R(s, a, s') + \gamma \max_{a'} Q_k(s', a') \,\big]$$

  </div>

  <div class="fit-cue">
    Khi tổng kỳ vọng <strong>Σ<sub>s′</sub> T(s, a, s′)</strong> nằm ngoài cùng, mỗi bước trải nghiệm <strong>(s, a, r, s′)</strong> là một mẫu trực tiếp của biểu thức bên trong — dẫn thẳng tới Q-Learning.
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 33.

Lời dẫn:
"Slide Detour: Q-Value Iteration (L10 trang 33) giải thích vì sao học Q-values lại lấy mẫu tự nhiên đến vậy:
Ở Value Iteration phía trên, toán tử max_a chắn bên ngoài tổng Σ T, nên ta không thể lấy trung bình mẫu gộp chung được.
Nhưng khi viết cho mọi q-state dưới dạng Q-Value Iteration (khởi tạo Q_0(s, a) = 0), toán tử max_{a'} chui vào bên trong, đẩy tổng kỳ vọng Σ_{s'} T(s, a, s') ra ngoài cùng! Nhờ vậy ta chỉ cần thay tổng theo T bằng trung bình trượt trên các mẫu trải nghiệm là ra ngay Q-Learning."

Chuyển tiếp → slide 19: "Thay phép lấy kỳ vọng theo T của Q-Value Iteration bằng trung bình trượt trên từng mẫu (s, a, s′, r), công thức Q-Learning được viết cụ thể thế nào?"
-->

---
layout: default
title: "Thuật toán Q-Learning"
section: "Phần 1 · Q-Learning"
---

<div class="fit-formula-row" style="padding: 8px 0 14px 0; margin-bottom: 18px;">

$$y = r + \gamma \, {\color{#004B8D} \max_{a'} Q(s', a')}$$

$$Q(s, a) \leftarrow Q(s, a) + {\color{#004B8D} \alpha} \big[\, y - Q(s, a) \,\big]$$

</div>

<div class="fit-sym-grid">
  <div class="fit-sym-item"><span class="fit-sym-key">Q(s, a)</span><span>Ước lượng cũ của cặp (trạng thái s, hành động a)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">y (sample)</span><span>Mẫu mục tiêu mới dùng max<sub>a′</sub> Q(s′, a′)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">α ∈ (0, 1]</span><span>Tốc độ học: tương đương (1 − α)Q(s, a) + α·y</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Nếu s′ kết thúc</span><span>Không còn bước kế tiếp nên y = r</span></div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 34, L11 trang 5.

Lời dẫn:
"Q-Learning chính là Q-Value Iteration dựa trên mẫu (sample-based Q-value iteration):
Mỗi khi nhận mẫu chuyển trạng thái (s, a, s', r), ta tính mẫu mục tiêu y = r + γ max_{a'} Q(s', a'), rồi đưa vào trung bình trượt Q(s, a) ← (1 − α)Q(s, a) + α·y, tương đương Q(s, a) + α(y − Q(s, a)).
Lưu ý quy tắc biên rất quan trọng khi tính tay và lập trình: nếu s' là trạng thái kết thúc (terminal), không còn hành động tương lai nên mục tiêu chỉ là y = r."

Chuyển tiếp → slide 20: "Trong lúc học, tác tử thường xuyên phải đi thử các nước chưa tối ưu — liệu điều đó có làm hỏng giá trị Q* mà Q-Learning đang học không?"
-->

---
layout: default
title: "Tính chất Off-Policy Learning"
section: "Phần 1 · Q-Learning"
---

<div class="fit-center-stage">
  <svg viewBox="0 0 1040 166" style="width: 100%; height: 166px;">
    <defs>
      <marker id="op-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
      </marker>
    </defs>
    <rect x="20" y="16" width="440" height="128" rx="4" fill="#FFFFFF" stroke="#71717A" stroke-width="1.5" />
    <text x="240" y="52" text-anchor="middle" fill="#18181B" style="font-size: 23px; font-weight: 700;">1. Hành động thực tế lúc học</text>
    <text x="240" y="88" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Có thể thử hướng chưa tốt để dò đường</text>
    <text x="240" y="118" text-anchor="middle" fill="#52525B" style="font-size: 19px;">(chính sách hành vi đang thử nghiệm)</text>
    <line x1="470" y1="80" x2="554" y2="80" stroke="#004B8D" stroke-width="3" marker-end="url(#op-arr)" />
    <rect x="564" y="16" width="456" height="128" rx="4" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="792" y="52" text-anchor="middle" fill="#004B8D" style="font-size: 23px; font-weight: 700;">2. Mục tiêu cập nhật trong công thức</text>
    <text x="792" y="88" text-anchor="middle" fill="#18181B" style="font-size: 21px; font-weight: 700;">Luôn lấy max Q(s′, a′) tại trạng thái kế tiếp</text>
    <text x="792" y="118" text-anchor="middle" fill="#004B8D" style="font-size: 19px;">Học Q* khi đủ điều kiện hội tụ</text>
  </svg>

  <ul>
    <li><strong>Off-policy:</strong> cách chọn hành động để lấy dữ liệu có thể khác với policy đang học.</li>
    <li>Dù đi ngẫu nhiên, mục tiêu cập nhật vẫn dùng <strong>max<sub>a′</sub> Q(s′, a′)</strong>. Hội tụ cần các điều kiện ở slide sau.</li>
  </ul>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 37, L11 trang 6.

Lời dẫn:
"Kết quả rất đặc biệt được nhấn mạnh ở cuối bài giảng L10 là off-policy learning: policy dùng để thu dữ liệu có thể khác policy mục tiêu.
Ngay cả khi trong lúc học tác tử chưa chọn hành động tối ưu — chẳng hạn chọn bước ngẫu nhiên để thám hiểm — công thức cập nhật vẫn luôn lấy max_{a'} Q(s', a'), tức đánh giá theo hành động tốt nhất từ s' trở đi. Vì vậy Q-Learning có thể học Q* từ dữ liệu khám phá, khi thỏa các điều kiện hội tụ ở slide sau."

Chuyển tiếp → slide 21: "Để tính chất off-policy đảm bảo hội tụ về Q* trên lý thuyết, quá trình khám phá và tốc độ học α phải thỏa những điều kiện (caveats) nào?"
-->

---
layout: default
title: "Điều kiện hội tụ của Q-Learning dạng bảng"
section: "Phần 1 · Q-Learning"
---

<div class="fit-two-col fit-katex-sm" style="margin-top: 24px;">
  <div>
    <div class="fit-col-heading">Điều kiện hội tụ (Caveats)</div>
    <ul>
      <li>Mọi cặp (s, a) phải được thăm vô hạn lần trong giới hạn lý thuyết.</li>
      <li>Phải giảm dần α về đủ nhỏ theo thời gian...</li>
      <li>...nhưng không được giảm α quá nhanh.</li>
    </ul>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Hệ quả &amp; lưu ý thực tế</div>
    <ul>
      <li>Vẫn phải thu đủ dữ liệu cho mọi cặp (s, a).</li>
      <li>Thực tế ngừng khám phá sớm dễ kẹt đích phụ.</li>
      <li>Sang hàm xấp xỉ, bảo đảm hội tụ bảng không còn giữ nguyên.</li>
    </ul>
  </div>
</div>

<div class="fit-cue" style="margin-top: 20px;">
  Trong mô phỏng Gridworld hữu hạn phía sau, nhóm giữ cố định <strong>α = 0.3</strong> để lớp dễ theo dõi độ lớn từng bước cập nhật.
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 37, L11 trang 6.

Lời dẫn:
"Trên L10 trang 37, CS188 nêu rõ các điều kiện đi kèm (caveats) để Q-Learning dạng bảng hội tụ về chính sách tối ưu:
1. Tác tử phải khám phá đủ nhiều (explore enough).
2. Tốc độ học α cuối cùng phải giảm về đủ nhỏ, nhưng không được giảm quá nhanh.
Trong MDP hữu hạn với thưởng bị chặn và γ < 1, các điều kiện chuẩn về số lần thăm và α cho phép Q-Learning dạng bảng hội tụ về Q*. Theo số lần cập nhật mỗi cặp, một điều kiện chuẩn là Σα = ∞ và Σα² < ∞. Tuy nhiên trong thời gian hữu hạn ngoài thực tế, cách khám phá sẽ quyết định học nhanh hay kẹt sớm — và khi chuyển sang xấp xỉ hàm ở Phần 2 thì bảo đảm hội tụ này cũng thay đổi."

Chuyển tiếp → slide 22: "Trước khi khép lại Phần 1, mời cả lớp áp dụng công thức vừa học để tự tính nhanh một bước cập nhật Q-Learning."

Giải thích khi được hỏi:
Điều kiện trên là lý thuyết giới hạn. Demo dùng α=0.3 cố định và chỉ chạy 500 lượt, nên không dùng kết quả đó để chứng minh định lý hội tụ.
-->

---
layout: default
title: "Bài tập nhanh: Tự tính một bước cập nhật Q"
section: "Phần 1 · Thực hành"
---

<div class="fit-task"><b>Đề bài:</b> Cho Q(s,a) = 2, r = 4, max Q(s′,a′) = 6, α = 0.5, γ = 0.9. Tính y và Q mới khi s′ chưa kết thúc và khi kết thúc.</div>

<QExercise />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 3.0 phút · Nguồn: Công thức L10 trang 34, L11 trang 5 (ví dụ số tự thiết kế khớp lib/rl-engine.ts).

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: Đang có Q(s, a) = 2. Thực hiện hành động a nhận thưởng r = 4, sang trạng thái s′ có max_{a′} Q(s′, a′) = 6. Cho tốc độ học α = 0.5, hệ số chiết khấu γ = 0.9. Tính mục tiêu y và giá trị Q(s, a) mới trong 2 trường hợp: (a) s′ chưa kết thúc; (b) s′ là trạng thái kết thúc (terminal).
- Lời giải từng bước:
  + Trường hợp (a) — s′ chưa kết thúc:
    · Bước 1: y = r + γ max_{a′} Q(s′, a′) = 4 + 0.9 × 6 = 4 + 5.4 = 9.4.
    · Bước 2: Q_mới = Q(s, a) + α (y − Q(s, a)) = 2 + 0.5 × (9.4 − 2) = 2 + 3.7 = 5.7.
      (Hoặc kết hợp giá trị cũ với mục tiêu mới: (1 − 0.5)×2 + 0.5×9.4 = 1.0 + 4.7 = 5.7.)
  + Trường hợp (b) — s′ là trạng thái kết thúc (terminal):
    · Bước 1: Không còn bước tương lai ⇒ y = r = 4.0.
    · Bước 2: Q_mới = 2 + 0.5 × (4.0 − 2) = 3.0.

Lời dẫn:
"Trước khi khép lại Phần 1, mời cả lớp thử tính nhẩm một bước cập nhật Q:
Cho Q(s, a) = 2, vừa đi nhận r = 4, ô kế tiếp có max Q = 6; α = 0.5, γ = 0.9 và s' chưa kết thúc.
(Đợi lớp trả lời → bấm '1. Hiện Mục tiêu y →' ra 9.4 → bấm tiếp '2. Hiện Q mới →' ra 5.7)
Hai lỗi hay gặp nhất là quên nhân γ = 0.9 vào max Q, hoặc gán thẳng Q = 9.4 mà quên chỉ sửa một phần sai số theo α = 0.5.
(Bấm 'Đổi: s′ kết thúc') Khi s' là trạng thái terminal thì không cộng phần tương lai, mục tiêu y chỉ còn 4.0 và Q mới là 3.0."

Chuyển tiếp → slide 23: "Sau khi nắm vững phép cập nhật Q-Learning dạng bảng, hãy nhìn lại cây kỹ năng để thấy hai bài toán thực tế mở ra Phần 2."
-->

---
layout: default
title: "Tóm tắt Phần 1 và hai bài toán mở ra Phần 2"
section: "Chuyển tiếp"
---

<RLSkillTree stage="part1-done" />

<!--
Người trình bày: Bùi Phương Nam chuyển sang Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: Tổng hợp L10 trang 32–37, cầu nối sang L11 trang 3, 8, 16.

Lời dẫn:
"Như vậy trong Phần 1, ta đã mở khóa toàn bộ nửa trên của cây kỹ năng: từ vòng lặp trải nghiệm đến TD Learning và Q-Learning dạng bảng.
Nhưng ngay khi đem Q-Learning đi chạy thực tế (Lecture 11), hai câu hỏi lập tức nảy sinh ở nửa dưới cây kỹ năng:
1. Lúc đang học, nên chọn hành động như thế nào giữa khai thác Q cao nhất và khám phá vùng mới để ít trả giá nhất?
2. Khi bài toán có hàng triệu trạng thái như Pacman, làm sao khái quát hóa qua các trạng thái chưa từng gặp?
Xin mời Nguyễn Lê Minh Quân tiếp tục Phần 2 để giải quyết hai bài toán này."

Chuyển tiếp → slide 24: "Bước vào Phần 2 cùng Nguyễn Lê Minh Quân: giải quyết bài toán chiến lược khám phá trên Gridworld và mở rộng sang Approximate Q-Learning."
-->

---
layout: section
---

## Phần 2
# Khám phá, Gridworld và Approximate Q-Learning

Người trình bày: Nguyễn Lê Minh Quân · ~35 phút

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 0.5 phút · Nguồn: L11 trang 1–3.

Lời dẫn:
"Xin chào thầy/cô và các bạn, mình là Nguyễn Lê Minh Quân. Trong Phần 2, chúng ta sẽ giải quyết lần lượt hai bài toán vừa đặt ra bằng lý thuyết của CS188 Lecture 11 kết hợp với các mô phỏng tương tác."

Chuyển tiếp → slide 25: "Mở đầu bằng việc chạy chính Q-Learning của Phần 1 trên một bài toán cụ thể: Gridworld 5×5 Hai Đích."
-->

---
layout: default
title: "Demo Gridworld: Luật chơi bài toán Hai Đích"
section: "Phần 2 · Demo Gridworld"
---

<div class="fit-task"><b>Đề bài:</b> Lưới 5×5 từ S(3,1), mỗi bước −1, đích nhỏ (5,4) +6, kho báu (1,5) +20. Tìm số bước và tổng thưởng tới mỗi đích.</div>

<GridWorldDemo mode="rules" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: Thiết kế mở rộng từ Gridworld / Cliff-Grid CS188 L10 trang 34–35, L11 trang 6–7, 9–10 (lib/rl-engine.ts).

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: Lưới 5×5 (tọa độ (hàng, cột) đánh số 1..5), xuất phát tại S = (3, 1); tường chắn tại (3, 2), (3, 3), (4, 3) (đâm tường hoặc biên thì đứng yên và chịu −1). Mỗi bước sang ô thường nhận r = −1. Ba ô kết thúc (terminal): Đích nhỏ (5, 4) thưởng +6; Kho báu lớn (1, 5) thưởng +20; Bẫy lửa (2, 5) phạt −20. Tham số mặc định: α = 0.3, γ = 0.95. Tìm đường ngắn nhất và tổng thưởng thực nhận tới hai đích dương.
- Lời giải từng bước:
  + Tới Đích nhỏ (5, 4): (3,1) → (4,1) → (5,1) → (5,2) → (5,3) → (5,4) gồm 5 bước (4 bước thường −1, bước thứ 5 vào đích +6) ⇒ Tổng thưởng = 4×(−1) + 6 = +2.
  + Tới Kho báu (1, 5): (3,1) → (2,1) → (1,1) → (1,2) → (1,3) → (1,4) → (1,5) gồm 6 bước (5 bước thường −1, bước thứ 6 vào đích +20) ⇒ Tổng thưởng tối ưu = 5×(−1) + 20 = +15.
  (Nếu tính tổng thưởng chiết khấu với γ = 0.95 tại S cho lộ trình tối ưu 6 bước: −1 − 0.95 − 0.95² − 0.95³ − 0.95⁴ + 0.95⁵×20 ≈ 10.95.)

Lời dẫn:
(Bấm vào từng nút chú giải bên phải để làm sáng các ô trên lưới)
"Môi trường Gridworld 5×5 được thiết kế đúng cho bài toán đánh đổi Exploration vs. Exploitation:
- Robot bắt đầu tại S(3, 1), bị dãy tường chắn ngang trước mặt.
- Đi vòng xuống dưới có đồng xu +6 khá gần và an toàn (5 bước, tổng thưởng +2).
- Đi lên góc trên phải có Kho báu lớn +20 (6 bước, tổng thưởng tối ưu +15), nhưng sát ngay dưới nó là Bẫy lửa −20.
- Mỗi bước thường trừ −1 buộc Robot phải tìm đường ngắn nhất."

Chuyển tiếp → slide 26: "Trước khi huấn luyện hàng trăm lượt, một bước cập nhật 4 pha của Q-Learning trên bản đồ này diễn ra chi tiết ra sao?"
-->

---
layout: default
title: "Demo Gridworld: Q-Learning học từng bước"
section: "Phần 2 · Demo Gridworld"
---

<div class="fit-task"><b>Đề bài:</b> Cho α = 0.3, γ = 0.95, Q((1,4), Phải) = 0. Khi bước vào Kho báu (1,5) nhận r = +20 (terminal), tính y và Q mới.</div>

<GridWorldDemo mode="stepper" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: Công thức L10 trang 34, L11 trang 5; mô phỏng từng bước từ lib/rl-engine.ts.

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: α = 0.3, γ = 0.95. Tại checkpoint sát đích (nút "Tới sát Kho báu (+20)"), Robot đứng ở ô (1, 4) với 4 giá trị Q hiện tại: Lên = −1.2, Phải = 0, Xuống = −1.0, Trái = −1.1 (ε = 0). Thực hiện 1 bước Q-Learning sang ô Kho báu (1, 5) có r = +20 (trạng thái terminal). Tính mục tiêu y và Q((1, 4), Phải) mới.
- Lời giải từng bước (4 pha trên demo):
  + Pha 1 (Chọn hành động): max Q tại (1, 4) là hướng Phải → (Q cũ = 0).
  + Pha 2 (Đi & nhận thưởng): Sang ô (1, 5), nhận r = +20, trạng thái terminal = true.
  + Pha 3 (Tính mục tiêu y): Vì (1, 5) là terminal nên không cộng γ max Q(s′, a′) ⇒ y = r = +20.
  + Pha 4 (Cập nhật Q): Q_mới((1, 4), Phải) = 0 + 0.3 × (20 − 0) = +6.0.
  (Đối chiếu bước đầu tiên từ S(3, 1) khi toàn bảng Q = 0: đi vào ô thường nhận r = −1, max Q(s′, a′) = 0 ⇒ y = −1 + 0.95×0 = −1 ⇒ Q_mới = 0 + 0.3×(−1 − 0) = −0.3.)

Lời dẫn:
"Đây chính là công thức Q-Learning của Phần 1, chạy trên bản đồ thật. Hãy phóng to từng bước học với α = 0.3, γ = 0.95 (pha ① dùng ε-greedy — giải thích ở slide 27–28):
1. Bấm 'Pha tiếp (1/4) →' 4 lần từ đầu để xem 4 nhịp: Chọn hướng → Đi & nhận r = −1 → Tính y = −1 → Cập nhật Q từ 0 xuống −0.3.
2. Bấm 'Tới sát Kho báu (+20)' để đặt Robot tại (1, 4) với Q(Phải) = 0, rồi bấm 'Pha tiếp' 4 lần: khi bước vào Kho báu terminal (1, 5), mục tiêu y = +20 kéo Q((1, 4), Phải) vọt từ 0 lên +6.0! Bật 'Bảng Q 4 hướng' để thấy ô sát đích sáng xanh lên."

Chuyển tiếp → slide 27: "Ở pha ① 'chọn a', có lúc Robot đi theo Q cao nhất, có lúc lại đi ngẫu nhiên — vì sao phải như vậy? Đó là thế lưỡng nan Exploration vs. Exploitation."
-->

---
layout: default
title: "Đánh đổi: Exploration vs. Exploitation"
section: "Phần 2 · Chiến lược học"
---

<div class="fit-center-stage" style="gap: 20px;">
  <svg viewBox="0 0 1040 164" style="width: 100%; height: 164px;">
    <defs>
      <marker id="ee-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
      </marker>
    </defs>
    <rect x="20" y="46" width="248" height="72" rx="4" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="144" y="78" text-anchor="middle" fill="#004B8D" style="font-size: 22px; font-weight: 700;">Tác tử tại ô s</text>
    <text x="144" y="104" text-anchor="middle" fill="#52525B" style="font-size: 18px;">Chọn hành động tiếp theo</text>
    <path d="M 274 68 L 424 40" stroke="#004B8D" stroke-width="2.5" marker-end="url(#ee-arr)" />
    <path d="M 274 96 L 424 124" stroke="#52525B" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#ee-arr)" />
    <rect x="434" y="8" width="582" height="62" rx="3" fill="#FFFFFF" stroke="#004B8D" stroke-width="1.8" />
    <text x="454" y="45" fill="#004B8D" style="font-size: 21px; font-weight: 700;">Khai thác (Exploitation):</text>
    <text x="728" y="45" fill="#18181B" style="font-size: 20px;">Chọn lối quen có Q cao nhất</text>
    <rect x="434" y="94" width="582" height="62" rx="3" fill="#F8F9FA" stroke="#71717A" stroke-width="1.5" />
    <text x="454" y="131" fill="#18181B" style="font-size: 21px; font-weight: 700;">Khám phá (Exploration):</text>
    <text x="728" y="131" fill="#52525B" style="font-size: 20px;">Thử hướng mới chưa rõ tốt xấu</text>
  </svg>

  <div class="fit-two-col">
    <div>
      <div class="fit-col-heading">Nếu chỉ khai thác</div>
      <p style="font-size: 24px !important;">
        Giống việc chỉ ăn một quán quen: dễ kẹt mãi ở phần thưởng nhỏ đầu tiên tìm thấy.
      </p>
    </div>
    <div class="fit-col-ruled">
      <div class="fit-col-heading">Nếu khám phá quá nhiều</div>
      <p style="font-size: 24px !important;">
        Mất nhiều phần thưởng vì cứ thử mãi những lựa chọn tệ dù đã biết rõ chúng xấu.
      </p>
    </div>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: L10 trang 32, L11 trang 8.

Lời dẫn:
"Ở demo vừa rồi, pha ① chọn hành động lúc ghi 'Khai thác (Q cao nhất)', lúc ghi 'Khám phá (ngẫu nhiên)'. Đó chính là bài toán đầu tiên của Phần 2: đánh đổi giữa Exploration (khám phá) và Exploitation (khai thác).
Exploitation là tận dụng kinh nghiệm đang có để chọn hành động có Q cao nhất (giống việc luôn ghé quán ăn quen 'The Usual Place'); còn Exploration là thử một hướng mới chưa rõ tốt xấu ('Grand Opening!').
Nếu chỉ khai thác, tác tử dễ kẹt ở phần thưởng nhỏ đầu tiên tìm thấy; ngược lại nếu khám phá quá nhiều thì tốn chi phí sai lầm. Cơ chế đơn giản nhất để pha trộn hai vế là ε-greedy."

Chuyển tiếp → slide 28: "Làm sao hiện thực hóa sự pha trộn giữa Exploration và Exploitation ở mỗi bước thời gian chỉ bằng một tham số ε?"
-->

---
layout: default
title: "Quy tắc ε-Greedy"
section: "Phần 2 · Chiến lược học"
---

<div class="fit-center-stage">
  <svg viewBox="0 0 1040 265" style="width: 100%; height: 265px;">
    <defs>
      <marker id="eg-arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
        <path d="M1,1 L9,5 L1,9 Z" fill="#52525B" />
      </marker>
    </defs>
    <rect x="300" y="10" width="440" height="66" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="520" y="52" text-anchor="middle" fill="#004B8D" style="font-size: 26px; font-weight: 700;">Ở mỗi bước tại s: tung đồng xu</text>
    <path d="M 420 76 L 250 148" stroke="#52525B" stroke-width="2.5" marker-end="url(#eg-arr)" />
    <path d="M 620 76 L 790 148" stroke="#52525B" stroke-width="2.5" marker-end="url(#eg-arr)" />
    <rect x="40" y="154" width="420" height="94" rx="3" fill="#FFFFFF" stroke="#A1A1AA" stroke-width="1.5" />
    <text x="250" y="192" text-anchor="middle" fill="#18181B" style="font-size: 25px; font-weight: 700;">Xác suất ε (Exploration)</text>
    <text x="250" y="228" text-anchor="middle" fill="#52525B" style="font-size: 22px;">Chọn hành động ngẫu nhiên đều</text>
    <rect x="580" y="154" width="420" height="94" rx="3" fill="#F8F9FA" stroke="#004B8D" stroke-width="2" />
    <text x="790" y="192" text-anchor="middle" fill="#004B8D" style="font-size: 25px; font-weight: 700;">Xác suất 1 − ε (Exploitation)</text>
    <text x="790" y="228" text-anchor="middle" fill="#18181B" style="font-size: 22px;">Đi theo chính sách hiện tại argmax Q</text>
  </svg>

  <div class="fit-cue">
    Ví dụ <strong>ε = 0.2</strong>: Mỗi bước có xác suất 20% chọn ngẫu nhiên, 80% chọn hành động có <strong>Q(s, a)</strong> cao nhất. Hãy kiểm nghiệm trên Gridworld.
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: L11 trang 9.

Lời dẫn:
"Ở mỗi bước thời gian, ε-greedy hoạt động như tung một đồng xu thiên lệch: với xác suất nhỏ ε thì hành động ngẫu nhiên, với xác suất lớn 1 − ε thì hành động theo chính sách tốt nhất hiện tại argmax_a Q(s, a).
Ta quay lại Gridworld vừa xem để so sánh tác động của các mức ε."

Chuyển tiếp → slide 29: "Quay lại Gridworld: lặp lại phép cập nhật suốt 500 lượt với ε = 0, 0.2 và 0.8 thì chính sách và đường thưởng khác nhau thế nào?"

Giải thích khi được hỏi:
Với 4 hành động và chỉ một hành động có Q cao nhất, ε=0.2 cho xác suất chọn hành động đó là 0.8+0.2/4=0.85. Nhánh ngẫu nhiên vẫn có thể chọn trúng hướng tốt nhất. Nếu nhiều hướng cùng Q cao nhất, Gridworld chọn ngẫu nhiên giữa chúng (tie-breaking). ε=0 vì vậy vẫn có thể có lựa chọn ngẫu nhiên khi Q bằng nhau.
-->

---
layout: default
title: "Demo Gridworld: Huấn luyện và đánh giá các mức ε"
section: "Phần 2 · Demo Gridworld"
---

<div class="fit-task"><b>Đề bài:</b> Học 500 lượt (α = 0.3, γ = 0.95, seed = 42) với ε = 0, 0.2, 0.8. So sánh thưởng khi học và khi chạy thử (ε = 0).</div>

<GridWorldDemo mode="trainer" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: L11 trang 6, 9; mô phỏng deterministic từ lib/rl-engine.ts (seed = 42, 500 lượt).

Đề bài đầy đủ & lời giải tính tay / kết quả đối chiếu từ engine:
- Dữ kiện: Huấn luyện 500 lượt trên Gridworld 5×5 (α = 0.3, γ = 0.95, seed = 42), sau đó đóng băng bảng Q và đánh giá bằng cách luôn chọn Q cao nhất (ε = 0, không cập nhật Q) với lần lượt ε = 0, ε = 0.2 và ε = 0.8.
- Lời giải & phân tích kết quả:
  + Với ε = 0 (chỉ khai thác): Khi các ô đã đi bị trừ −0.3, Robot dạt xuống nhánh dưới, tình cờ chạm Đích nhỏ +6 trước rồi khóa chặt vào đường 5 bước đó ⇒ Đánh giá: 5 bước, tổng thưởng 4×(−1) + 6 = +2 (bỏ lỡ Kho báu +20).
  + Với ε = 0.2 (cân bằng): 20% bước khám phá giúp Robot vượt lên nhánh trên tìm ra Kho báu +20 ⇒ Đánh giá: 6 bước tối ưu, tổng thưởng 5×(−1) + 20 = +15; đường thưởng lúc học ổn định dương (TB 50 lượt cuối = +12.14).
  + Với ε = 0.8 (thử quá nhiều): Nhờ tính chất off-policy, khi đóng băng Q chạy thử (ε = 0) Robot vẫn đi đúng 6 bước tối ưu (+15)! Nhưng trong lúc học, 80% bước đi ngẫu nhiên làm Robot liên tục sẩy chân xuống Bẫy lửa −20 sát Kho báu (TB 50 lượt cuối = −13.66).

Lời dẫn:
"Bây giờ ta huấn luyện đủ 500 lượt (seed = 42) và tách biệt rõ pha học với pha đánh giá đóng băng Q:
1. Chọn ε = 0 → 'Huấn luyện 500 lượt' → 'Chạy thử chính sách': không khám phá nên Robot kẹt mãi ở đồng xu +6 (5 bước, tổng thưởng +2).
2. Chọn ε = 0.2 → 'Huấn luyện 500 lượt' → bật 'Bảng Q 4 hướng' → 'Chạy thử chính sách': Robot tìm ra đường tối ưu 6 bước tới Kho báu (+15).
3. Chọn ε = 0.8 → 'Huấn luyện 500 lượt': dù chính sách Q học được vẫn tối ưu (+15 khi đánh giá nhờ off-policy), đồ thị thưởng 60 lượt gần nhất lúc học cứ rơi âm liên tục — vì sao?"

Chuyển tiếp → slide 30: "Tại sao ε-Greedy với ε cố định lại tiếp tục rơi bẫy ngay cả sau khi đã học xong bản đồ, và ta có hai hướng nào để khắc phục?"
-->

---
layout: default
title: "Hạn chế của ε-Greedy cố định và hai hướng cải tiến"
section: "Phần 2 · Hàm khám phá"
---

<div class="fit-center-stage" style="gap: 20px;">
  <div style="padding: 14px 20px; border-left: 3px solid #9E2A2B; background: #F9ECEC; font-size: 23px;">
    <strong>Vấn đề từ Demo (ε cố định):</strong> Dù đã biết đường tốt, robot vẫn chọn ngẫu nhiên với xác suất ε ở mỗi bước và có thể rơi bẫy −20.
  </div>

  <div class="fit-two-col">
    <div>
      <div class="fit-col-heading">Hướng 1: Giảm dần ε theo thời gian</div>
      <ul>
        <li>Đầu quá trình đặt <strong>ε lớn</strong> để dò rộng không gian.</li>
        <li>Về sau giảm dần <strong>ε → 0</strong> để khai thác chính sách tốt.</li>
        <li>Vẫn thử ngẫu nhiên không phân biệt ở giai đoạn đầu.</li>
      </ul>
    </div>
    <div class="fit-col-ruled">
      <div class="fit-col-heading">Hướng 2: Exploration Functions</div>
      <ul>
        <li>Ưu tiên hành động <strong>còn ít dữ liệu</strong>.</li>
        <li>Giảm ưu tiên cho hướng đã thử nhiều và có Q thấp.</li>
        <li>Bonus giảm khi số lần thử tăng.</li>
      </ul>
    </div>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: L11 trang 9, 12.

Lời dẫn:
"CS188 gọi hạn chế của hành động ngẫu nhiên ε cố định là 'keep thrashing around once learning is done': dù đã học xong chính sách tối ưu, tác tử vẫn cứ tung đồng xu nhảy vào bẫy.
Có hai giải pháp trên L11 trang 9 và 12:
- Giải pháp 1: giảm dần ε theo thời gian (lower ε over time).
- Giải pháp 2 có định hướng hơn: dùng Exploration Functions (hàm khám phá) — cộng bonus cho hành động ít được thử. Khi số lần thử tăng, bonus giảm và Q có ảnh hưởng lớn hơn đến lựa chọn."

Chuyển tiếp → slide 31: "Hàm khám phá f(u, n) tính mức độ lạc quan bằng công thức nào và làm sao lan truyền 'điểm thưởng tò mò' về các ô đi trước?"
-->

---
layout: default
title: "Hàm khám phá và Modified Q-Update"
section: "Phần 2 · Hàm khám phá"
---

<div class="fit-formula-row" style="padding: 6px 0 12px 0; margin-bottom: 16px;">

$$f(u, n) = u + {\color{#004B8D} \frac{k}{n}} \qquad (n > 0)$$

</div>

<div class="fit-two-col" style="margin-bottom: 14px;">
  <div>
    <div class="fit-col-heading" style="margin-bottom: 10px !important;">Ý nghĩa các đại lượng</div>
    <div class="fit-sym-list" style="gap: 8px; margin-top: 0;">
      <div class="fit-sym-item" style="font-size: 21px;"><span class="fit-sym-key" style="min-width: 90px; font-size: 22px;">u</span><span>Giá trị Q ước lượng hiện tại</span></div>
      <div class="fit-sym-item" style="font-size: 21px;"><span class="fit-sym-key" style="min-width: 90px; font-size: 22px;">n = N(s,a)</span><span>Số lần cặp (s, a) đã được thử</span></div>
      <div class="fit-sym-item" style="font-size: 21px;"><span class="fit-sym-key" style="min-width: 90px; font-size: 22px;">k / n</span><span>Thưởng khám phá (k &gt; 0; n nhỏ → cộng lớn)</span></div>
    </div>
  </div>
  <div class="fit-col-ruled fit-katex-xs">
    <div class="fit-col-heading" style="margin-bottom: 10px !important;">Modified Q-Update</div>
    <div style="font-size: 20px; color: #52525B; margin-bottom: 8px;">Thay max Q bằng max f, rồi cập nhật Q với α:</div>
  <div style="padding: 6px 12px; background: #F0F4F8; border-left: 3px solid #004B8D;">

$$Q(s, a) \leftarrow_\alpha r + \gamma \max_{a'} {\color{#004B8D} f}\big(Q(s', a'),\, N(s', a')\big)$$

  </div>
  </div>
</div>

<div class="fit-cue">
  <strong>Điểm mấu chốt:</strong> Đặt hàm <strong>f</strong> ngay trong mục tiêu cập nhật tại <strong>s′</strong> giúp phần thưởng khám phá <strong>lan truyền ngược</strong> về các trạng thái dẫn tới vùng chưa biết!
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.0 phút · Nguồn: L11 trang 12.

Lời dẫn:
"Hàm khám phá chấm mỗi hành động bằng Q cộng bonus: f(u, n) = u + k/n, với u là Q hiện tại và n là số lần cặp (s,a) đã được thử. n nhỏ thì bonus lớn. Đây là optimistic utility: cộng thêm điểm để khuyến khích thử hướng còn ít dữ liệu, không phải thưởng môi trường trả thêm.
Điểm tinh tế nhất trên L11 trang 12 là Modified Q-Update (ký hiệu ←_α nghĩa là Q_mới = Q_cũ + α(y − Q_cũ)): ta thay max_{a'} Q(s', a') ở trạng thái kế tiếp bằng max_{a'} f(Q(s', a'), N(s', a')).
Nhờ vậy, điểm thưởng 'bonus' k/n không chỉ có tác dụng ở một ô cục bộ, mà còn lan truyền ngược về các trạng thái phía trước để dẫn đường cho tác tử đi tới vùng chưa từng khám phá."

Chuyển tiếp → slide 32: "Khi một nhánh kém hơn được cộng thưởng k/n lớn lúc đầu, quá trình thử nghiệm sẽ tự động giảm k/n và trả lại ngôi thắng cho nhánh tốt như thế nào?"

Giải thích khi được hỏi:
Nếu n=0, không chia k/n. Engine gán điểm 25 cho cặp chưa thử, dùng k=20 và giới hạn điểm trong mục tiêu ở 25. Khi s′ kết thúc vẫn lấy y=r. Bonus nằm trong target nên trong lúc học Q còn chịu ảnh hưởng của bonus, khác với Q-Learning chỉ dùng thưởng môi trường. Đây là ví dụ exploration function, không phải công thức UCB chuẩn hay bảo đảm regret tối ưu.
-->

---
layout: default
title: "Demo: Cách hàm khám phá tự cân bằng"
section: "Phần 2 · Hàm khám phá"
---

<div class="fit-task"><b>Đề bài:</b> Với f(u,n) = u + k/n, k = 10, A(u=4, n=10), B(u=2, n=1): tính f ban đầu và số lần thử B để A vượt lại B.</div>

<ExplorationFuncDemo />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 12–13.

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện: Hàm khám phá f(u, n) = u + k/n với k = 10. Đường A đang có Q ước lượng u_A = 4.0, số lần thử n_A = 10; Đường B có Q ước lượng u_B = 2.0, mới thử n_B = 1 lần (giả sử u_A, u_B giữ ổn định để cô lập hiệu ứng giảm k/n). Tính f_A, f_B ban đầu và xác định cần thử thêm Đường B mấy lần để Đường A thắng trở lại.
- Lời giải từng bước:
  + Ban đầu: f_A = 4.0 + 10/10 = 5.00; f_B = 2.0 + 10/1 = 12.00 > 5.00 ⇒ Chọn B.
  + Thử B lần 1 (n_B → 2): f_B = 2.0 + 10/2 = 7.00 > 5.00 ⇒ Vẫn chọn B.
  + Thử B lần 2 (n_B → 3): f_B = 2.0 + 10/3 ≈ 5.33 > 5.00 ⇒ Vẫn chọn B.
  + Thử B lần 3 (n_B → 4): f_B = 2.0 + 10/4 = 4.50 < 5.00 ⇒ Đường A (5.00) chính thức vượt lại B!
  Kết luận: Sau 3 lần thử thêm Đường B (khi n_B = 4), phần thưởng khám phá co lại đủ nhỏ và tác tử tự quay về Đường A.

Lời dẫn:
"(Bấm 'Thử đường đang thắng' từng lần trên demo)
Ban đầu Đường B có ước lượng Q hiện tại u = 2 thấp hơn Đường A (u = 4), nhưng mới thử n = 1 lần nên điểm thưởng k/n = +10 rất dài, kéo f_B = 12 vượt lên trên f_A = 5.
Mỗi lần thử thêm Đường B, n tăng lên 2, 3 rồi 4 làm phần k/n co ngắn lại (10 → 5 → 3.33 → 2.5). Tới n_B = 4, f_B = 4.50 thấp hơn f_A = 5.00: Đường A được chọn ở thời điểm này. Nếu tiếp tục bấm, số lần thử của A cũng tăng nên lựa chọn còn có thể thay đổi."

Chuyển tiếp → slide 33: "Cả khám phá ngẫu nhiên và hàm khám phá cuối cùng đều tìm ra chính sách tối ưu — vậy ta dùng thước đo nào để định lượng tổng chi phí sai lầm trong lúc học?"
-->

---
layout: default
title: "Regret: Tổng thưởng bỏ lỡ khi học"
section: "Phần 2 · Regret"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: center;">
  <div>
    <svg viewBox="0 0 490 265" style="width: 100%; height: 265px;">
      <text x="16" y="34" fill="#18181B" style="font-size: 21px; font-weight: 700;">Nếu luôn đi tối ưu (5 + 5 + 5 = 15):</text>
      <rect x="16" y="48" width="440" height="44" rx="2" fill="#F8F9FA" stroke="#18181B" stroke-width="1.5" />
      <text x="236" y="77" text-anchor="middle" fill="#18181B" style="font-size: 22px; font-weight: 700;">Tổng thưởng tối ưu = 15</text>
      <text x="16" y="136" fill="#004B8D" style="font-size: 21px; font-weight: 700;">Thực đạt lúc học (2 + 5 + 2 = 9):</text>
      <rect x="16" y="150" width="264" height="44" rx="2" fill="#F0F4F8" stroke="#004B8D" stroke-width="1.5" />
      <text x="148" y="179" text-anchor="middle" fill="#004B8D" style="font-size: 22px; font-weight: 700;">Đạt được = 9</text>
      <rect x="284" y="150" width="172" height="44" rx="2" fill="#FFFFFF" stroke="#9E2A2B" stroke-width="1.5" stroke-dasharray="6 4" />
      <text x="370" y="179" text-anchor="middle" fill="#9E2A2B" style="font-size: 22px; font-weight: 700;">Regret = 6</text>
      <text x="16" y="238" fill="#52525B" style="font-size: 19px; font-weight: 500;">Regret = Thưởng tối ưu − Thưởng lúc học</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Phần thưởng bỏ lỡ khi học</div>
    <ul>
      <li>Hai cách học có thể cho cùng policy cuối cùng, nhưng tổng thưởng bỏ lỡ khi học khác nhau.</li>
      <li>Regret đo <strong>tổng thưởng bỏ lỡ</strong> so với mốc tối ưu trong quá trình học.</li>
    </ul>
  </div>
</div>

<div class="fit-bridge-q">
  Hãy đặt cả 4 chiến lược lên cùng bàn cân (seed = 42, 500 lượt) để đối chiếu Regret bằng số liệu thực nghiệm.
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 14.

Lời dẫn:
"Trước khi đối chiếu 4 chiến lược, ta định nghĩa thước đo Regret (L11 trang 14).
Ngay cả khi cuối cùng bạn học ra chính sách tối ưu π*, bạn vẫn mắc nhiều sai lầm trên đường học. Regret đo tổng chi phí sai lầm đó: hiệu giữa tổng phần thưởng (kỳ vọng) tối ưu và tổng phần thưởng (kỳ vọng) thực tế thu được trong quá trình học.
Ý của ví dụ CS188 là: dù cuối cùng tìm được cùng policy tốt, hai cách khám phá vẫn có thể trả chi phí học khác nhau. Thí nghiệm sau đo chênh lệch này trên một bản đồ và một seed cụ thể."

Chuyển tiếp → slide 34: "Đặt cả 4 chiến lược lên cùng thí nghiệm 500 lượt trên Gridworld 5×5, sự chênh lệch về Regret và đường cong học cụ thể ra sao?"
-->

---
layout: default
title: "Thí nghiệm tổng hợp: So sánh 4 chiến lược khám phá"
section: "Phần 2 · Thí nghiệm"
---

<div class="fit-task"><b>Đề bài:</b> Sau 500 lượt (α = 0.3, γ = 0.95, k = 20, seed = 42), chiến lược nào đạt tổng thưởng +15 khi đánh giá và có Regret nhỏ nhất?</div>

<ExplorationLab />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.0 phút · Nguồn: Tổng hợp L11 trang 9, 12, 14; số liệu từ lib/rl-engine.ts (seed = 42, 500 lượt).

Đề bài đầy đủ & lời giải tính tay / đối chiếu số liệu từ engine:
- Dữ kiện: Chạy 4 chiến lược (ε = 0, ε = 0.2, ε = 0.8, và f(u, n) = u + k/n với k = 20, ngưỡng trần chưa thăm = 25) trên Gridworld 5×5 trong 500 lượt (α = 0.3, γ = 0.95, seed = 42). Mức thưởng tối ưu mỗi lượt là R* = +15 (6 bước tới Kho báu +20), nên Regret tích lũy thực nghiệm sau 500 lượt là Σ_{i=1..500} (15 − R_i).
- Kết quả & giải thích:
  1. ε = 0 (Chỉ khai thác): Đánh giá = +2 (kẹt Đích nhỏ +6, 5 bước); TB 50 lượt cuối = 2.00; Regret = 6,635 (mỗi lượt sau khi kẹt mất 15 − 2 = 13 điểm Regret).
  2. ε = 0.2 (Cân bằng): Đánh giá = +15 (tới Đích +20, 6 bước); TB 50 lượt cuối = 12.14; Regret = 3,520.
  3. ε = 0.8 (Thử quá nhiều): Đánh giá = +15 (vẫn học được π* nhờ off-policy); nhưng TB 50 lượt cuối = −13.66 do liên tục rơi bẫy −20; Regret vọt lên 14,806.
  4. f(u, n) = u + k/n: Đánh giá = +15; TB 50 lượt cuối = 14.90 (tiệm cận mức tối ưu 15); Regret nhỏ nhất = 1,946 (thấp hơn ε = 0.8 gần 7.6 lần).

Lời dẫn:
"Đây là bảng đối chiếu cùng bản đồ và seed = 42 sau 500 lượt (bấm 'Xem chiến lược tiếp →' hoặc chọn từng dòng):
- ε = 0: Chỉ khai thác nên kẹt ở đồng xu +6 (đánh giá chỉ +2, Regret 6,635).
- ε = 0.2: Tìm ra Kho báu +20 (đánh giá +15), trung bình 50 lượt cuối 12.14, Regret 3,520.
- ε = 0.8: Đánh giá cuối vẫn đạt +15 nhờ off-policy, nhưng lúc học cứ rơi bẫy −20 làm trung bình tụt xuống −13.66 và Regret lên tới 14,806.
- f(u, n) = u + k/n: Vừa tìm ra +20 nhanh, giảm khám phá thừa để đạt trung bình 14.90, vừa có Regret thấp nhất chỉ 1,946."

Chuyển tiếp → slide 35: "Nhánh trái về Khám phá & Regret đã hoàn tất — nhìn lên cây kỹ năng, thách thức nào đang chờ khi rời lưới 25 ô để sang không gian lớn?"

Giải thích khi được hỏi:
Ba cột cần phân biệt: đánh giá cuối dùng Q cố định và ε=0; TB 50 lượt cuối đo thưởng trong lúc vẫn học và khám phá; Regret cộng 15−R_i trên toàn bộ 500 lượt. Cùng seed giúp tái lập nhưng một seed không chứng minh f luôn tốt nhất. Muốn kết luận tổng quát cần nhiều seed và báo cáo độ biến thiên.
-->

---
layout: default
title: "Cây kỹ năng (Chặng 2): Sang không gian lớn"
section: "Phần 2 · Chuyển tiếp"
---

<RLSkillTree stage="explore-done" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: Cầu nối L11 trang 14–16.

Lời dẫn:
"Vậy là ta đã giải quyết trọn vẹn bài toán thứ nhất ở nhánh trái: biết cách khám phá có định hướng và giảm thiểu Regret.
Bây giờ ta bước sang nhánh phải trên cây kỹ năng: bản đồ Gridworld chỉ có 25 ô nên lưu bảng Q rất dễ. Điều gì xảy ra khi bước vào trò chơi thực tế có hàng triệu hay hàng tỷ trạng thái?"

Chuyển tiếp → slide 36: "Trên một trò chơi như Pacman, vì sao việc lưu bảng Q riêng rẽ cho từng cấu hình bàn cờ lại hoàn toàn sụp đổ?"
-->

---
layout: default
title: "Giới hạn của bảng Q trên bài toán thực tế"
section: "Phần 2 · Approximate Q-Learning"
---

<div class="fit-center-stage" style="gap: 18px;">
  <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px;">
    <div style="text-align: center;">
      <div style="font-size: 20px; font-weight: 700; color: #9E2A2B; margin-bottom: 8px;">1. Bàn đã học (bị thua)</div>
      <svg viewBox="0 0 180 156" style="width: 220px; height: 156px; border: 1.5px solid #9E2A2B; background: #FFFFFF; margin: 0 auto;">
        <rect x="65" y="14" width="50" height="22" fill="#3F3F46" />
        <path d="M44,104 L60,94 A18,18 0 1,0 60,114 Z" fill="#D97706" stroke="#78350F" stroke-width="1.4" />
        <path d="M118,62 L118,46 A14,14 0 0,1 146,46 L146,62 L140,58 L135,62 L132,58 L129,62 L124,58 Z" fill="#9E2A2B" />
        <circle cx="127" cy="46" r="2.6" fill="#FFFFFF" /><circle cx="137" cy="46" r="2.6" fill="#FFFFFF" />
        <circle cx="94" cy="104" r="6" fill="#004B8D" /><circle cx="134" cy="104" r="6" fill="#004B8D" />
      </svg>
    </div>
    <div style="text-align: center;">
      <div style="font-size: 20px; font-weight: 700; color: #52525B; margin-bottom: 8px;">2. Dời 1 chấm mồi → ?</div>
      <svg viewBox="0 0 180 156" style="width: 220px; height: 156px; border: 1.5px solid #A1A1AA; background: #FFFFFF; margin: 0 auto;">
        <rect x="65" y="14" width="50" height="22" fill="#3F3F46" />
        <path d="M44,104 L60,94 A18,18 0 1,0 60,114 Z" fill="#D97706" stroke="#78350F" stroke-width="1.4" />
        <path d="M118,62 L118,46 A14,14 0 0,1 146,46 L146,62 L140,58 L135,62 L132,58 L129,62 L124,58 Z" fill="#9E2A2B" />
        <circle cx="127" cy="46" r="2.6" fill="#FFFFFF" /><circle cx="137" cy="46" r="2.6" fill="#FFFFFF" />
        <circle cx="94" cy="104" r="6" fill="#004B8D" /><circle cx="44" cy="48" r="6" fill="#004B8D" />
      </svg>
    </div>
    <div style="text-align: center;">
      <div style="font-size: 20px; font-weight: 700; color: #52525B; margin-bottom: 8px;">3. Đổi góc ma &amp; tường → ?</div>
      <svg viewBox="0 0 180 156" style="width: 220px; height: 156px; border: 1.5px solid #A1A1AA; background: #FFFFFF; margin: 0 auto;">
        <rect x="24" y="116" width="50" height="20" fill="#3F3F46" />
        <path d="M88,104 L104,94 A18,18 0 1,0 104,114 Z" fill="#D97706" stroke="#78350F" stroke-width="1.4" />
        <path d="M118,62 L118,46 A14,14 0 0,1 146,46 L146,62 L140,58 L135,62 L132,58 L129,62 L124,58 Z" fill="#9E2A2B" />
        <circle cx="127" cy="46" r="2.6" fill="#FFFFFF" /><circle cx="137" cy="46" r="2.6" fill="#FFFFFF" />
        <circle cx="44" cy="48" r="6" fill="#004B8D" /><circle cx="134" cy="104" r="6" fill="#004B8D" />
      </svg>
    </div>
  </div>

  <ul>
    <li>Q-Learning dạng bảng (tabular) giữ bảng cho mọi q-value: chỉ cần khác 1 chấm mồi là thành trạng thái mới hoàn toàn.</li>
    <li>Quá nhiều trạng thái để ghé thăm hết khi huấn luyện, và quá lớn để lưu vừa bảng Q trong bộ nhớ.</li>
  </ul>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 15–17.

Lời dẫn:
"Trên Pacman (L11 trang 16–17), giả sử tác tử vừa học qua kinh nghiệm rằng trạng thái số 1 rất nguy hiểm. Nhưng với Q-Learning dạng bảng, chỉ cần mất đi đúng 1 chấm mồi ở góc xa (bàn 2) hay chuyển tình huống tương tự sang góc khác (bàn 3), bảng Q chưa có kinh nghiệm riêng cho trạng thái mới đó.
Trong bài toán thực tế, có quá nhiều trạng thái để ghé thăm hết lúc học hoặc chứa vừa bảng Q trong bộ nhớ. Thay vì học thuộc lòng từng trạng thái, ta cần khái quát hóa (generalize) từ một số ít trạng thái huấn luyện sang các tình huống mới tương tự."

Chuyển tiếp → slide 37: "Muốn khái quát hóa kinh nghiệm giữa các bàn cờ tương tự nhau, ta phải mô tả trạng thái bằng đại lượng gì thay cho mã định danh rời rạc?"
-->

---
layout: default
title: "Biểu diễn trạng thái bằng đặc trưng (Features)"
section: "Phần 2 · Approximate Q-Learning"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: start;">
  <div>
    <div class="fit-col-heading">Biểu diễn bằng vector đặc trưng</div>
    <p style="font-size: 23px !important; margin-bottom: 14px;">
      Dùng các đặc trưng <strong>f<sub>i</sub></strong> để mô tả trạng thái <em>s</em> hoặc cặp <em>(s, a)</em> bằng vài con số:
    </p>
    <ul>
      <li>Khoảng cách tới con ma gần nhất</li>
      <li>Khoảng cách tới chấm mồi gần nhất (hoặc 1 / dist²)</li>
      <li>Số lượng ma; đang ở trong đường hầm / ngõ cụt? (0/1)</li>
    </ul>
  </div>

  <div class="fit-col-ruled">
    <div class="fit-col-heading">Đặc trưng cho cặp (s, a)</div>
    <div style="padding: 14px 18px; background: #F0F4F8; border-left: 3px solid #004B8D; margin-bottom: 18px;" class="fit-num">
      <div style="font-size: 21px; font-weight: 700; color: #004B8D;">Ví dụ đặc trưng trong demo Mini-Pacman:</div>
      <div style="font-size: 21px; margin-top: 6px;">f₁(s, a) = 1 / (1 + khoảng cách tới mồi)</div>
      <div style="font-size: 21px; margin-top: 4px;">f₂(s, a) = 1 / (1 + khoảng cách tới ma)</div>
    </div>
    <div class="fit-cue" style="margin-top: 0;">
      <strong>Nếu mỗi cấu hình có một feature riêng?</strong> Chỉ feature của cấu hình đang gặp bằng 1, còn lại bằng 0. Kinh nghiệm vẫn lưu riêng từng cấu hình, giống bảng Q.
    </div>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 21.

Lời dẫn:
"Giải pháp (L11 trang 21) là biểu diễn dựa trên đặc trưng (Feature-Based Representations): mô tả mỗi trạng thái hoặc q-state (s, a) bằng một vector các hàm đặc trưng nhận giá trị thực — ví dụ khoảng cách tới ma gần nhất, khoảng cách tới mồi gần nhất, nghịch đảo bình phương khoảng cách tới mồi, hay cờ 0/1 cho biết Pacman có đang ở trong hầm không.
Ví dụ CS188 muốn cảnh báo việc học thuộc từng cấu hình. Cụ thể, với mỗi cặp x=(s,a), đặt một feature riêng: f_x bằng 1 nếu đang xét đúng cặp x, còn lại bằng 0. Khi đó Q(s,a) chỉ bằng trọng số riêng của cặp đó, giống hệt bảng Q. Chỉnh trọng số này không giúp dự đoán cho cặp khác. Đây là biểu diễn one-hot, khác với feature dùng chung như khoảng cách tới ma."

Chuyển tiếp → slide 38: "Khi đã trích xuất được các đặc trưng f_i(s, a), làm thế nào ghép chúng thành hàm ước lượng V(s) và Q(s, a)?"
-->

---
layout: default
title: "Hàm giá trị tuyến tính (Linear Value Functions)"
section: "Phần 2 · Approximate Q-Learning"
---

<div class="fit-formula-row" style="padding: 6px 0 12px 0; margin-bottom: 16px;">

$$Q(s, a) = w_0 f_0(s,a) + w_1 f_1(s,a) + \dots + w_n f_n(s,a) = \sum_i {\color{#004B8D} w_i} f_i(s,a)$$

</div>

<div class="fit-sym-grid" style="gap: 12px 40px;">
  <div class="fit-sym-item"><span class="fit-sym-key">f₀(s, a) = 1</span><span>Bias: f₀ luôn bằng 1 (tùy chọn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">f₁(s, a)</span><span>Độ gần mồi (càng sát mồi → f₁ càng lớn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">f₂(s, a)</span><span>Độ gần ma (càng sát ma → f₂ càng lớn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">wᵢ</span><span>Trọng số học được, dùng chung cho mọi trạng thái</span></div>
</div>

<div class="fit-two-col" style="margin-top: 18px; padding-top: 12px; border-top: 1px solid #E4E4E7;">
  <div style="font-size: 21px; line-height: 1.45;">
    <strong style="color: #004B8D;">Ưu điểm:</strong> Các trạng thái dùng chung trọng số <strong>w</strong>, giúp chia sẻ kinh nghiệm.
  </div>
  <div class="fit-col-ruled" style="font-size: 21px; line-height: 1.45;">
    <strong style="color: #9E2A2B;">Nhược điểm:</strong> Các trạng thái có thể chia sẻ cùng đặc trưng nhưng giá trị thật lại rất khác nhau!
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 22.

Lời dẫn:
"Với biểu diễn đặc trưng, ta viết hàm giá trị tuyến tính cho mọi trạng thái chỉ bằng vài trọng số (L11 trang 22): V(s) = Σ w_i f_i(s) hoặc Q(s, a) = Σ w_i f_i(s, a) (trong demo của nhóm dùng thêm hệ số nền w_0 f_0 với f_0 = 1).
- Ưu điểm: toàn bộ kinh nghiệm của tác tử được nén gọn trong vài con số trọng số w có thể dùng cho các trạng thái mới với cùng cách tính đặc trưng.
- Nhược điểm: hai trạng thái có giá trị thật hoàn toàn khác nhau nhưng nếu trùng vector đặc trưng thì sẽ bị hàm tuyến tính chấm cùng một điểm Q."

Chuyển tiếp → slide 39: "Không còn bảng Q riêng cho từng ô nữa — mỗi khi nhận mẫu (s, a, r, s′), ta cập nhật các trọng số w_i theo công thức nào?"

Giải thích khi được hỏi:
Tuyến tính ở đây là tuyến tính theo trọng số w. Hàm feature có thể phi tuyến theo khoảng cách. Hai cặp (s,a) có cùng toàn bộ vector feature luôn nhận cùng Q với cùng bộ w.
-->

---
layout: default
title: "Cập nhật trọng số w trong Approximate Q-Learning"
section: "Phần 2 · Approximate Q-Learning"
---

<div class="fit-formula-row" style="padding: 6px 0 14px 0; margin-bottom: 18px;">

$$\delta = \big(r + \gamma \max_{a'} Q(s', a')\big) - Q(s, a)$$

$$Q(s, a) \leftarrow Q(s, a) + {\color{#004B8D}\alpha}\,\delta \qquad\Longrightarrow\qquad w_i \leftarrow w_i + {\color{#004B8D}\alpha} \cdot \delta \cdot f_i(s, a)$$

</div>

<div class="fit-sym-list">
  <div class="fit-sym-item"><span class="fit-sym-key">δ (difference)</span><span>Sai số giữa mục tiêu mới và dự đoán Q(s, a) (nếu s′ terminal thì δ = r − Q(s, a))</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">fᵢ(s, a)</span><span>Mức thay đổi wᵢ tỷ lệ với fᵢ; nếu fᵢ = 0 thì wᵢ giữ nguyên</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Cơ sở lý thuyết</span><span>Least Squares: điều chỉnh w để giảm sai số bình phương</span></div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 23.

Lời dẫn:
"Trên L11 trang 23, Approximate Q-Learning giữ nguyên cách tính độ lệch difference (ký hiệu gọn là δ) giữa mục tiêu r + γ max_{a'} Q(s', a') và dự đoán hiện tại Q(s, a).
Nhưng thay vì cộng α·δ vào một ô trong bảng Q, ta cập nhật từng trọng số: w_i ← w_i + α · δ · f_i(s, a).
Nếu kết quả kém hơn dự đoán, δ âm. Các trọng số có f_i > 0 sẽ giảm, với mức thay đổi tỷ lệ theo f_i. Tính δ từ bộ trọng số cũ một lần, rồi dùng cùng δ để cập nhật toàn bộ w. Các tình huống khác dùng chung trọng số cũng bị thay đổi điểm Q; điều này có thể giúp khái quát nhưng cũng có thể làm dự đoán kém đi ở nơi khác."

Chuyển tiếp → slide 40: "Hãy áp dụng công thức w_i ← w_i + α · δ · f_i(s, a) để tự tính tay một bước cập nhật khi Pacman đụng phải ma."
-->

---
layout: default
title: "Ví dụ từng bước: Tình huống “Bị ma bắt”"
section: "Phần 2 · Approximate Q-Learning"
---

<div class="fit-task"><b>Đề bài:</b> Cho f = (1, 0, 2), w = (1, 2, −0.5), α = 0.1, đụng ma r = −10 (terminal). Tính sai số δ, vector w mới và Q mới.</div>

<ApproxQWalkthrough />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: L11 trang 23–24 (kịch bản Example: Q-Pacman rút gọn số tròn khớp lib/approx-q.ts).

Đề bài đầy đủ & lời giải tính tay:
- Dữ kiện (khớp lib/approx-q.ts): Xét 3 đặc trưng f = (f_0, f_1, f_2) = (1, 0, 2) (nền = 1, gần mồi = 0, sát ma = 2) với trọng số hiện tại w = (1, 2, −0.5) và tốc độ học α = 0.1. Pacman thực hiện bước đi bị ma bắt, nhận r = −10 và ván đấu kết thúc (s′ terminal). Tính Q cũ, sai số δ, vector trọng số w mới và Q mới tại cùng f.
- Lời giải từng bước:
  + Bước 0 (Dự đoán cũ): Q_cũ = w · f = 1×1 + 2×0 + (−0.5)×2 = 1 + 0 − 1 = 0.
  + Bước 1 (Tính sai số δ): Vì s′ là terminal nên mục tiêu y = r = −10 ⇒ δ = y − Q_cũ = −10 − 0 = −10.
  + Bước 2 (Cập nhật đồng thời từng w_i ← w_i + α · δ · f_i, với α · δ = 0.1 × (−10) = −1):
    · w_0 ← 1 + (−1)×1 = 0        (f_0 = 1 ⇒ giảm 1.0)
    · w_1 ← 2 + (−1)×0 = 2        (f_1 = 0 ⇒ không liên quan tới mồi nên giữ nguyên!)
    · w_2 ← −0.5 + (−1)×2 = −2.5  (f_2 = 2 ⇒ trọng số giảm 2.0)
  + Bước 3 (Kiểm tra Q mới tại f = (1, 0, 2)):
    Q_mới = 0×1 + 2×0 + (−2.5)×2 = −5.0.
  (Đối chiếu thêm ví dụ gốc L11 trang 24: Q = 4.0 f_DOT − 1.0 f_GST, đi NORTH có f_DOT = 0.5, f_GST = 1.0 ⇒ Q = +1; bị bắt r = −500, Q(s′, ·) = 0 ⇒ difference = −501; cập nhật với α ≈ 0.004 cho hàm mới Q = 3.0 f_DOT − 3.0 f_GST — trọng số ma cũng giảm mạnh gấp ba lần!)

Lời dẫn:
"Hãy tính tay từng bước kịch bản 'Bị ma bắt' (tương ứng Example: Q-Pacman trên L11 trang 24 nhưng rút gọn số tròn để cả lớp dễ nhẩm):
Ban đầu w = (1, 2, −0.5), tại tình huống sát ma f = (1, 0, 2) nên Q cũ = 0. Vừa bước đi bị ma bắt nhận r = −10 (kết thúc).
(Bấm nút chính 3 lần liên tiếp)
- Bước 1: y = −10 nên sai số δ = −10 − 0 = −10.
- Bước 2: Sửa đồng thời cả vector w: w_0 giảm từ 1 về 0; w_1 có f_1 = 0 nên đứng nguyên bằng 2; còn w_2 có f_2 = 2 nên bị phạt mạnh từ −0.5 xuống −2.5!
- Bước 3: Q tại cùng f = (1, 0, 2) giảm xuống −5.0. Các tình huống dùng chung trọng số cũng được chấm điểm lại; chưa thể kết luận Pacman luôn né được ma trên mọi bản đồ."

Chuyển tiếp → slide 41: "Đem một bộ trọng số w cố định sang bản đồ chưa từng gặp bao giờ, Pacman khái quát hóa ra sao và khi nào hai đặc trưng khoảng cách bị đánh lừa?"

Giải thích khi được hỏi:
Đây là ví dụ số riêng: f₂=2 không dùng định nghĩa 1/(1+d) ở Mini-Pacman, vốn tối đa 1. Trên chính mẫu này ΔQ=αδΣf_i²=0.1×(−10)×5=−5; không dùng nhầm quy tắc sửa một ô bảng Q để suy ra Q mới bằng −1.
-->

---
layout: default
title: "Demo Mini-Pacman: Khái quát sang bản đồ mới"
section: "Phần 2 · Demo Pacman"
---

<div class="fit-task"><b>Đề bài:</b> Với w = (0.5, 4, −5) ở Bản đồ 2, tính Q(Lên), Q(Trái); giải thích vì sao ở tab Ngõ cụt lại có Q(Lên) = Q(Xuống).</div>

<ApproxPacmanDemo />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: L11 trang 17, 21–24 (mô phỏng Mini-Pacman từ lib/approx-q.ts).

Đề bài đầy đủ & lời giải tính tay (khớp chính xác lib/approx-q.ts):
- Dữ kiện: Hàm Q(s, a) = w_0·1 + w_1·f_1 + w_2·f_2 với w = (0.5, 4.0, −5.0), trong đó f_1 = 1/(1 + d_mồi), f_2 = 1/(1 + d_ma) tính bằng khoảng cách Manhattan từ ô dự kiến bước tới.
- Lời giải từng bước:
  1. Trên "Bản đồ 2 (Mới)" — Pacman ở (3, 3), Mồi ở (1, 0), Ma ở (2, 3) (hệ tọa độ 0..4):
     + Thử đi Lên → tới (2, 3) trùng ô Ma:
       d_mồi = |2−1| + |3−0| = 4 ⇒ f_1 = 1/5 = 0.20; d_ma = 0 ⇒ f_2 = 1/1 = 1.00.
       Q(s, Lên) = 0.5×1 + 4.0×0.20 + (−5.0)×1.00 = 0.5 + 0.8 − 5.0 = −3.70.
     + Thử đi Trái → tới (3, 2):
       d_mồi = |3−1| + |2−0| = 4 ⇒ f_1 = 0.20; d_ma = |3−2| + |2−3| = 2 ⇒ f_2 = 1/3 ≈ 0.33.
       Q(s, Trái) = 0.5 + 4.0×0.20 − 5.0×(1/3) = 1.30 − 1.667 ≈ −0.37 (cao nhất trong 4 hướng, lớn hơn Phải & Xuống ≈ −0.60 ⇒ Chọn Trái!).
     + Nếu đặt w_2 = 0 (hết sợ ma): Q(s, Lên) = 0.5 + 0.8 + 0 = +1.30 (hòa mức cao nhất và đứng đầu thứ tự duyệt nên Pacman đâm thẳng vào ma).
  2. Trên tab "Hạn chế: Ngõ cụt" — Pacman ở (2, 2), Mồi ở (2, 4), Ma ở (2, 0), tường vây kín ô (1, 2) thành ngõ cụt và chắn ô (2, 3):
     + Đi Lên tới (1, 2) (ngõ cụt): d_mồi = |1−2| + |2−4| = 3 ⇒ f_1 = 0.25; d_ma = |1−2| + |2−0| = 3 ⇒ f_2 = 0.25 ⇒ Q = 0.5 + 4(0.25) − 5(0.25) = +0.25.
     + Đi Xuống tới (3, 2) (đường mở): d_mồi = |3−2| + |2−4| = 3 ⇒ f_1 = 0.25; d_ma = |3−2| + |2−0| = 3 ⇒ f_2 = 0.25 ⇒ Q = +0.25.
     ⇒ Hai hướng có cấu trúc đường đi khác nhau nhưng cùng vector đặc trưng (1, 0.25, 0.25), nên hàm Q này không phân biệt được chúng. Chưa thể suy ra giá trị tối ưu thật chỉ từ hai khoảng cách.

Lời dẫn:
"Trên mô phỏng Mini-Pacman đo hai tia khoảng cách Manhattan tới Mồi (xanh lá) và Ma (đỏ) với w = (0.5, 4.0, −5.0):
1. Ở 'Bản đồ 2 (Mới)' chưa từng gặp: bảng Q truyền thống báo '?' mù tịt, nhưng Approximate Q tính ngay hướng Lên đụng ma có Q = −3.70, còn hướng Trái đạt Q = −0.37 cao nhất nên né ma ăn mồi an toàn (bấm 'Tự đi').
2. Bấm 'Thử w₂ = 0 (hết sợ ma)': Q(Lên) tăng vọt lên +1.30 khiến Pacman lao thẳng vào ma.
3. Mở tab 'Hạn chế: Ngõ cụt': cả hướng Lên (vào hẻm cụt) và Xuống (đường thông) đều có f_1 = 0.25, f_2 = 0.25 nên Q cùng bằng +0.25! Thiếu đặc trưng nhận diện ngõ cụt thì hàm tuyến tính không phân biệt được."

Chuyển tiếp → slide 42: "Vì sao quy tắc cập nhật w_i ← w_i + α · δ · f_i(s, a) lại có dạng nhân với f_i — cơ sở toán học Least Squares đứng sau nó là gì?"

Giải thích khi được hỏi:
Demo này dùng w=(0.5,4,−5) có sẵn và không tự huấn luyện w khi bấm Tự đi. Khoảng cách Manhattan bằng |Δhàng|+|Δcột|, chưa tính đường vòng qua tường. Nếu nhiều hướng hợp lệ cùng Q cao nhất, demo lấy hướng xét trước. Khi thử w₂=0, đặt lại bản đồ trước khi bấm Tự đi. Ngõ cụt là ví dụ thiếu thông tin về tường: không khẳng định hai giá trị tối ưu trái dấu chỉ từ hai khoảng cách.
-->

---
layout: default
title: "Least Squares và Gradient Descent"
section: "Phần 2 · Lý thuyết xấp xỉ"
---

<div class="fit-two-col" style="margin-top: 20px; align-items: center;">
  <div>
    <svg viewBox="0 0 440 245" style="width: 100%; height: 245px;">
      <line x1="36" y1="210" x2="415" y2="210" stroke="#52525B" stroke-width="2" />
      <line x1="36" y1="20" x2="36" y2="210" stroke="#52525B" stroke-width="2" />
      <line x1="55" y1="186" x2="395" y2="54" stroke="#004B8D" stroke-width="3.5" />
      <circle cx="110" cy="144" r="6" fill="#18181B" />
      <line x1="110" y1="144" x2="110" y2="164" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="4 3" />
      <circle cx="215" cy="70" r="6" fill="#18181B" />
      <line x1="215" y1="70" x2="215" y2="124" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="4 3" />
      <rect x="116" y="78" width="90" height="26" rx="2" fill="#FFFFFF" />
      <text x="202" y="97" text-anchor="end" fill="#9E2A2B" style="font-size: 20px; font-weight: 700;">δ = y − Q</text>
      <circle cx="325" cy="112" r="6" fill="#18181B" />
      <line x1="325" y1="112" x2="325" y2="81" stroke="#9E2A2B" stroke-width="2.5" stroke-dasharray="4 3" />
      <text x="395" y="40" text-anchor="end" fill="#004B8D" style="font-size: 20px; font-weight: 700;">Đường dự đoán Q</text>
    </svg>
  </div>
  <div class="fit-col-ruled fit-katex-sm">
  <div style="padding: 8px 16px; background: #F8F9FA; border-left: 3px solid #004B8D; margin-bottom: 14px;">

$$L(w) = \frac{1}{2}\Big(y - \sum_k w_k f_k\Big)^2$$

$$\frac{\partial L}{\partial w_i} = -\big(y - Q(s, a)\big)\, f_i(s, a)$$

$$w_i \leftarrow w_i + {\color{#004B8D}\alpha}\,\big(y - Q(s, a)\big)\, f_i(s, a)$$

  </div>
    <p style="font-size: 21px !important; color: #52525B !important; line-height: 1.45 !important;">
      Giữ <em>y</em> cố định trong bước đạo hàm. Cập nhật <em>w</em> theo hướng giảm sai số bình phương, gọi là <strong>semi-gradient</strong>.
    </p>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 26–29.

Lời dẫn:
"Quy tắc sửa trọng số w_i ← w_i + α · δ · f_i không phải quy tắc gán cảm tính, mà xuất phát trực tiếp từ bài toán bình phương tối thiểu (Least Squares, L11 trang 26–29).
Xét một điểm dữ liệu với giá trị mục tiêu (target) y = r + γ max_{a'} Q(s', a') và dự đoán (prediction) Q(s, a) = Σ_k w_k f_k(s, a). Sai số bình phương trên điểm đó là error(w) = L(w) = 1/2 (y − Σ_k w_k f_k)².
Giữ y cố định, lấy đạo hàm riêng ∂L/∂w_i ta được −(y − Q(s, a)) f_i(s, a). Khi đạo hàm, ta giữ y cố định dù y cũng dùng Q ở bước sau. Vì chỉ lấy đạo hàm qua dự đoán hiện tại, đây là semi-gradient. Nó cho ra công thức w_i ← w_i + αδf_i; không phải bảo đảm toàn bộ Q-Learning xấp xỉ luôn hội tụ."

Chuyển tiếp → slide 43: "Từ góc nhìn hồi quy tuyến tính và đa thức, điều gì xảy ra nếu ta thiết kế quá ít đặc trưng hoặc nhồi quá nhiều đặc trưng bậc cao?"
-->

---
layout: default
title: "Thiếu đặc trưng và Overfitting (Quá khớp)"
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
      <text x="395" y="160" text-anchor="end" fill="#9E2A2B" style="font-size: 19px; font-weight: 700;">Overfitting (đa thức bậc 15)</text>
      <text x="395" y="42" text-anchor="end" fill="#004B8D" style="font-size: 19px; font-weight: 700;">Mô hình ít linh hoạt hơn</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <ul>
      <li><strong>Thiếu đặc trưng</strong>: như ví dụ Ngõ cụt, hai tình huống khác bản chất bị gộp chung giá trị Q.</li>
      <li><strong>Overfitting (quá khớp)</strong>: mô hình quá linh hoạt có thể khớp cả nhiễu của dữ liệu học, rồi dự đoán kém trên dữ liệu mới.</li>
      <li>Chọn đặc trưng phù hợp và kiểm tra trên trạng thái chưa dùng để học.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: L11 trang 22, 30.

Lời dẫn:
"Ở ví dụ Ngõ cụt vừa rồi, ta thấy rủi ro khi thiếu đặc trưng quan trọng. Nhưng nếu vì thế mà dùng mô hình quá linh hoạt so với lượng dữ liệu (như đa thức bậc 15 trên L11 trang 30 — 'Overfitting: Why Limiting Capacity Can Help*') thì sao?
Mô hình có thể bị overfitting (quá khớp): uốn lượn qua mọi nhiễu ngẫu nhiên trên các trạng thái đã gặp, nhưng dự đoán sai lệch nặng khi sang trạng thái mới. Model capacity là khả năng biểu diễn của mô hình, không phải dung lượng bộ nhớ. Cần chọn mức độ linh hoạt phù hợp: quá đơn giản sẽ thiếu khả năng biểu diễn, quá linh hoạt so với dữ liệu có thể khớp nhiễu."

Chuyển tiếp → slide 44: "Ngay cả khi hàm Q xấp xỉ không đoán sát từng con số phần thưởng, liệu ta có thể tinh chỉnh trực tiếp trọng số w để tối đa hóa kết quả thắng cuộc không?"
-->

---
layout: default
title: "Mở rộng: Policy Search (Tìm kiếm chính sách)"
section: "Phần 2 · Mở rộng"
---

<div class="fit-two-col" style="margin-top: 20px; align-items: center;">
  <div>
    <svg viewBox="0 0 500 230" style="width: 100%; height: 230px;">
      <rect x="10" y="14" width="480" height="92" rx="3" fill="#F8F9FA" stroke="#71717A" stroke-width="1.5" />
      <text x="28" y="46" fill="#52525B" style="font-size: 19.5px; font-weight: 700;">Q-Learning (Modeling): ưu tiên đoán sát Q</text>
      <text x="28" y="78" fill="#18181B" style="font-size: 19px;">Thật: (10, 4) · Đoán: (9.8, 4.1) → chọn đúng</text>
      <rect x="10" y="124" width="480" height="92" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
      <text x="28" y="156" fill="#004B8D" style="font-size: 19.5px; font-weight: 700;">Chọn hành động (Prediction): đúng thứ tự Q</text>
      <text x="28" y="188" fill="#18181B" style="font-size: 19px;">Đoán: (2.0, 0.5) → lệch số nhưng vẫn xếp A &gt; B</text>
    </svg>
  </div>

  <div class="fit-col-ruled">
    <div class="fit-col-heading">Hill Climbing trên trọng số &amp; khó khăn</div>
    <ul>
      <li>Khởi đầu từ bộ trọng số đã cho kết quả khá, rồi <strong>hill climbing</strong>: nhích từng <em>wᵢ</em> lên/xuống để tìm chính sách thưởng cao hơn.</li>
      <li><strong>Khó 1:</strong> Phải chạy rất nhiều lượt mẫu mới biết chính sách có thật sự tốt lên không.</li>
      <li><strong>Khó 2:</strong> Tốn nhiều lần chạy thử khi số trọng số lớn.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 31–33.

Lời dẫn:
"Phần mở rộng cuối cùng của Lecture 11 là Policy Search (L11 trang 31–33).
Vấn đề thực tế là: chính sách dựa trên đặc trưng hoạt động tốt nhất nhiều khi không phải là hàm xấp xỉ V hay Q sát nhất! Ưu tiên của Q-Learning là làm giá trị Q thật sát (modeling), trong khi ưu tiên của chọn hành động chỉ là xếp đúng thứ tự cao thấp giữa các Q-values (prediction).
Vì vậy Policy Search học trực tiếp chính sách tối đa hóa phần thưởng: xuất phát từ một hàm Q tuyến tính tạm ổn, ta thử hill climbing: chỉnh từng trọng số w_i lên hoặc xuống, chạy thử policy mới và giữ thay đổi giúp tăng tổng thưởng.
Cách đơn giản này gặp hai trở ngại: phải chạy rất nhiều ván mẫu mới đánh giá được chính sách mới, và trở nên phi thực tế khi có nhiều đặc trưng — đó là động lực cho các phương pháp Policy Gradient nâng cao sau này."

Chuyển tiếp → slide 45: "Sau khi đi trọn từ nền tảng thử và sai tới Policy Search, hãy nhìn lại toàn cảnh 9 kỹ năng đã mở khóa trên bản đồ hành trình."
-->

---
layout: default
title: "Toàn cảnh: Cây kỹ năng Học tăng cường đã mở khóa"
section: "Tổng kết"
---

<RLSkillTree stage="complete" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: Tổng hợp L10 & L11 (L11 trang 3, 34).

Lời dẫn:
"Nhìn lại toàn bộ cây kỹ năng từ đầu buổi tới giờ, cả 9 mắt xích đều đã mở khóa và nối liền mạch với nhau:
Từ vòng lặp (s, a, r, s'), ta học đánh giá không mô hình từng bước bằng TD Learning, chuyển sang tự chọn hành động với Q-Learning, giải quyết bài toán chọn bước khi học bằng ε-Greedy và f(u, n) để giảm Regret, rồi khái quát hóa sang không gian triệu trạng thái bằng Approximate Q-Learning và Policy Search.
Thầy/cô và các bạn có thể bấm vào bất kỳ ô nào trên cây để xem lại tóm tắt nhanh."

Chuyển tiếp → slide 46: "Để tiện tra cứu khi áp dụng, ta tóm tắt sự khác biệt cốt lõi giữa 5 phương pháp trên cùng một bảng đối chiếu."
-->

---
layout: default
title: "Bảng đối chiếu nhanh các phương pháp Học tăng cường"
section: "Tổng kết"
---

<table class="fit-table" style="margin-top: 16px;">
  <thead>
    <tr>
      <th>Phương pháp</th>
      <th>Học đại lượng nào?</th>
      <th>Dựng T̂, R̂?</th>
      <th>Khái quát?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Model-Based</strong></td>
      <td>Ước lượng T̂, R̂ rồi giải MDP</td>
      <td>Có</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>Direct Evaluation</strong></td>
      <td>V<sup>π</sup>(s): trung bình return</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>TD Learning</strong></td>
      <td>V<sup>π</sup>(s): cập nhật từng bước</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>Q-Learning (tabular)</strong></td>
      <td>Ước lượng Q(s, a), mục tiêu là Q*</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong style="color: #004B8D;">Approximate Q</strong></td>
      <td>Trọng số <strong>w</strong> qua đặc trưng f<sub>i</sub>(s, a)</td>
      <td>Không</td>
      <td><strong style="color: #004B8D;">Có</strong></td>
    </tr>
  </tbody>
</table>

<div class="fit-cue" style="margin-top: 16px;">
  <strong>Policy Search</strong> là nhánh mở rộng cùng dùng vector trọng số <strong>w</strong>, nhưng tinh chỉnh trực tiếp theo tổng thưởng thực tế thay vì tối thiểu hóa sai số dự đoán Q.
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 0.5 phút · Nguồn: Tổng hợp L10 & L11 (đối chiếu L11 trang 3).

Lời dẫn:
"Bảng đối chiếu 5 phương pháp này giúp lớp chốt lại bức tranh tổng thể: từ Model-Based tự ước lượng T̂, R̂; chuyển sang nhóm Model-Free gồm Direct Evaluation và TD Learning để đánh giá chính sách cố định π; sang Q-Learning dạng bảng (off-policy) để tự chọn hành động tối ưu; và cuối cùng là Approximate Q-Learning (cùng nhánh Policy Search) dùng vector trọng số chung w để khái quát hóa sang bản đồ mới."

Chuyển tiếp → slide 47: "Khép lại bài thuyết trình với tài liệu tham khảo gốc từ CS188 UC Berkeley."

Giải thích khi được hỏi:
Cột khái quát nói về những phiên bản đang dùng trong bài: các phương pháp đầu là dạng bảng. Model-Based và TD cũng có thể kết hợp xấp xỉ. Q-Learning xấp xỉ có khả năng chia sẻ kinh nghiệm, không bảo đảm dự đoán đúng trên mọi bản đồ.
-->

---
layout: default
title: "Cảm ơn và tài liệu tham khảo"
section: "Kết thúc"
---

<div style="margin-top: 28px; display: flex; flex-direction: column; gap: 30px;">
  <div style="border-left: 4px solid #004B8D; padding-left: 22px;">
    <div style="font-size: 36px; font-weight: 900; color: #004B8D;">Cảm ơn thầy/cô và các bạn đã lắng nghe</div>
    <div style="font-size: 24px; color: #52525B; margin-top: 8px;">
      Bùi Phương Nam &amp; Nguyễn Lê Minh Quân
    </div>
  </div>
  <div>
    <div style="font-size: 23px; font-weight: 700; color: #004B8D; margin-bottom: 12px;">Tài liệu tham khảo &amp; Mô phỏng:</div>
    <ul>
      <li style="font-size: 24px !important; margin-bottom: 12px;"><strong>CS188 UC Berkeley (Fall 2026)</strong> — Dan Klein &amp; Pieter Abbeel</li>
      <li style="font-size: 24px !important; margin-bottom: 12px;">Lecture 10: <em>Reinforcement Learning</em> · Lecture 11: <em>Reinforcement Learning II</em></li>
      <li style="font-size: 24px !important; margin-bottom: 0;">Các mô phỏng Bản đồ Chữ thập, Gridworld Hai Đích và Mini-Pacman chạy trực tiếp trên trình duyệt.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 0.5 phút · Nguồn: L10 trang 1, L11 trang 1, 34.

Lời dẫn:
"Phần trình bày của nhóm đến đây là kết thúc. Cảm ơn thầy/cô và các bạn đã lắng nghe."

Chuyển tiếp → Kết thúc: "Nhóm xin cảm ơn thầy/cô và các bạn." Nếu buổi học còn thời gian hỏi đáp, mời lớp đặt câu hỏi hoặc kiểm tra demo.
-->
