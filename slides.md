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

Từ thử và sai đến Q-Learning và Q-Learning xấp xỉ

<div style="margin-top: 28px; font-size: 23px; color: #52525B; line-height: 1.55;">
  Trình bày: <strong>Bùi Phương Nam &amp; Nguyễn Lê Minh Quân</strong> &nbsp;·&nbsp; Thời lượng: ~70 phút
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 0.5 phút · Nguồn: CS188 L10 trang 1–3, L11 trang 1–2.

Lời dẫn:
"Xin chào thầy/cô và các bạn. Hôm nay nhóm mình trình bày chủ đề Học tăng cường (Reinforcement Learning), tham khảo từ giáo trình CS188 UC Berkeley.
Trong bài toán này, tác tử không được cho sẵn bản đồ chuyển trạng thái hay đáp án đúng ở từng tình huống. Nó phải tự thử hành động, quan sát phản hồi thưởng phạt và rút kinh nghiệm dần. Bài trình bày đi theo một mạch xuyên suốt kèm các mô phỏng chạy trực tiếp trên slide."
-->

---
layout: default
title: "Bản đồ hành trình: Cây kỹ năng RL"
section: "Tổng quan"
---

<RLSkillTree stage="overview" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: Tổng hợp lộ trình CS188 L10 & L11.

Lời dẫn:
"Thay vì liệt kê mục lục rời rạc, nhóm dùng một cây kỹ năng để theo dõi câu chuyện của cả buổi hôm nay.
- Phần 1 (nửa trên, Bùi Phương Nam): xuất phát từ vòng lặp thử và sai, ta thử dựng lại mô hình (Model-Based), rồi bỏ mô hình với Direct Evaluation, cải tiến thành cập nhật từng bước với TD Learning, và mở khóa Q-Learning để tự chọn hành động.
- Phần 2 (nửa dưới, Nguyễn Lê Minh Quân): khi có Q-Learning bảng, ta vấp phải hai bài toán thực tế là cân bằng khám phá khi học và bùng nổ số trạng thái — dẫn tới hàm f(u, n), Regret, Q-Learning xấp xỉ và Policy Search.
Mỗi kỹ năng phía sau đều sinh ra để giải quyết đúng điểm nghẽn của kỹ năng ngay trước nó."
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
-->

---
layout: default
title: "Vòng lặp tương tác tác tử – môi trường"
section: "Phần 1 · Nền tảng"
---

<AgentLoop />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 3, 12.

Lời dẫn:
(Bấm nút "Bước tiếp →" hoặc "Tự chạy" trên demo AgentLoop)
"Đây là nhịp sinh hoạt cơ bản của mọi tác tử Học tăng cường:
1. Quan sát vị trí hiện tại s.
2. Chọn và thực hiện một hành động a (ví dụ bước sang phải).
3. Môi trường chuyển tác tử sang trạng thái mới s' và trả phản hồi thưởng r (bước thường −1, vào đích +20).
Mỗi vòng lặp tạo ra đúng một bộ tứ (s, a, r, s'). Toàn bộ các thuật toán trong buổi hôm nay đều học từ chính dòng mẫu (s, a, r, s') này."
-->

---
layout: default
title: "Khung bài toán MDP và học trực tuyến"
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
-->

---
layout: default
title: "Mục tiêu dài hạn: Tổng thưởng và hệ số chiết khấu γ"
section: "Phần 1 · Nền tảng"
---

<div class="fit-formula-row" style="padding: 8px 0 14px 0; margin-bottom: 18px;">

