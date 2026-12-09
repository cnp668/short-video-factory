# Hướng Dẫn Thực Hiện Video Theo Mẫu `sample/Instagram.mp4` (HyperFrames Pipeline)

Tài liệu này hướng dẫn cách tái tạo phong cách motion graphics của `sample/Instagram.mp4` bằng **HyperFrames** (`HTML + CSS + SVG + GSAP` → render MP4 qua headless Chrome + `ffmpeg`) và áp dụng cho các video của **Confit Terminal** (`terminal.confit.finance`).

---

## 1. Công Thức Phong Cách Của Video Mẫu (`sample/Instagram.mp4`)

1. **Khung hình & Thời lượng**:
   - Dọc `1080x1920` (`9:16`), 30fps hoặc 60fps.
   - Độ dài lý tưởng: **30–60 giây** (linh hoạt lên đến 60s tùy độ sâu kịch bản, không bó quá sát mức 35–40s), chia thành **6–10 beat (shot)**, mỗi beat 3–6 giây.
   - Nhịp chuyển động dày: cứ **0.5–1.5 giây** có một micro-event (vẽ chart, pop badge, đổi số, wipe, flip) — không có frame chết.

2. **Visual Design System (Phong cách Quant / Editorial Paper)**:
   - **Nền**: Giấy màu kem ngã vàng ấm (`#F4F2E8` / `#F3F0E4`), **không cần kẻ ô** (clean warm paper, có thể thêm noise/grain cực nhẹ `opacity: 0.03` cho cảm giác giấy in).
   - **Màu sắc**:
     - Ink chính / Viền: `#1A1A1A` (`2px–3px` solid).
     - Tăng / Bid / Positive: Xanh sage `#A3C1AD`.
     - Giảm / Ask / Điểm nhấn / Cảnh báo: Đỏ terracotta `#C84B31`.
     - Nền thẻ / Pill: Be nhạt `#E8E6DF`.
   - **Typography**:
     - Tiêu đề hook & khái niệm: **Editorial Serif** (`Georgia`, `Playfair Display`, hoặc `Instrument Serif`).
     - Số liệu, giá, ticker, badge: **Monospace** (`JetBrains Mono`, `IBM Plex Mono`).

3. **Lồng Ghép & Chuyển Cảnh UI Confit Terminal (Nền Đen) Trên Nền Giấy Vàng**:
   Vì `terminal.confit.finance` có giao diện **Dark Mode (`nền đen`)**, để ghép vào nền giấy `#F4F2E8` mà không bị "lạc quẻ" hay gắt mắt, áp dụng 4 kỹ thuật sau:
   - **Khung Neo-Brutalist (Cầu nối thị giác)**: Bọc screenshot/video Confit UI trong khung bo góc có viền đen đậm và bóng cứng:
     ```css
     .confit-frame {
       border: 2.5px solid #1A1A1A;
       border-radius: 16px;
       box-shadow: 6px 6px 0 #1A1A1A;
       overflow: hidden;
       background: #0B0E11;
     }
     ```
     Đường viền `#1A1A1A` đóng vai trò vùng đệm tự nhiên giữa nền giấy vàng và UI đen.
   - **Chia bố cục Split-Card (35% Giấy trên / 65% UI đen dưới)**: Giữ tiêu đề Serif + badge khái niệm ở phần giấy phía trên, phần dưới là khung `.confit-frame` trượt lên (`translateY`) kèm các mũi tên/vòng tròn `#C84B31` (terracotta) chỉ thẳng vào vùng dữ liệu trên UI đen.
   - **Chuyển cảnh Kính lúp / Iris Reveal (`clip-path: circle(...)`)**: Khi đang giải thích sơ đồ trên giấy, đặt một vòng tròn kính lúp phóng to dần (`clip-path: circle(0% -> 100%)`) để mở ra màn hình Confit Terminal bên trong.
   - **Chuyển nền nhẹ nhàng & Zoom-in chi tiết ứng dụng Trade**:
     - Thay vì cắt cảnh gắt giữa nền giấy (`#F4F2E8`) và UI đen (`#0B0E11`), dùng chuyển cảnh mượt `0.4s–0.6s` (`power2.inOut` cross-fade / soft iris / slide-up êm), sau đó **zoom-in (`scale: 1 → 1.8–2.4`)** vào đúng 1 con số hoặc chỉ báo nhỏ trên Confit Terminal (làm mờ nhẹ vùng xung quanh `opacity: 0.25` hoặc đóng khung terracotta `#C84B31`) để giải thích rõ: *"Số liệu này dùng để vào lệnh/lọc kèo như thế nào?"*.
   - **Simulate Candlestick Chart theo style `sample` (Minh họa kết quả Trade thành công)**:
     - Sau khi giải thích cách ứng dụng số liệu trên Confit UI, chuyển mượt về nền giấy vàng và **vẽ mô phỏng (simulate) biểu đồ nến** đúng phong cách Shot 01 của `sample/Instagram.mp4`:
       - Hệ trục `L` tối giản (`2px solid #1A1A1A`).
       - **Nến tăng (Bullish)**: thân rỗng (`fill: #FFFFFF` hoặc `#F4F2E8`), viền & râu nến `#1A1A1A` (`1.5px–2px`).
       - **Nến giảm (Bearish)**: thân đặc (`fill: #1A1A1A`), râu `#1A1A1A`.
       - **Volume histogram bên dưới**: cột xanh sage `#A3C1AD` (nến tăng) và đỏ terracotta `#C84B31` (nến giảm), viền `#1A1A1A`.
       - **Kịch bản mô phỏng lệnh thắng**: Vẽ nến chạy tuần tự từ trái sang phải (`stagger: 0.06s`), ghim đường đứt nét **Entry**, **SL** (`#C84B31`), **TP** (`#A3C1AD`), đến khi giá chạm TP thì pop badge kết quả thành công (vd: `TP Hit ✓`, `+2.4R`, hoặc đường equity tăng).

