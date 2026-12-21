# Thư viện bài thuyết trình

Mở trực tiếp trang danh sách của bộ cần dùng. Liên kết cũ đến Introduction và Sort được chuyển hướng trên GitHub Pages, giữ nguyên ngôn ngữ và số trang.

| Bộ slide | Danh sách | CSS | JavaScript |
| --- | --- | --- | --- |
| Nghiên cứu | [research.html](research.html) | `research.css` | `js/research/` |
| Lập trình C/C++ | [ltc.html](ltc.html) | `ltc.css` | `ltc.js` |
| Cấu trúc dữ liệu & Giải thuật | [dsa.html](dsa.html) | `dsa.css` | `dsa.js` |

## Cấu trúc mã nguồn

- `presentation.js` khởi tạo bài trình chiếu, xử lý điều hướng, chuyển ngôn ngữ và công cụ vẽ. Các trang dùng chung `presentation-typography.css`.
- `js/translations.js` chứa từ điển dùng chung. `js/remote.js` xử lý Firebase và [điều khiển từ xa](remote.html).
- Các bài có công thức nạp KaTeX từ `assets/katex/` trước `js/math.js`. Giữ thứ tự các thẻ `script defer` để mở bài trực tiếp mà không cần bước biên dịch.
- `css/shared/course.css` và `js/shared/` dùng chung cho LTC và DSA. Các tệp trong `js/ltc/` và `js/dsa/` chứa nội dung và mô hình thực thi riêng của từng môn.
- `js/shared/code-slides.js` mở các đoạn mã trong `assets/code-simulation.html`. Mô phỏng dùng các bước đã mô hình hóa trong `programming-traces.js` và `algorithm-traces.js`. Khi sửa ví dụ, kiểm tra lại các dòng được tô sáng, trạng thái và đầu ra tương ứng.
- Dùng phím → để chuyển từ lý thuyết sang mô phỏng trên cùng trang. Phím ← quay lại phần giải thích. Phím cách chạy hoặc dừng, ↑ và ↓ lùi hoặc tiến một bước, C ẩn hoặc hiện mã, − và = đổi tốc độ.
- `js/research/` có một tệp cho mỗi bài nghiên cứu. `css/` chứa phông chữ, bố cục danh sách, mô phỏng và kiểu riêng cho các bài DSA.
- Ghi chú song ngữ cho [CSoNet 2026](NCS-Csonet2026-note.html) và [SOICT 2026](NCS-Soict2026-note.html) có thể mở riêng khi trình bày.
- [Bản PDF tiếng Việt của SOICT 2026](NCS-Soict2026-vi.pdf) là bản xuất tĩnh.

Thư viện được phục vụ từ cùng repo GitHub Pages tại https://khoaivn.github.io/slides/.

## Open locally

Open `research.html`, `ltc.html`, or `dsa.html` in your browser. For a local server, run `python3 -m http.server 8000` in this folder and open the desired page, for example http://localhost:8000/ltc.html.

## Publish on GitHub Pages

The existing GitHub Pages site publishes the repository root. Keep the collection lists and the slide HTML files at the root. Push changes to the configured upstream branch.

Asset paths are relative, so the decks work in a repository subpath.

## Controls

- Next / previous: arrow keys, Page Down / Page Up, or the bottom buttons
- Space: next slide (unless a button or link has focus)
- Home / End: first / last slide
- N: toggle speaker notes
- O: slide overview
- F: fullscreen
- Escape: close notes or overview
- Swipe horizontally on touch devices
- Print: use the browser dialog to print or save as PDF, landscape, with browser headers and footers disabled. Print layout is provided, but rendering can vary by browser.
- Direct links use the slide number, for example `#2`

## Content editing

- Slide content and speaker notes: the HTML file for each deck
- Shared layout and typography: `presentation-typography.css`
- Navigation: `presentation.js`. CSoNet quota example: `js/research/csonet.js`
- Suggested speaking time totals 15 minutes. Adjust this for your assigned slot.
- The title lists manuscript authors without assuming which author will present. Add a presenter name if desired.

## Source and interpretation

Source: *Streaming Algorithms for Monotone k-Submodular Maximization under Fairness Constraints*, Dung T. Pham, Tan D. Tran, Canh V. Pham, supplied 26-page manuscript. Page and section references appear in speaker notes. This is a presentation of the supplied manuscript, not confirmation of conference publication status. No conference logo or official template is implied.

- The label-allocation illustration and quota counts are illustrative examples.
- Slide 11 uses exact reported objective values only at B = 30, not reconstructed data from the plotted budget sweeps.
- Bars start at zero and share a 650-unit scale across both datasets.
- The mathematical model uses exact value-oracle access. Experiments use Monte Carlo estimates.
- Approximation is in expectation for MPFSA. Quota satisfaction holds for every execution.
- The comparison uses the common epsilon range stated in the paper. For k = 3 and epsilon = 0.1, the MPFSA guarantee is 0.3.
- The paper's experiment artifact: https://github.com/tantdhvan/OP-MPFSA

No PDF manuscript or analytics is bundled. Fonts are served from `assets/fonts/` and `assets/katex/`. Optional remote control connects to the Firebase database configured by the presenter.

## iPhone remote control

See [REMOTE-SETUP.md](REMOTE-SETUP.md) for Firebase setup and Internet control. Open the phone icon on the presentation toolbar to create a room, then open its private link on iPhone.

Remote access requires Google sign-in as the owner account. Firebase Authentication Web config is in `js/remote.js`; publish the matching `firebase.rules.json` to enforce access server-side. See REMOTE-SETUP.md for setup.

Tên file trong liên kết có thể nhập hoa/thường nhờ `404.html` tự chuyển về tên chuẩn. Ví dụ `ncs-csonet2026.html`, `NCS-CSONET2026.HTML` đều chuyển về `NCS-Csonet2026.html`; tham số và số trang sau dấu # được giữ nguyên. Cần bật JavaScript trên trình duyệt.

Các URL danh sách cũ có hậu tố `-list.html` tự chuyển đến URL mới tương ứng. Các địa chỉ khác nằm ngoài danh sách chuyển hướng sẽ hiện trang báo lỗi.