$$G_t = r_{t+1} + {\color{#004B8D}\gamma}\, r_{t+2} + {\color{#004B8D}\gamma^2}\, r_{t+3} + \dots$$

</div>

<p style="font-size: 22px !important; color: #52525B; margin: 0 0 14px 0;">
  <strong style="color: #004B8D;">γ ∈ [0, 1]</strong> đo mức coi trọng phần thưởng tương lai. Kéo thanh trượt để quan sát lựa chọn thay đổi:
</p>

<GammaCompare />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 24–27.

Lời dẫn:
"Tác tử không chỉ tối đa hóa phần thưởng của một bước trước mắt, mà là tổng thưởng chiết khấu G_t theo thời gian.
(Thử bấm γ = 0.9 rồi γ = 0.5)
- Với γ = 0.9 (nhìn xa): phần thưởng +10 ở bước sau còn giá trị 9.0, lớn hơn +8 nhận ngay nên tác tử chọn chờ sang B.
- Với γ = 0.5 (vội vàng): +10 chỉ còn 5.0 nên tác tử chọn nhận +8 ngay lập tức."
-->

---
layout: default
title: "Cách nghĩ đầu tiên: Học có mô hình (Model-Based)"
section: "Phần 1 · Học thụ động"
---

<CrossMapDemo mode="model-based" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 14–16.

Lời dẫn:
"Nếu chưa biết T và R, ý tưởng tự nhiên nhất là gì? Tự đếm rồi dựng lại T và R! Đó là Học có mô hình (Model-Based Learning).
Hãy xem trên Bản đồ Chữ thập 5 ô (A, B, C, D, E) với một chính sách cố định:
(Bấm nút 'Lượt tiếp →' hoặc chọn nhanh L1..L4)
Ở Lượt 3, khi từ C đi sang Đông, Robot bị trượt lên A (−10). Sau 4 lượt, tại (C, Đông) ta đếm được 3 lần tới D và 1 lần trượt lên A, nên ước lượng T(C, Đông, D) = 0.75 và T(C, Đông, A) = 0.25.
Khi đã có bảng T và R ước lượng, ta giải MDP như bài trước."
-->

---
layout: default
title: "Vì sao chuyển sang học không mô hình (Model-Free)?"
section: "Phần 1 · Học thụ động"
---

<div class="fit-center-stage" style="gap: 18px;">
  <div style="font-size: 23px; color: #18181B;">
    Học có mô hình gặp rào cản khi số trạng thái lớn: phải lưu và ước lượng bảng <strong>T(s, a, s′)</strong> tới <strong>|S|²|A|</strong> xác suất. Liệu có thể tính giá trị mà <strong>không cần dựng T</strong>?
  </div>

<div class="fit-katex-sm" style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; margin-top: 4px;">
<div style="padding: 18px 20px; border-top: 2px solid #71717A; background: #F8F9FA;">
  <div style="font-size: 22px; font-weight: 700; color: #18181B; margin-bottom: 10px;">Cách Model-Based (ước lượng P)</div>

$$\hat{P}(a) = \frac{\text{count}(a)}{N}, \qquad E[A] \approx \sum_a \hat{P}(a)\cdot a$$

  <div style="font-size: 20px; color: #52525B; margin-top: 10px;">
    Phải học phân phối xác suất trung gian rồi mới tính kỳ vọng.
  </div>
</div>
<div style="padding: 18px 20px; border-top: 2.5px solid #004B8D; background: #F0F4F8;">
  <div style="font-size: 22px; font-weight: 700; color: #004B8D; margin-bottom: 10px;">Cách Model-Free (lấy mẫu thẳng)</div>

$$E[A] \approx \frac{1}{N}\sum_{i=1}^{N} a_i$$

  <div style="font-size: 20px; color: #18181B; margin-top: 10px;">
    Cộng trực tiếp các mẫu thu được rồi chia cho N, bỏ qua bước dựng bảng P.
  </div>
</div>
</div>

  <div class="fit-cue">
    Ví dụ tính tuổi trung bình sinh viên trong lớp: Model-Free vẫn ra đúng kết quả vì <strong>các mẫu tự xuất hiện đúng theo tần suất thật</strong> của phân phối ẩn.
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 17–19 (Expected Age).

Lời dẫn:
"Cách Model-Based rất trực quan, nhưng khi bản đồ có hàng nghìn ô, việc đếm đủ mẫu để điền bảng T(s, a, s') kích thước |S|²|A| rất tốn kém. Câu hỏi đặt ra: ta có thực sự cần dựng bảng T trước khi tính giá trị không?
Hãy nhớ bài toán tính tuổi trung bình sinh viên cả lớp khi chưa biết bảng phân phối tuổi P(a):
- Model-Based đếm xem mỗi độ tuổi có bao nhiêu bạn để ước lượng P^(a) rồi mới tính tổng trọng số.
- Model-Free chỉ việc hỏi tuổi N bạn rồi cộng lại chia N. Tại sao vẫn đúng? Vì những độ tuổi phổ biến tự khắc xuất hiện nhiều lần trong mẫu!
Áp dụng đúng ý tưởng này cho chính sách cố định π, ta có phương pháp Model-Free đầu tiên: Đánh giá trực tiếp."
-->

---
layout: default
title: "Học thụ động: Đánh giá trực tiếp (Direct Evaluation)"
section: "Phần 1 · Học thụ động"
---

<CrossMapDemo mode="direct" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 20–22.

Lời dẫn:
"Trong học thụ động (Passive RL), ta tạm giữ cố định chính sách π để tập trung trả lời một việc: chấm điểm mỗi trạng thái V^π(s) tốt tới đâu.
Với Direct Evaluation, mỗi lần Robot đi qua ô nào, ta đợi hết lượt để cộng tổng thưởng thực tế từ ô đó về cuối, rồi lấy trung bình cộng qua các lượt.
(Bấm 'Lượt tiếp →' qua L1..L4 và thử nút 'Xem từng lượt' / 'Xem TB 4 lượt')
Ở ô C (với γ = 1): 3 lượt được +9, 1 lượt trượt được −11, nên trung bình V(C) ≈ (9 + 9 − 11 + 9)/4 = 4. Không cần bảng T hay R nào cả."
-->

---
layout: default
title: "Hạn chế của đánh giá trực tiếp"
section: "Phần 1 · Học thụ động"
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
      <li>Phải đợi kết thúc cả lượt mới cập nhật được.</li>
    </ul>
  </div>
</div>

<div v-click="1" class="fit-bridge-q">
  Muốn học nhanh hơn, ta cần tận dụng mối liên kết giữa các trạng thái như phương trình Bellman, nhưng làm sao làm được khi không có T và R?
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 23.

Lời dẫn:
"Tuy dễ hiểu, Direct Evaluation có một nhược điểm rất rõ ngay trên 4 lượt vừa xem:
Ô B và ô E đều đi chắc chắn tới C với cùng bước thưởng −1, nên giá trị thật của B và E phải bằng nhau. Thế nhưng Direct Evaluation lại cho V(B) = +8 còn V(E) = −2, đơn giản vì B tình cờ gặp 2 lượt tốt còn E dính 1 lượt trượt ở C.
Lý do là mỗi trạng thái tự tính trung bình riêng lẻ, bỏ phí cấu trúc liên kết V(B) = −1 + V(C). Vậy tại sao ta không cập nhật theo kiểu Bellman?"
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
      Thay tổng có trọng số <em>T</em> bằng trung bình các mẫu bước ra từ <em>s</em>:
    </p>
    <div style="font-size: 23px; padding: 12px 16px; background: #F8F9FA; border-left: 3px solid #004B8D; margin-top: 10px;" class="fit-num">
      y<sub>i</sub> = r<sub>i</sub> + γ V<sub>k</sub><sup>π</sup>(s′<sub>i</sub>) &nbsp;→&nbsp; lấy trung bình y<sub>1</sub>, …, y<sub>n</sub>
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
"Trong Policy Evaluation của bài trước, mỗi vòng lặp ta cập nhật V(s) bằng trung bình có trọng số qua các ô kế tiếp s'. Nếu không biết T, R, ý tưởng đầu tiên là tự thử hành động tại s nhiều lần để lấy các mẫu y_i rồi lấy trung bình.
Nhưng ngoài đời thực, một khi đã bước từ s sang s'_2, tác tử bị đẩy sang trạng thái mới luôn — ta không thể bấm nút 'tua ngược thời gian' để đứng lại ngay ô s lấy liên tiếp 100 mẫu rồi mới đi tiếp.
Vì vậy, thay vì gom đủ mẫu tại một chỗ, ta cập nhật cuốn chiếu ngay mỗi lần đi ngang qua s."
-->

---
layout: default
title: "Ý tưởng học sai biệt thời gian (TD Learning)"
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
    <text x="205" y="88" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Đang ước lượng V(s)</text>
    <line x1="336" y1="63" x2="674" y2="63" stroke="#004B8D" stroke-width="3" marker-end="url(#tdi-arr)" />
    <text x="505" y="48" text-anchor="middle" fill="#18181B" style="font-size: 22px; font-weight: 700;">Đi theo π(s) → nhận r</text>
    <rect x="684" y="20" width="276" height="86" rx="4" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="822" y="56" text-anchor="middle" fill="#004B8D" style="font-size: 25px; font-weight: 700;">Trạng thái s′</text>
    <text x="822" y="88" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Dùng sẵn ước lượng V(s′)</text>
    <path d="M 822 112 C 660 156, 370 156, 205 112" fill="none" stroke="#004B8D" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#tdi-arr)" />
    <rect x="275" y="146" width="470" height="32" rx="3" fill="#FFFFFF" />
    <text x="510" y="170" text-anchor="middle" fill="#004B8D" style="font-size: 21px; font-weight: 700;">Bootstrapping: nhích V(s) về phía r + γ V(s′) ngay sau 1 bước</text>
  </svg>

  <ul>
    <li>Không đợi hết lượt: học ngay khi nhận một bước chuyển <strong>(s, a, r, s′)</strong>.</li>
    <li>Những kết quả <strong>s′</strong> có xác suất cao sẽ xảy ra nhiều lần hơn, tự kéo trung bình trượt về đúng giá trị Bellman.</li>
  </ul>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 26–27.

Lời dẫn:
"Đó chính là ý tưởng của TD Learning (Temporal Difference Learning — học sai biệt thời gian):
Mỗi khi bước từ s sang s' và nhận thưởng r, ta ghép ngay r với ước lượng V(s') hiện tại để làm một mẫu mục tiêu y = r + γ V(s'), rồi nhích V(s) về phía mẫu đó ngay lập tức.
Kỹ thuật dùng ước lượng sẵn có V(s') để cập nhật cho V(s) được gọi là bootstrapping. Nhờ vậy tác tử vừa học sau từng bước, vừa tự nhiên giữ đúng tần suất xuất hiện của các s' giống như khi biết T."
-->

---
layout: default
title: "Công thức TD Learning và trung bình trượt hàm mũ"
section: "Phần 1 · TD Learning"
---

<div class="fit-formula-row" style="padding: 6px 0 12px 0; margin-bottom: 16px;">

$$y = r + \gamma \, V(s')$$

$$V(s) \leftarrow (1 - {\color{#004B8D}\alpha})\, V(s) + {\color{#004B8D}\alpha}\, y \;=\; V(s) + {\color{#004B8D}\alpha}\big[\, y - V(s) \,\big]$$

</div>

<div class="fit-sym-grid" style="gap: 14px 40px;">
  <div class="fit-sym-item"><span class="fit-sym-key">y</span><span>Mục tiêu vừa quan sát (nếu s′ kết thúc thì y = r)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">α ∈ (0, 1]</span><span>Tốc độ học: mức tin vào mẫu mới y</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">y − V(s)</span><span>Sai số TD giữa mục tiêu mới và dự đoán cũ</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Trọng số (1−α)ⁿ</span><span>Mẫu cũ mờ dần theo hàm mũ để quên sai số ban đầu</span></div>
</div>

<div class="fit-cue" style="margin-top: 18px;">
  <strong>Trung bình trượt hàm mũ (Exponential Moving Average):</strong> Các mẫu gần đây mang trọng số lớn hơn mẫu ở quá khứ xa (lúc V(s′) còn sai lệch nhiều).
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 27–28.

Lời dẫn:
"Về công thức, TD Learning cực kỳ gọn với 2 dòng:
- Đầu tiên tính mục tiêu y = r + γ V(s'). Lưu ý nếu s' là trạng thái kết thúc thì không còn bước tương lai nên y = r.
- Sau đó nội suy giữa giá trị cũ V(s) và mục tiêu mới y theo tỷ lệ α, hay viết tương đương là cộng thêm α lần sai số TD (y − V(s)).
Tại sao phép nội suy (1−α)·cũ + α·mới lại hay? Vì khi khai triển ra, trọng số của các mẫu rất cũ bị nhân thêm (1−α)^k và nhỏ dần theo hàm mũ. Điều đó rất hợp lý vì lúc mới học V(s') còn sai, ta cần quên dần các ước lượng quá khứ."
-->

---
layout: default
title: "Demo TD Learning: Lan truyền giá trị và tốc độ học α"
section: "Phần 1 · TD Learning"
---

<TDWalkthrough />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 3.5 phút · Nguồn: L10 trang 29.

Lời dẫn:
"Ta xem trực tiếp TD Learning xử lý ví dụ Bản đồ Chữ thập (γ = 1, α = 0.5, D đang có giá trị 8):
- (Bấm nút chính lần 1: B → C) Thưởng r = −2, V(C) = 0 nên y = −2; V(B) bị kéo từ 0 xuống −1.
- (Bấm nút chính lần 2: C → D) Nhìn mũi tên nét đứt từ D sang C: dù r = −2 nhưng V(D) = 8 nên y = +6, kéo V(C) lên +3.
- (Bấm nút chính lần 3: B → C lại) Nhờ C vừa tăng lên +3, lần này V(B) được kéo ngược lên 0. Giá trị tốt từ D đang lan ngược về B.
(Bấm nhanh 0.2 / 0.5 / 0.8 hoặc kéo thanh trượt α) α nhỏ giúp giá trị ổn định hơn trước nhiễu; α lớn kéo nhanh về mục tiêu mới."
-->

---
layout: default
title: "Cây kỹ năng (Chặng 1): Sang học chủ động"
section: "Phần 1 · Chuyển tiếp"
---

<RLSkillTree stage="after-td" />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.0 phút · Nguồn: Tổng hợp chuyển tiếp L10 trang 29–31.

Lời dẫn:
"Nhìn lại cây kỹ năng sau chặng 1: chúng ta đã mở khóa được kỹ năng đánh giá chính sách cố định π một cách hiệu quả qua từng bước bằng TD Learning.
Nhưng từ đầu tới giờ, Robot vẫn đi theo một chính sách π cho sẵn ('along for the ride'). Nếu bây giờ ta muốn tác tử TỰ CHỌN hành động để tìm chính sách tối ưu π*, chỉ biết V(s) có đủ không?"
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
    Gắn giá trị cho từng cặp (trạng thái, hành động):
  </p>
  <div style="padding: 8px 16px; background: #F0F4F8; border-left: 3px solid #004B8D; margin: 14px 0;">

$$\pi(s) = \arg\max_a {\color{#004B8D} Q(s, a)}$$

  </div>
  <p style="color: #004B8D; font-weight: 700; font-size: 24px !important;">
    Chỉ cần so sánh các số Q rồi chọn giá trị lớn nhất.
  </p>
</div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 30–32.

Lời dẫn:
"Câu trả lời là không! Nhìn bên trái: dù bạn có thuộc lòng điểm số V(s) của mọi ô xung quanh, muốn biết ở ô s nên đi Đông hay Bắc, bạn vẫn phải nhân xác suất trượt T(s, a, s') để tính kỳ vọng — mà T và R lại đang bị ẩn.
Giải pháp rất tự nhiên ở bên phải: đừng chỉ chấm điểm ô đứng s, hãy chấm điểm trực tiếp cho từng hành động xuất phát từ ô đó, tức là học giá trị Q(s, a). Khi có Q(s, a), việc chọn hành động hoàn toàn không cần tới T hay R nữa."
-->

---
layout: default
title: "Cầu nối: Từ Value Iteration sang Q-Value Iteration"
section: "Phần 1 · Q-Learning"
---

<div class="fit-center-stage" style="gap: 18px;">
  <div style="padding: 12px 20px; border-left: 3px solid #71717A; background: #F8F9FA;">
    <div style="font-size: 20px; font-weight: 700; color: #52525B; margin-bottom: 4px;">
      Value Iteration: max nằm ngoài tổng T (chưa bỏ T để lấy mẫu được)
    </div>

$$V_{k+1}(s) \leftarrow \max_a \sum_{s'} T(s, a, s')\big[\, R(s, a, s') + \gamma V_k(s') \,\big]$$

  </div>

  <div style="padding: 12px 20px; border-left: 3px solid #004B8D; background: #F0F4F8;">
    <div style="font-size: 20px; font-weight: 700; color: #004B8D; margin-bottom: 4px;">
      Q-Value Iteration: tổng T nằm ngoài cùng (thay thẳng bằng trung bình mẫu)
    </div>

$$Q_{k+1}(s, a) \leftarrow \sum_{s'} T(s, a, s')\big[\, R(s, a, s') + \gamma \max_{a'} Q_k(s', a') \,\big]$$

  </div>

  <div class="fit-cue">
    Khi tổng <strong>Σ T</strong> nằm ngoài cùng, mỗi bước đi thật <strong>(s, a, r, s′)</strong> chính là một mẫu của biểu thức bên trong, từ đó rút ra ngay thuật toán Q-Learning.
  </div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 33.

Lời dẫn:
"Một chi tiết toán học rất đẹp trong CS188 giải thích vì sao Q-Learning làm việc trơn tru:
Ở công thức Value Iteration trên, phép max_a nằm ngoài tổng Σ T, nên bạn không thể thay tổng T bằng trung bình mẫu trực tiếp cho từng hành động nếu chưa tách riêng.
Còn khi viết theo Q-Value Iteration ở dưới, tổng Σ T được đẩy ra ngoài cùng! Bên trong chỉ là r + γ max Q(s', a'). Vì vậy mỗi mẫu (s, a, r, s') bạn thu được từ môi trường là một mẫu không thiên lệch của đúng vế phải — chỉ việc đưa vào trung bình trượt là thành Q-Learning."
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
  <div class="fit-sym-item"><span class="fit-sym-key">Q(s, a)</span><span>Giá trị ước lượng khi ở s và chọn hành động a</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">max Q(s′, a′)</span><span>Giả định ở ô kế tiếp s′ sẽ chọn hướng tốt nhất</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">α ∈ (0, 1]</span><span>Tốc độ học kéo Q(s, a) về phía mục tiêu y</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Nếu s′ kết thúc</span><span>Không còn bước sau nên bỏ phần max, y = r</span></div>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 2.0 phút · Nguồn: L10 trang 34, L11 trang 5.

Lời dẫn:
"Đây là thuật toán Q-Learning hoàn chỉnh, chỉ khác TD Learning ở đúng một điểm: thay V(s') bằng max theo a' của Q(s', a').
Nhớ kỹ quy tắc biên: nếu s' là trạng thái kết thúc (đích hoặc bẫy), không còn bước nào tiếp theo nên mục tiêu chỉ là y = r."
-->

---
layout: default
title: "Tính chất học ngoài chính sách (Off-policy)"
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
    <text x="240" y="88" text-anchor="middle" fill="#52525B" style="font-size: 20px;">Có thể chọn ngẫu nhiên để dò đường</text>
    <text x="240" y="118" text-anchor="middle" fill="#52525B" style="font-size: 19px;">(chính sách hành vi chưa cần tối ưu)</text>
    <line x1="470" y1="80" x2="554" y2="80" stroke="#004B8D" stroke-width="3" marker-end="url(#op-arr)" />
    <rect x="564" y="16" width="456" height="128" rx="4" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
    <text x="792" y="52" text-anchor="middle" fill="#004B8D" style="font-size: 23px; font-weight: 700;">2. Mục tiêu cập nhật trong công thức</text>
    <text x="792" y="88" text-anchor="middle" fill="#18181B" style="font-size: 21px; font-weight: 700;">Luôn dùng max Q(s′, a′) tại ô kế tiếp</text>
    <text x="792" y="118" text-anchor="middle" fill="#004B8D" style="font-size: 19px;">Bảng Q vẫn hội tụ về Q* tối ưu</text>
  </svg>

  <ul>
    <li>Tách rời <strong>cách đi thử</strong> (khám phá) với <strong>đối tượng đang học</strong> (chính sách tối ưu Q*).</li>
    <li>Nhờ tính chất off-policy, tác tử có thể thử bước đi rủi ro hoặc ngẫu nhiên mà không làm hỏng kết quả hội tụ về Q*.</li>
  </ul>
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 37, L11 trang 6.

Lời dẫn:
"Một tính chất rất đáng giá của Q-Learning gọi là học ngoài chính sách (off-policy learning).
Dù trong lúc học, tác tử có thể đi thử lung tung hay chọn bước chưa tối ưu để dò bản đồ, phép cập nhật bên trong vẫn luôn lấy max Q(s', a') — tức là giả định từ s' trở đi sẽ hành xử tối ưu. Nhờ vậy, bảng Q vẫn hội tụ về đúng giá trị tối ưu Q* chứ không học theo thói quen đi bừa."
-->

---
layout: default
title: "Điều kiện hội tụ của Q-Learning dạng bảng"
section: "Phần 1 · Q-Learning"
---

<div class="fit-two-col fit-katex-sm" style="margin-top: 24px;">
  <div>
    <div class="fit-col-heading">Điều kiện lý thuyết</div>
    <ul>
      <li>Thử mọi cặp (s, a) đủ nhiều lần.</li>
      <li>Giảm tốc độ học α đủ chậm theo thời gian.</li>
      <li>Số trạng thái và hành động hữu hạn.</li>
    </ul>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Lưu ý thực tế</div>
    <ul>
      <li>Giảm α quá nhanh dễ kẹt ở giá trị sai lệch.</li>
      <li>Ngừng khám phá sớm dễ bỏ sót đích lớn.</li>
      <li>Khi chuyển sang hàm xấp xỉ, bảo đảm hội tụ không còn giữ nguyên.</li>
    </ul>
  </div>
</div>

<div class="fit-cue" style="margin-top: 20px;">
  Trong các mô phỏng Gridworld phía sau, nhóm cố định <strong>α = 0.3</strong> để lớp quan sát rõ tác động từng bước cập nhật.
</div>

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 1.5 phút · Nguồn: L10 trang 37, L11 trang 6.

Lời dẫn:
"Tính chất off-policy đi kèm ba điều kiện để Q-Learning dạng bảng hội tụ về Q*: mọi cặp (s, a) phải được thử đủ nhiều, α giảm dần đủ chậm, và không gian trạng thái hữu hạn.
Nếu ngừng thử đường mới quá sớm, tác tử sẽ bỏ lỡ đích tốt hơn. Và lát nữa sang Phần 2, khi dùng hàm xấp xỉ cho bản đồ lớn, ta cũng không còn bảo đảm hội tụ tuyệt đối như dạng bảng."
-->

---
layout: default
title: "Bài tập nhanh: Tự tính một bước cập nhật Q"
section: "Phần 1 · Thực hành"
---

<QExercise />

<!--
Người trình bày: Bùi Phương Nam · Thời lượng: 3.0 phút · Nguồn: Công thức L10 trang 34 / L11 trang 5 (Ví dụ số minh họa).

Lời dẫn:
"Trước khi khép lại Phần 1, mời cả lớp thử tính nhanh một bước cập nhật Q:
Giả sử Q(s, a) đang là 2, vừa đi nhận r = 4, ô kế tiếp có max Q = 6; với α = 0.5, γ = 0.9 và s' chưa kết thúc.
(Đợi lớp trả lời → bấm nút chính '1. Hiện Mục tiêu y →' ra 9.4 → bấm tiếp '2. Hiện Q mới →' ra 5.7)
Hai lỗi hay gặp nhất là quên nhân γ = 0.9 vào max Q, hoặc gán thẳng Q = 9.4 mà quên nhân α = 0.5.
(Bấm 'Đổi: s′ kết thúc') Nếu s' là ô kết thúc thì phần tương lai bằng 0, mục tiêu y chỉ còn 4 và Q mới là 3.0."
-->

---
layout: default
title: "Tóm tắt Phần 1 và hai bài toán mở ra Phần 2"
section: "Chuyển tiếp"
---

<RLSkillTree stage="part1-done" />

<!--
Người trình bày: Bùi Phương Nam chuyển sang Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: Cầu nối L10 → L11.

Lời dẫn:
"Như vậy trong Phần 1, ta đã mở khóa toàn bộ nửa trên của cây kỹ năng: từ vòng lặp trải nghiệm đến TD Learning và Q-Learning dạng bảng.
Nhưng ngay khi đem Q-Learning đi chạy thật, hai câu hỏi thực tế lập tức nảy sinh ở nửa dưới cây kỹ năng:
1. Lúc đang học, nên chọn an toàn theo Q cao nhất hay mạo hiểm thử hướng mới?
2. Khi bài toán có hàng triệu trạng thái như Pacman, bảng Q làm sao lưu hết và khái quát hóa?
Xin mời Nguyễn Lê Minh Quân tiếp tục Phần 2 để giải quyết cả hai bài toán này."
-->

---
layout: section
---

## Phần 2
# Khám phá, Gridworld và Q-Learning xấp xỉ

Người trình bày: Nguyễn Lê Minh Quân · ~35 phút

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 0.5 phút · Nguồn: L11 trang 1–2.

Lời dẫn:
"Xin chào thầy/cô và các bạn, mình là Nguyễn Lê Minh Quân. Trong Phần 2, chúng ta sẽ trả lời lần lượt hai câu hỏi vừa đặt ra bằng lý thuyết ngắn gọn kết hợp với các bản demo tương tác."
-->

---
layout: default
title: "Khai thác hay khám phá?"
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
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L10 trang 32, L11 trang 8.

Lời dẫn:
"Bài toán đầu tiên là sự đánh đổi giữa Khai thác và Khám phá.
Khai thác là tận dụng kinh nghiệm đang có để chọn Q cao nhất; còn Khám phá là chấp nhận thử một hướng mới để kiểm tra xem có đích lớn hơn không.
Nếu chỉ khai thác, tác tử dễ kẹt ở quán quen tạm ổn mà bỏ lỡ quán ngon vượt trội; ngược lại nếu thử bừa mãi thì rất tốn chi phí. Cách đơn giản nhất để trộn cả hai là quy tắc ε-Greedy."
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

  <div class="fit-cue">
    Ví dụ <strong>ε = 0.2</strong>: khoảng 20% số bước tác tử thử ngẫu nhiên để dò đường, 80% còn lại đi theo kinh nghiệm tốt nhất hiện có. Hãy xem quy tắc này hoạt động trên Gridworld.
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: L11 trang 9.

Lời dẫn:
"Quy tắc ε-Greedy hoạt động như tung đồng xu thiên lệch ở mỗi bước: với xác suất nhỏ ε, tác tử chọn ngẫu nhiên một hành động bất kỳ; với xác suất 1 − ε, nó đi theo hướng có Q cao nhất.
Để thấy rõ ảnh hưởng của ε lên quá trình học, ta đưa ngay vào bài toán Gridworld Hai Đích."
-->

---
layout: default
title: "Demo Gridworld: Luật chơi bài toán Hai Đích"
section: "Phần 2 · Demo Gridworld"
---

<GridWorldDemo mode="rules" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: Ý tưởng L10 trang 34–35, L11 trang 6–7 (Môi trường Hai Đích 5×5).

Lời dẫn:
(Bấm vào từng nút chú giải bên phải để làm sáng các ô trên lưới)
"Môi trường Gridworld 5×5 được thiết kế đúng cho bài toán đánh đổi Khám phá vs. Khai thác:
- Robot bắt đầu tại S bên trái.
- Phía dưới có đồng xu +6 khá gần và an toàn.
- Góc trên phải có Kho báu lớn +20, nhưng ngay bên dưới là Bẫy lửa −20.
- Mỗi bước đi thường trừ −1 để buộc Robot tìm đường ngắn nhất (tối ưu là 6 bước tới +20, tổng thưởng +15)."
-->

---
layout: default
title: "Demo Gridworld: Q-Learning học từng bước"
section: "Phần 2 · Demo Gridworld"
---

<GridWorldDemo mode="stepper" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: Mô phỏng deterministic từ engine (lib/rl-engine.ts).

Lời dẫn:
"Trước khi chạy hàng trăm lượt, hãy phóng to từng bước học đầu tiên:
1. Bấm nút chính 'Pha tiếp (1/4) →' 4 lần để xem đủ 4 nhịp của Q-Learning: Chọn hành động → Đi & nhận r → Tính mục tiêu y → Cập nhật Q.
2. Bấm 'Tới sát Kho báu (+20)' rồi bấm tiếp 'Pha tiếp' 4 lần để chứng kiến bước chạm đích terminal (y = +20), và bật 'Bảng Q 4 hướng' để thấy ô kế cận bắt đầu sáng lên."
-->

---
layout: default
title: "Demo Gridworld: Huấn luyện và đánh giá các mức ε"
section: "Phần 2 · Demo Gridworld"
---

<GridWorldDemo mode="trainer" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 3.0 phút · Nguồn: Mô phỏng deterministic từ engine (lib/rl-engine.ts).

Lời dẫn:
"Bây giờ ta huấn luyện đủ 500 lượt và quan sát sự khác biệt:
1. Chọn ε = 0, bấm nút chính 'Huấn luyện 500 lượt' rồi bấm lại cùng nút đó ('Chạy thử chính sách'): vì không chịu khám phá, Robot tìm thấy đồng xu +6 ở dưới và kẹt mãi ở mức tổng thưởng +2.
2. Đổi sang ε = 0.2, bấm 'Huấn luyện 500 lượt' rồi 'Chạy thử chính sách': Robot khám phá được Kho báu +20 và đi đường tối ưu 6 bước (+15).
3. Thử chọn ε = 0.8 rồi 'Huấn luyện 500 lượt': nhìn đồ thị thưởng 60 lượt gần nhất cứ trồi sụt âm liên tục — tại sao lại như vậy?"
-->

---
layout: default
title: "Hạn chế của ε-Greedy cố định và hai hướng cải tiến"
section: "Phần 2 · Hàm khám phá"
---

<div class="fit-center-stage" style="gap: 20px;">
  <div style="padding: 14px 20px; border-left: 3px solid #9E2A2B; background: #F9ECEC; font-size: 23px;">
    <strong>Vấn đề thấy từ Demo (ε = 0.8):</strong> Ngay cả khi đã học xong đường tới +20, tác tử vẫn tiếp tục chọn bừa 80% số bước và rơi vào bẫy −20 lặp đi lặp lại.
  </div>

  <div class="fit-two-col">
    <div>
      <div class="fit-col-heading">Hướng 1: Giảm dần ε theo thời gian</div>
      <ul>
        <li>Đầu buổi học đặt <strong>ε lớn</strong> để dò rộng bản đồ.</li>
        <li>Về sau giảm dần <strong>ε → 0</strong> để khai thác đường tốt.</li>
        <li>Vẫn thử ngẫu nhiên mù ở giai đoạn đầu.</li>
      </ul>
    </div>
    <div class="fit-col-ruled">
      <div class="fit-col-heading">Hướng 2: Hàm khám phá có chọn lọc</div>
      <ul>
        <li>Ưu tiên thử những ô <strong>chưa biết rõ</strong> tốt hay xấu.</li>
        <li>Tránh thử lại nơi đã chắc chắn là bẫy.</li>
        <li>Tự dừng khám phá khi mọi hướng đã thử đủ.</li>
      </ul>
    </div>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 9, 12.

Lời dẫn:
"Demo vừa rồi chỉ ra một hạn chế cố hữu của ε-greedy với ε cố định: dù đã học thuộc bản đồ, nó vẫn cứ tung xúc xắc và tự nhảy xuống bẫy suốt phần đời còn lại.
Có hai cách khắc phục:
- Cách 1 là giảm dần ε theo thời gian (ε-decay), nhưng lúc đầu nó vẫn thử ngẫu nhiên vào cả những ô mình biết chắc là xấu.
- Cách 2 thông minh hơn: dùng Hàm khám phá để chỉ ưu tiên những hành động còn ít dữ liệu, và ngừng thử khi đã biết rõ chúng tệ."
-->

---
layout: default
title: "Hàm khám phá f(u, n) và cập nhật Q có lan truyền"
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
      <div class="fit-sym-item" style="font-size: 21px;"><span class="fit-sym-key" style="min-width: 90px; font-size: 22px;">n</span><span>Số lần cặp (s, a) đã được thử</span></div>
      <div class="fit-sym-item" style="font-size: 21px;"><span class="fit-sym-key" style="min-width: 90px; font-size: 22px;">k / n</span><span>Điểm thưởng khám phá (n nhỏ → cộng nhiều)</span></div>
    </div>
  </div>
  <div class="fit-col-ruled fit-katex-xs">
    <div class="fit-col-heading" style="margin-bottom: 10px !important;">Cập nhật Q có chỉnh sửa</div>
    <div style="font-size: 21px; color: #52525B; margin-bottom: 8px;">Thay max Q(s′, a′) bằng max f(Q, N):</div>
  <div style="padding: 6px 12px; background: #F0F4F8; border-left: 3px solid #004B8D;">

$$Q(s, a) \leftarrow_\alpha r + \gamma \max_{a'} {\color{#004B8D} f}\big(Q(s', a'),\, N(s', a')\big)$$

  </div>
  </div>
</div>

<div class="fit-cue">
  <strong>Điểm mấu chốt:</strong> Đặt hàm <strong>f</strong> vào trong mục tiêu cập nhật giúp điểm thưởng khám phá <strong>lan truyền ngược</strong> về các ô đi trước, dẫn Robot tìm tới vùng bản đồ chưa từng chạm tới.
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.0 phút · Nguồn: L11 trang 12.

Lời dẫn:
"Hàm khám phá f(u, n) = u + k/n cộng một điểm thưởng lạc quan k/n vào giá trị u đang ước lượng. Hành động nào ít được thử (n nhỏ) thì được cộng càng nhiều.
Đặc biệt, trong CS188 ta không chỉ dùng f(u, n) lúc chọn bước đi ở hiện tại, mà còn đưa f vào bên trong công thức cập nhật Q ở ô kế tiếp s'.
Tại sao? Vì khi làm vậy, sự tò mò sẽ lan truyền ngược từ vùng chưa biết về tận ô xuất phát S, kéo Robot chủ động băng qua các ô trung gian để tới vùng bản đồ mới."
-->

---
layout: default
title: "Demo: Cách hàm khám phá tự cân bằng"
section: "Phần 2 · Hàm khám phá"
---

<div class="fit-center-stage">
  <ExplorationFuncDemo />
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 12–13.

Lời dẫn:
"(Bấm 'Thử đường đang thắng' nhiều lần trên demo)
Ban đầu Đường B có giá trị thực u = 2 thấp hơn Đường A (u = 4), nhưng mới thử 1 lần nên phần thưởng k/n rất dài và giúp B thắng.
Mỗi lần ta thử Đường B, số lần n tăng lên làm thanh k/n ngắn dần. Tới lúc đủ dữ liệu về B, Đường A tự động thắng trở lại và Robot không tốn thêm bước đi thừa nào nữa."
-->

---
layout: default
title: "Regret: Chi phí sai lầm trong quá trình học"
section: "Phần 2 · Regret"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: center;">
  <div>
    <svg viewBox="0 0 490 265" style="width: 100%; height: 265px;">
      <text x="16" y="34" fill="#18181B" style="font-size: 21px; font-weight: 700;">Nếu luôn chọn tối ưu (5 + 5 + 5 = 15):</text>
      <rect x="16" y="48" width="440" height="44" rx="2" fill="#F8F9FA" stroke="#18181B" stroke-width="1.5" />
      <text x="236" y="77" text-anchor="middle" fill="#18181B" style="font-size: 22px; font-weight: 700;">Tổng tối ưu = 15</text>
      <text x="16" y="136" fill="#004B8D" style="font-size: 21px; font-weight: 700;">Thực tế lúc học (2 + 5 + 2 = 9):</text>
      <rect x="16" y="150" width="264" height="44" rx="2" fill="#F0F4F8" stroke="#004B8D" stroke-width="1.5" />
      <text x="148" y="179" text-anchor="middle" fill="#004B8D" style="font-size: 22px; font-weight: 700;">Thực nhận = 9</text>
      <rect x="284" y="150" width="172" height="44" rx="2" fill="#FFFFFF" stroke="#9E2A2B" stroke-width="1.5" stroke-dasharray="6 4" />
      <text x="370" y="179" text-anchor="middle" fill="#9E2A2B" style="font-size: 22px; font-weight: 700;">Regret = 6</text>
      <text x="16" y="238" fill="#52525B" style="font-size: 20px; font-weight: 500;">Regret = Thưởng tối ưu − Thưởng thực nhận lúc học</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <div class="fit-col-heading">Đo "học phí" lúc thử và sai</div>
    <ul>
      <li>Hai chiến lược có thể cùng tìm ra π* cuối cùng, nhưng chi phí sai lầm lúc học rất khác nhau.</li>
      <li>Mục tiêu cao hơn: không chỉ học ra đáp án tối ưu, mà còn học <strong>một cách ít sai lầm nhất</strong>.</li>
    </ul>
  </div>
</div>

<div class="fit-bridge-q">
  Bây giờ hãy đặt cả 4 chiến lược lên cùng một bàn cân (seed = 42, 500 lượt) để kiểm chứng bằng số liệu thực nghiệm.
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 14.

Lời dẫn:
"Trước khi so sánh 4 chiến lược với nhau, ta cần thêm một thước đo chuẩn gọi là Regret (chi phí hối tiếc).
Nếu chỉ chấm điểm chính sách cuối cùng, cả chiến lược thử bừa và chiến lược thông minh có thể cùng tìm ra π*. Nhưng trong lúc học, kẻ thử bừa rơi bẫy rất nhiều. Regret lấy tổng thưởng đáng lẽ nhận được nếu đi tối ưu ngay từ đầu trừ đi phần thưởng thực nhận trong quá trình học.
Giờ hãy chạy thí nghiệm công bằng trên cả 4 chiến lược."
-->

---
layout: default
title: "Thí nghiệm tổng hợp: So sánh 4 chiến lược khám phá"
section: "Phần 2 · Thí nghiệm"
---

<ExplorationLab />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: Ý tưởng L11 trang 9–14; số liệu đo từ engine Two-Goal 5×5 (seed = 42, 500 lượt).

Lời dẫn:
"Đây là bảng đối chiếu công bằng cùng seed = 42 sau 500 lượt (bấm 'Xem chiến lược tiếp →' hoặc chọn từng dòng):
- ε = 0: Chỉ khai thác nên kẹt ở đồng xu +6 (đánh giá chỉ +2).
- ε = 0.2: Tìm ra Kho báu +20 (đánh giá +15), trung bình 50 lượt cuối 12.14, Regret 3,520.
- ε = 0.8: Đánh giá cuối vẫn đạt +15, nhưng trong lúc học cứ rơi bẫy −20 khiến trung bình tụt xuống −13.66 và Regret vọt lên 14,806.
- f(u, n): Vừa tìm ra +20 nhanh nhất, đạt trung bình 14.90, vừa giữ Regret thấp nhất chỉ 1,946 — gần 8 lần thấp hơn ε = 0.8."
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
"Vậy là ta đã giải quyết trọn vẹn bài toán thứ nhất ở nhánh trái: biết cách khám phá hiệu quả và giảm thiểu Regret.
Bây giờ ta bước sang bài toán thứ hai ở nhánh phải: bản đồ Gridworld chỉ có 25 ô nên bảng Q chạy rất nhanh. Điều gì xảy ra khi bước vào những trò chơi thực tế có hàng triệu trạng thái?"
-->

---
layout: default
title: "Giới hạn của bảng Q trên bài toán thực tế"
section: "Phần 2 · Q-Learning xấp xỉ"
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
    <li>Bảng Q lưu riêng từng trạng thái chính xác, nên chỉ cần dời 1 chấm mồi là thành trạng thái mới hoàn toàn.</li>
    <li>Số trạng thái quá lớn: không đủ bộ nhớ để lưu hết bảng Q, cũng không thể đi thử từng trạng thái khi huấn luyện.</li>
  </ul>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 16–17.

Lời dẫn:
"Trên Pacman, giả sử tác tử vừa học được rằng trạng thái bên trái rất nguy hiểm vì có ma kề sát. Nhưng chỉ cần dời một chấm mồi ở góc dưới sang góc trên (bàn 2), hoặc đổi nhẹ vị trí tường và Pacman (bàn 3), bảng Q coi đó là trạng thái chưa từng gặp và hoàn toàn không biết gì.
Hơn nữa, một bàn game thực có quá nhiều cấu hình để lưu hết vào bộ nhớ hay trải nghiệm hết. Ta không thể học thuộc từng bức ảnh bàn cờ, mà phải rút ra các tính chất chung để khái quát hóa."
-->

---
layout: default
title: "Biểu diễn trạng thái bằng đặc trưng (Features)"
section: "Phần 2 · Q-Learning xấp xỉ"
---

<div class="fit-two-col" style="margin-top: 22px; align-items: start;">
  <div>
    <div class="fit-col-heading">Biểu diễn bằng vector số thực</div>
    <p style="font-size: 23px !important; margin-bottom: 14px;">
      Thay vì mã hóa cả bức ảnh bàn cờ, ta mô tả trạng thái (hoặc cặp <em>(s, a)</em>) qua vài đặc trưng <strong>f<sub>i</sub></strong> nắm bắt bản chất tình huống:
    </p>
    <ul>
      <li>Khoảng cách tới con ma gần nhất</li>
      <li>Khoảng cách tới chấm mồi gần nhất</li>
      <li>Số lượng ma đang áp sát</li>
      <li>Đang đi vào ngõ cụt (0 hoặc 1)</li>
    </ul>
  </div>

  <div class="fit-col-ruled">
    <div class="fit-col-heading">Thước đo khái quát hóa</div>
    <div style="padding: 14px 18px; background: #F0F4F8; border-left: 3px solid #004B8D; margin-bottom: 18px;" class="fit-num">
      <div style="font-size: 21px; font-weight: 700; color: #004B8D;">Ví dụ đặc trưng hành động (s, a):</div>
      <div style="font-size: 21px; margin-top: 6px;">f₁(s, a) = 1 / (1 + khoảng cách tới mồi)</div>
      <div style="font-size: 21px; margin-top: 4px;">f₂(s, a) = 1 / (1 + khoảng cách tới ma)</div>
    </div>
    <div class="fit-cue" style="margin-top: 0;">
      <strong>Câu hỏi nhanh:</strong> Nếu đặt một đặc trưng kiểu “đúng hệt bàn cờ hiện tại” (0/1) thì sao? → Nó lại quay về học thuộc như bảng Q, mất khả năng khái quát.
    </div>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 21.

Lời dẫn:
"Cách giải quyết kinh điển của học máy là dùng Đặc trưng (Features). Thay vì nhớ từng tọa độ tuyệt đối trên bản đồ, ta tóm tắt tình huống thành vài con số: khoảng cách tới ma gần nhất, khoảng cách tới mồi gần nhất, hay việc hướng đi đó có đâm vào ngõ cụt không.
Hãy để ý câu hỏi ở góc dưới: nếu ta cố tình đặt đặc trưng là 'có đúng hệt cấu hình bàn cờ X hay không', ta chẳng khái quát được gì mà lại biến về bảng Q cũ. Vậy đặc trưng tốt sẽ được ghép thành hàm Q như thế nào?"
-->

---
layout: default
title: "Hàm Q tuyến tính: Ưu điểm và đánh đổi"
section: "Phần 2 · Q-Learning xấp xỉ"
---

<div class="fit-formula-row" style="padding: 6px 0 12px 0; margin-bottom: 16px;">

$$Q(s, a) = w_0 f_0(s,a) + w_1 f_1(s,a) + w_2 f_2(s,a) = \sum_i {\color{#004B8D} w_i} f_i(s,a)$$

</div>

<div class="fit-sym-grid" style="gap: 12px 40px;">
  <div class="fit-sym-item"><span class="fit-sym-key">f₀(s, a) = 1</span><span>Đặc trưng nền (bias)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">f₁(s, a)</span><span>Độ gần mồi (sát mồi → f₁ lớn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">f₂(s, a)</span><span>Độ gần ma (sát ma → f₂ lớn)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">wᵢ</span><span>Trọng số chung dùng lại cho mọi bản đồ</span></div>
</div>

<div class="fit-two-col" style="margin-top: 18px; padding-top: 12px; border-top: 1px solid #E4E4E7;">
  <div style="font-size: 21px; line-height: 1.45;">
    <strong style="color: #004B8D;">Ưu điểm:</strong> Toàn bộ kinh nghiệm được nén gọn vào vài con số w (ví dụ w₁ &gt; 0 thích mồi, w₂ &lt; 0 sợ ma).
  </div>
  <div class="fit-col-ruled" style="font-size: 21px; line-height: 1.45;">
    <strong style="color: #9E2A2B;">Đánh đổi:</strong> Hai trạng thái có giá trị thật rất khác nhau vẫn bị chấm cùng điểm Q nếu trùng đặc trưng.
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 22.

Lời dẫn:
"Ta ghép các đặc trưng thành một hàm Q tuyến tính: tổng có trọng số Σ w_i f_i(s, a).
Ưu điểm cực lớn là thay vì học hàng triệu ô trong bảng, tác tử chỉ cần học vài trọng số w dùng chung cho mọi bản đồ.
Tuy nhiên luôn có sự đánh đổi: nếu hai tình huống thực tế khác nhau (ví dụ một đường mở và một ngõ cụt) lại cho ra cùng giá trị f₁, f₂, hàm Q sẽ nhìn hai tình huống đó y hệt nhau — lát nữa trên demo ta sẽ thấy rõ điều này."
-->

---
layout: default
title: "Cập nhật trọng số w trong Q-Learning xấp xỉ"
section: "Phần 2 · Q-Learning xấp xỉ"
---

<div class="fit-formula-row" style="padding: 6px 0 14px 0; margin-bottom: 18px;">

$$\delta = \big(r + \gamma \max_{a'} Q(s', a')\big) - Q(s, a)$$

$$Q(s, a) \leftarrow Q(s, a) + {\color{#004B8D}\alpha}\,\delta \qquad\Longrightarrow\qquad w_i \leftarrow w_i + {\color{#004B8D}\alpha} \cdot \delta \cdot f_i(s, a)$$

</div>

<div class="fit-sym-list">
  <div class="fit-sym-item"><span class="fit-sym-key">Sai số δ</span><span>Dương nếu kết quả tốt hơn dự đoán, âm nếu tệ hơn dự đoán</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">fᵢ(s, a)</span><span>Quy trách nhiệm theo đặc trưng đang bật (nếu fᵢ = 0 thì wᵢ giữ nguyên)</span></div>
  <div class="fit-sym-item"><span class="fit-sym-key">Sửa đồng thời</span><span>Dùng chung một δ để cập nhật cả vector trọng số w sau mỗi bước</span></div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 23.

Lời dẫn:
"Làm thế nào để học bộ trọng số w từ từng bước trải nghiệm?
Ta vẫn tính sai số dự đoán δ như Q-Learning dạng bảng. Nhưng thay vì sửa riêng một ô Q(s, a), ta cập nhật đồng thời mọi trọng số w_i tỷ lệ thuận với giá trị đặc trưng f_i(s, a) của nó.
Trực giác rất tự nhiên: nếu gặp chuyện xấu bất ngờ (δ âm), những đặc trưng nào đang bật mạnh trong tình huống đó sẽ bị phạt giảm trọng số, nhờ thế tác tử tự tránh mọi tình huống khác có cùng đặc trưng đó."
-->

---
layout: default
title: "Ví dụ từng bước: Tình huống “Bị ma bắt”"
section: "Phần 2 · Q-Learning xấp xỉ"
---

<ApproxQWalkthrough />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 2.5 phút · Nguồn: Công thức L11 trang 23 (Ví dụ số minh họa).

Lời dẫn:
"Hãy chạy thử một bước cập nhật trọng số trong tình huống 'Bị ma bắt':
Lúc đầu w = (1, 2, −0.5). Khi Pacman ở sát ma (f₂ = 2) và không ở gần mồi (f₁ = 0), dự đoán cũ Q = 0, nhưng vừa đi bị ma bắt r = −10.
(Bấm nút chính 3 lần liên tiếp để đi qua từng bước)
- Bước 1 (Tính sai số δ): δ = −10 − 0 = −10.
- Bước 2 (Sửa đồng thời w): w₁ có f₁ = 0 nên giữ nguyên bằng 2; w₂ có f₂ = 2 nên tụt mạnh từ −0.5 xuống −2.5.
- Bước 3 (Kiểm tra Q mới): Q tại f = (1, 0, 2) tụt xuống −5.0 và tự động áp dụng cho mọi bản đồ gặp ma về sau."
-->

---
layout: default
title: "Demo Mini-Pacman: Khái quát sang bản đồ mới"
section: "Phần 2 · Demo Pacman"
---

<ApproxPacmanDemo />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 3.0 phút · Nguồn: Ý tưởng Pacman L11 trang 17, 22–24 (Demo Mini-Pacman).

Lời dẫn:
"Đây là mô phỏng Mini-Pacman đo trực tiếp hai tia khoảng cách tới Mồi (xanh lá) và tới Ma (đỏ):
1. Ta đang đứng ở 'Bản đồ 2 (Mới)' chưa từng gặp bao giờ. Bảng Q truyền thống hoàn toàn mù tịt ('?'), nhưng Q xấp xỉ chỉ cần nhìn f₁, f₂ là biết hướng Lên sát ma có Q = −3.70 nên né sang Trái và ăn mồi an toàn (bấm 'Tự đi').
2. Bấm nhanh nút 'Thử w₂ = 0 (hết sợ ma)': Pacman lập tức lao thẳng vào ma.
3. Chuyển sang tab 'Hạn chế: Ngõ cụt' và di chuột vào hàng Lên / Xuống: cả hai hướng có độ dài tia tới Mồi và Ma bằng hệt nhau (f₁ = 0.25, f₂ = 0.25) nên chấm điểm Q bằng nhau! Nếu thiếu đặc trưng nhận biết tường ngõ cụt, tác tử không phân biệt được hai hướng này."
-->

---
layout: default
title: "Cơ sở toán học: Giảm sai số bình phương"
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
    <p style="font-size: 22px !important; color: #52525B !important; line-height: 1.45 !important;">
      Quy tắc cập nhật <em>w</em> chính là một bước giảm đạo hàm (gradient descent) trực tuyến trên hàm mất mát bình phương.
    </p>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 26–29.

Lời dẫn:
"Quy tắc sửa trọng số w_i ← w_i + α · δ · f_i không phải phỏng đoán cảm tính, mà xuất phát trực tiếp từ bài toán hồi quy bình phương tối thiểu (Least Squares).
Xét hàm mất mát L(w) = 1/2 (y − Q)². Khi lấy đạo hàm riêng theo từng w_i, theo quy tắc dây chuyền ta thu được −(y − Q) f_i. Bước đi ngược chiều đạo hàm với cỡ bước α cho ra đúng công thức cập nhật của Q-Learning xấp xỉ."
-->

---
layout: default
title: "Thiếu đặc trưng và quá khớp (Overfitting)"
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
      <text x="395" y="160" text-anchor="end" fill="#9E2A2B" style="font-size: 19px; font-weight: 700;">Quá khớp (nhiều bậc)</text>
      <text x="395" y="42" text-anchor="end" fill="#004B8D" style="font-size: 19px; font-weight: 700;">Mô hình gọn</text>
    </svg>
  </div>
  <div class="fit-col-ruled">
    <ul>
      <li><strong>Thiếu đặc trưng</strong>: như ví dụ Ngõ cụt vừa xem, mô hình không phân biệt được tình huống khác bản chất.</li>
      <li><strong>Thừa đặc trưng</strong>: đường dự đoán uốn lượn khớp nhiễu trên mẫu cũ, nhưng sai lệch khi sang bản đồ mới.</li>
      <li>Cần chọn bộ đặc trưng gọn và có ý nghĩa thật sự.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: L11 trang 30.

Lời dẫn:
"Trong demo Ngõ cụt vừa rồi, ta thấy hậu quả của việc thiếu đặc trưng. Nhưng nếu thấy vậy mà nhồi hàng loạt đặc trưng chi tiết thái quá thì sao?
Mô hình sẽ bị quá khớp (overfitting) — giống đường nét đứt bám sát từng nhiễu trên dữ liệu đã gặp, nhưng dự đoán tệ hại khi sang bản đồ mới. Vì vậy luôn cần giới hạn ở một bộ đặc trưng gọn và thật sự có ý nghĩa."
-->

---
layout: default
title: "Mở rộng: Tìm kiếm chính sách (Policy Search)"
section: "Phần 2 · Mở rộng"
---

<div class="fit-two-col" style="margin-top: 20px; align-items: center;">
  <div>
    <svg viewBox="0 0 500 230" style="width: 100%; height: 230px;">
      <rect x="10" y="14" width="480" height="92" rx="3" fill="#F8F9FA" stroke="#71717A" stroke-width="1.5" />
      <text x="28" y="46" fill="#52525B" style="font-size: 20px; font-weight: 700;">Q-Learning (Modeling): đoán sát số điểm</text>
      <text x="28" y="78" fill="#18181B" style="font-size: 19px;">Thật: (10, 4) · Đoán: (9.8, 4.1) → chọn đúng</text>
      <rect x="10" y="124" width="480" height="92" rx="3" fill="#F0F4F8" stroke="#004B8D" stroke-width="2" />
      <text x="28" y="156" fill="#004B8D" style="font-size: 20px; font-weight: 700;">Policy Search (Ordering): đúng thứ tự là đủ</text>
      <text x="28" y="188" fill="#18181B" style="font-size: 19px;">Đoán: (2.0, 0.5) → lệch số nhưng vẫn xếp A &gt; B</text>
    </svg>
  </div>

  <div class="fit-col-ruled">
    <div class="fit-col-heading">Ý tưởng và hai khó khăn</div>
    <ul>
      <li>Khởi đầu từ một bộ trọng số <em>w</em> khả quan rồi nhích từng <em>wᵢ</em>, giữ lại bộ có tổng thưởng cao hơn.</li>
      <li><strong>Khó 1:</strong> Phải chạy nhiều ván mẫu mới biết chính sách có thật sự tốt hơn không.</li>
      <li><strong>Khó 2:</strong> Chậm và khó dò khi có quá nhiều tham số.</li>
    </ul>
  </div>
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.5 phút · Nguồn: L11 trang 31–33.

Lời dẫn:
"Cuối cùng là một góc nhìn mở rộng trong CS188 gọi là Policy Search.
Thực ra để thắng game, ta không cần Q(s, a) đoán khớp y hệt từng con số phần thưởng; miễn nó xếp đúng hành động tốt nhất lên vị trí số 1 (đúng thứ tự) là đủ.
Policy Search nhích trực tiếp từng trọng số w rồi chạy thử vài lượt để giữ bộ cho điểm cao hơn. Tuy nhiên cách này vấp phải hai khó khăn lớn: cần rất nhiều ván thử để đánh giá chính xác sự cải thiện, và trở nên kém hiệu quả nếu số trọng số quá lớn."
-->

---
layout: default
title: "Toàn cảnh: Cây kỹ năng Học tăng cường đã mở khóa"
section: "Tổng kết"
---

<RLSkillTree stage="complete" />

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: Tổng hợp L10–L11.

Lời dẫn:
"Nhìn lại toàn bộ cây kỹ năng từ đầu buổi tới giờ, cả 9 mắt xích đều đã mở khóa và nối liền mạch với nhau:
Từ vòng lặp (s, a, r, s'), ta học đánh giá không mô hình từng bước bằng TD Learning, chuyển sang tự chọn hành động với Q-Learning, giải quyết bài toán chọn bước khi học bằng ε-Greedy và f(u, n) để giảm Regret, rồi khái quát hóa sang bản đồ triệu trạng thái bằng Q-Learning xấp xỉ và Policy Search.
Thầy/cô và các bạn có thể bấm vào bất kỳ ô nào trên cây để xem lại tóm tắt nhanh."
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
      <th>Cần bảng T, R?</th>
      <th>Khái quát bàn mới?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Model-Based</strong></td>
      <td>Ước lượng bảng T, R rồi giải MDP</td>
      <td>Tự ước lượng</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>Direct Evaluation</strong></td>
      <td>V<sup>π</sup>(s) từ tổng thưởng cuối lượt</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>TD Learning</strong></td>
      <td>V<sup>π</sup>(s) cập nhật từng bước (bootstrapping)</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong>Q-Learning (bảng)</strong></td>
      <td>Bảng giá trị tối ưu Q(s, a)</td>
      <td>Không</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><strong style="color: #004B8D;">Q-Learning xấp xỉ</strong></td>
      <td>Vector trọng số chung <strong>w</strong> qua đặc trưng f<sub>i</sub></td>
      <td>Không</td>
      <td><strong style="color: #004B8D;">Có</strong></td>
    </tr>
  </tbody>
</table>

<div class="fit-cue" style="margin-top: 16px;">
  <strong>Policy Search</strong> là nhánh mở rộng cùng dùng vector trọng số <strong>w</strong>, nhưng tối ưu trực tiếp theo tổng thưởng cả ván thay vì giảm sai số dự đoán của Q.
</div>

<!--
Người trình bày: Nguyễn Lê Minh Quân · Thời lượng: 1.0 phút · Nguồn: Tổng hợp L10–L11.

Lời dẫn:
"Bảng đối chiếu 5 phương pháp này giúp lớp chốt lại bức tranh tổng thể: từ Model-Based cần ước lượng T, R; chuyển sang Direct Evaluation và TD Learning bỏ T, R nhưng chỉ đánh giá chính sách cố định; sang Q-Learning dạng bảng để tự chọn hành động tối ưu; và cuối cùng là Q-Learning xấp xỉ (cùng nhánh Policy Search) dùng vector trọng số chung w để khái quát hóa sang bản đồ mới."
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
-->