4. **Xử Lý Âm Thanh, Voiceover (Edge-TTS Free) & SFX (`wyzowl/sfx-kit`)**:
   - **Quy trình Audio-First với Edge-TTS (Miễn phí, xuất sẵn `.mp3` + `.srt`)**:
     1. Chốt kịch bản VO → chạy `edge-tts` (đã cài sẵn) để tạo giọng đọc nam tự nhiên + file phụ đề timestamp `.srt`:
        ```powershell
        edge-tts --voice en-US-AndrewNeural --rate=+5% --file script.txt --write-media assets/vo.mp3 --write-subtitles assets/vo.srt
        ```
        *(Các giọng nam tiếng Anh hay cho quant/finance: `en-US-AndrewNeural`, `en-US-BrianNeural`, `en-US-GuyNeural`).*
     2. Đọc timestamp từ `assets/vo.srt` (hoặc `ffprobe`) để gán chính xác `data-start` và `data-duration` cho từng `<section class="clip">` trong HyperFrames.
   - **Tactile Micro-SFX từ `shared/sfx-kit/` (`https://github.com/wyzowl/sfx-kit` — CC0 1.0)**:
     - Đã tải sẵn bộ 320 file WAV (48kHz/24-bit) kèm `shared/sfx-kit/sounds.json` (chứa metadata độ dài, peak & sync points để AI tự chọn và căn frame chuẩn):
       - `click`: khi có con trỏ click thật trên UI Confit.
       - `whoosh`: khi chuyển cảnh hoặc card lớn trượt nhanh.
       - `tick`: khi chữ/số chạy từng bước.
       - `pop`: khi badge, chip hoặc nến/block hạ cánh.
       - `riser` + `impact`: dùng 1 lần duy nhất ở điểm payoff (`TP Hit ✓`).
     - **Contract bắt buộc của HyperFrames**: Mọi thẻ `<audio>` **phải có `id` riêng** (nếu thiếu `id` sẽ bị bỏ khỏi bản mix), không dùng `crossorigin`, và đặt peak của SFX trễ hơn hình ảnh **1 frame** (`npx hyperframes audio <file> --json` để kiểm tra đỉnh âm).
   - **Nhạc nền (BGM) & Cân bằng âm lượng**:
     - Video mẫu `sample/Instagram.mp4` **không dùng BGM** để giữ tối đa độ sắc nét của VO + SFX. Nếu thêm BGM dưới giọng nói, giữ `volume` khoảng `0.14`.
     - Chuẩn hóa âm lượng social (`-16` đến `-14 LUFS`, peak `<= -1 dBTP`) bằng `npx hyperframes normalize-audio`, sau đó kiểm tra file render cuối cùng bằng `npx hyperframes audio output/final.mp4 --json`.

---

## 2. Chuẩn Bị Môi Trường HyperFrames

> **Lưu ý**: Hiện tại máy cần có `ffmpeg` trong `PATH` và skill/CLI của HyperFrames.

```powershell
# 1. Kiểm tra Node.js & FFmpeg
node -v
ffmpeg -version   # Nếu chưa có: winget install Gyan.FFmpeg

# 2. Cài đặt skill HyperFrames cho AI Agent (tùy chọn nếu dùng CLI agent)
npx skills add heygen-com/hyperframes

# 3. Khởi tạo project HyperFrames trong thư mục output/ của từng video
npx hyperframes init
```

---

## 3. Quy Trình 6 Bước Tạo 1 Video Cho Confit Terminal

### Bước 1: Chuẩn bị thư mục theo cấu trúc chuẩn
Mỗi video nằm trong 1 thư mục riêng (giống cấu trúc của `idea/`):
```text
<ten-video>/
├── <ten-video>.md    # Idea, hook, script VO, storyboard từng shot
├── assets/           # Screenshot/recording từ Confit Terminal + SVG/icon/SFX/VO
├── temp/             # Toàn bộ source HTML/CSS/JS HyperFrames, ảnh review, file tạm FFmpeg
└── output/           # CHỈ chứa file .mp4 thành phẩm (<ten-video>-v1.mp4, v2...)
```

### Bước 2: Viết Idea & Storyboard (`<ten-video>.md`)
- Chọn 1 màn hình mục tiêu của `terminal.confit.finance`:
  - `market` (mục tiêu: **10 video**)
  - `analyse` (mục tiêu: **20–30 video**)
  - `radar` (mục tiêu: **20 video**)
  - `strategy` (mục tiêu: **10 video**)
- Chia script thành **6–8 shot** theo công thức của `sample/video/timeline.md`:
  - **Shot 1 (Hook 0–4s)**: Con số/insight gây sốc hoặc câu hỏi trực diện + chart/gauge.
  - **Shot 2–3 (Context & Focus)**: Giải thích khái niệm / zoom vào vùng dữ liệu trên Confit Terminal.
  - **Shot 4–6 (Mechanics & Proof)**: Minh họa cơ chế bằng block/chart động + ảnh/clip capture từ Confit Terminal.
  - **Shot 7–8 (Nuance & CTA)**: Điểm mấu chốt (explains vs predicts, risk/edge) + kết nối về `terminal.confit.finance`.

### Bước 3: Thu thập `assets/` (Internet + Capture Confit Terminal)
- **Resource ngoài (research từ internet)**:
  - Icon SVG phẳng (Lucide/Heroicons/custom SVG), SFX (`pop`, `tick`, `whoosh`, `thud`), font (`Playfair Display`, `JetBrains Mono`), dữ liệu mẫu.
- **Capture trực tiếp từ Web App / Product UI (Full-Resolution Rule)**:
  - Mở URL sản phẩm (theo cấu hình riêng trong `AGENTS.md` của từng project).
  - **Tránh ảnh bị downscale gây mờ khi zoom-in**: Tool screenshot mặc định của Browser Agent tự resize ảnh dài/rộng về tối đa `1024px` (vd `1920×2200` thành `894×1024px`), nếu zoom `2x–2.6x` trong HyperFrames sẽ bị vỡ nét. Chọn 1 trong 2 cách chuẩn nét:
    1. **Ưu tiên CLI/Script (`1920×1080+` gốc)**: Dùng `npx hyperframes capture <url> --json` hoặc chạy Playwright/Headless Chrome set `viewport: { width: 1920, height: 1080 }` + `deviceScaleFactor: 2` xuất PNG nguyên bản vào `assets/`.
    2. **Browser Agent**: Set viewport desktop `>= 1920×1080` (`100%` zoom) giữ layout 2 cột, sau đó zoom trình duyệt (`150%–200%`) hoặc chụp **riêng từng panel** (mỗi panel 1 ảnh `~1024px` sắc nét).
  - **Verification Gate**: Kiểm tra kích thước file ảnh trên ổ đĩa (`Width >= 1920px` cho ảnh toàn màn hình, hoặc `>= 1000px` cho ảnh crop từng panel) trước khi đưa vào `temp/`.
- **Capture Android khổ dọc 9:16**: Có thể dùng [`RoutineMiku/apkstart`](https://github.com/RoutineMiku/apkstart) để chạy ứng dụng Android dạng cửa sổ độc lập trên Windows và chụp/quay trực tiếp khổ `9:16`.
  - *Mẹo kết hợp với phong cách `sample`*: Đặt screenshot Confit Terminal vào trong khung mockup bo góc (`border: 2.5px solid #1A1A1A; border-radius: 16px; box-shadow: 6px 6px 0 #1A1A1A`) trên nền giấy vàng, hoặc dùng kính lúp / highlight box để zoom vào đúng vùng chỉ báo đang nói.

### Bước 4: Code Video Bằng HyperFrames trong `temp/` (`temp/index.html`)
Sử dụng HTML + CSS + SVG + GSAP với các thuộc tính timeline của HyperFrames:
- `data-composition-id`, `data-width="1080"`, `data-height="1920"` trên container `#stage`.
- `data-start="..."` (giây tuyệt đối hoặc tương đối theo `id`, ví dụ `shot1 - 0.3`).
- `data-duration="..."` (thời lượng tồn tại của clip/layer).
- `data-track-index="..."` (phân tầng track tránh đè layer).

```html
<div id="stage" data-composition-id="confit-video" data-width="1080" data-height="1920">
  <!-- Nền graph-paper xuyên suốt -->
  <div class="grid-bg" data-start="0" data-duration="35" data-track-index="0"></div>

  <!-- Shot 1: Hook -->
  <section id="shot1" class="clip" data-start="0" data-duration="4.5" data-track-index="1">
    <!-- SVG chart + circular gauge -->
  </section>

  <!-- Shot 2: Tiếp nối theo ID -->
  <section id="shot2" class="clip" data-start="shot1" data-duration="5" data-track-index="1">
    <!-- Confit Terminal capture + callout -->
  </section>
</div>
```

### Bước 5: Vòng Lặp Visual QA Harness (`.agents/skills/video-qa-harness`, Bắt Buộc)
1. **Kiểm tra ảnh capture gốc trong `assets/`**: Đảm bảo không có chart/sparkline tràn viền hay layout bị vỡ trước khi đưa vào `temp/`.
2. Kiểm tra tĩnh & runtime:
   ```powershell
   npx hyperframes check --json
   ```
3. Xuất snapshot keyframe từng shot ra `temp/review/` (`npx hyperframes snapshot --review`) và **kiểm tra trực quan từng ảnh bằng `read_file`** theo 5 tiêu chí:
   - **Safe Area**: Tiêu đề/chữ không bị cắt ở mép trên/dưới (`80%` title-safe).
   - **Zero Occlusion**: Nến, cột, vòng cung gauge, callout badge không đè lên label/header bảng.
   - **No Chart Overflow**: Mọi sparkline/SVG nằm gọn trong khung (`overflow: hidden`).
   - **Zoom & Highlight chính xác**: Đo tọa độ pixel thật `(x, y, w, h)` của đúng ô/chỉ số đang nói (không đoán mò), bọc khung vừa khít chỉ số đó, làm mờ nền xung quanh (`box-shadow: 0 0 0 9999px rgba(11,14,17,0.72)`) và đặt `transform-origin` đúng tâm.
4. Nếu còn sạn → sửa code trong `temp/` → chạy lại `snapshot` → kiểm tra lại cho đến khi đạt 5/5.

### Bước 6: Render MP4 Ra `output/` (Chỉ Giữ File Thành Phẩm)
```powershell
npx hyperframes render -o ../output/<ten-video>-v1.mp4
```
Kiểm tra lại file `output/<ten-video>-v1.mp4` và âm lượng bằng `npx hyperframes audio ../output/<ten-video>-v1.mp4 --json`. Thư mục `output/` chỉ chứa duy nhất các phiên bản `.mp4`.
