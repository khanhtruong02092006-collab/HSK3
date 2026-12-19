# HSK 3 Master — Ứng dụng web học từ vựng tiếng Trung HSK 3

Ứng dụng web học từ vựng tiếng Trung **HSK 3 (20 bài học — 286 từ)** tối ưu cho người Việt tự học, lưu tiến độ hoàn toàn bằng `localStorage`, không cần backend.

## Tính năng chính

- **Tổng quan & Chọn bài học (Bài 1 – Bài 20)**
  - Thống kê tổng số từ đã thuộc / 286, chuỗi ngày học (streak & kỷ lục), số từ hay sai / yêu thích và điểm trắc nghiệm gần nhất.
  - Chọn học **1 bài**, **nhiều bài cùng lúc** (chọn nhanh Bài 1–5, 6–10, 11–15, 16–20, Tất cả), hoặc **Ôn tập thông minh** (từ hay sai, chưa thuộc, yêu thích).
- **Danh sách từ vựng (`Vocabulary List`)**
  - Chữ Hán cỡ lớn (font `Noto Sans SC`), nút phát âm từng từ và từng câu ví dụ (`zh-CN`).
  - Tìm kiếm theo chữ Hán, Pinyin (có dấu hoặc không dấu), nghĩa tiếng Việt hoặc từ loại.
  - Bộ lọc: Tất cả / Chưa thuộc / Đã thuộc / Yêu thích.
  - Bật/tắt ẩn hiện Pinyin hoặc Nghĩa để tự kiểm tra nhanh.
- **Flashcard 3D**
  - Hiệu ứng lật thẻ 3D mượt mà, mặt trước có tùy chọn ẩn/hiện Pinyin, mặt sau hiển thị Pinyin, từ loại, nghĩa tiếng Việt và câu ví dụ kèm phát âm.
  - Đánh giá **Chưa nhớ** (đưa lại vào hàng đợi ôn) và **Đã thuộc**, hỗ trợ xáo trộn thẻ (**Shuffle**).
  - Phím tắt bàn phím:
    - `Space`: Lật thẻ
    - `←` / `→`: Chuyển thẻ trước / tiếp
    - `1`: Chưa nhớ
    - `2`: Đã thuộc
    - `R`: Nghe phát âm
- **Trắc nghiệm (`Quiz`)**
  - 3 dạng câu hỏi: Nhìn chữ Hán → Chọn nghĩa, Nhìn nghĩa → Chọn chữ Hán, Nghe phát âm → Chọn chữ Hán đúng.
  - Phản hồi đúng/sai ngay lập tức kèm phát âm từ đúng.
  - Tổng kết điểm số và nút **Ôn lại các từ làm sai** (làm lại Quiz hoặc mở trong Flashcard).
  - Phím tắt: `1`–`4` chọn đáp án, `Enter` hoặc `Space` sang câu tiếp theo.
- **Luyện gõ (`Typing Practice`)**
  - Hiện nghĩa tiếng Việt, nút nghe gợi ý và gợi ý chữ cái đầu.
  - Chấp nhận đáp án bằng **Chữ Hán**, **Pinyin có dấu**, **Pinyin không dấu** (hỗ trợ cả `lv`/`lu`/`lǜ`), hoặc **Pinyin kèm số thanh** (ví dụ: `zhou1mo4`).
  - Phím tắt: `Enter` để kiểm tra đáp án và chuyển sang từ tiếp theo.
- **Tiện ích giao diện & dữ liệu**
  - Giao diện **Trắng – Cam** hiện đại, hỗ trợ **Light Mode / Dark Mode**, responsive trên cả máy tính và điện thoại.
  - Phát âm tiếng Trung chuẩn `zh-CN` qua Web Speech API, tùy chỉnh 4 mức tốc độ **0.7x / 1.0x / 1.25x / 1.5x**.
  - Tô màu chữ Hán & Pinyin theo **4 thanh điệu** (Thanh 1: đỏ/cam, Thanh 2: xanh lá, Thanh 3: xanh dương, Thanh 4: tím, Thanh nhẹ: xám).
  - **Xuất / Nhập tiến độ (JSON)** và **Đặt lại tiến độ (Reset)** trong mục Cài đặt.

## Công nghệ sử dụng

- **React 18** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Lucide Icons**
- **Web Speech API** (`window.speechSynthesis`)
- **localStorage**

## Cách chạy dự án

Yêu cầu: Đã cài **Node.js** (khuyến nghị bản 18+).

```bash
# Cài đặt thư viện
npm install

# Chạy môi trường phát triển (mặc định: http://localhost:5173)
npm run dev

# Build bản production
npm run build

# Xem trước bản build production
npm run preview
```

## Cấu trúc thư mục

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Flashcards.tsx      # Chế độ Flashcard 3D & phím tắt
│   │   ├── Header.tsx          # Thanh điều hướng & công tắc nhanh
│   │   ├── Overview.tsx        # Trang tổng quan & 20 thẻ bài học
│   │   ├── QuizMode.tsx        # Chế độ trắc nghiệm 3 dạng
│   │   ├── SettingsModal.tsx   # Cài đặt, Xuất/Nhập JSON & Reset
│   │   ├── ToneText.tsx        # Component tô màu 4 thanh điệu
│   │   ├── TypingPractice.tsx  # Chế độ luyện gõ
│   │   └── VocabList.tsx       # Danh sách từ vựng, tìm kiếm & lọc
│   ├── data/
│   │   ├── index.ts            # Tổng hợp dữ liệu từ vựng
│   │   ├── lessonsMeta.ts      # Tiêu đề & chủ đề 20 bài học
│   │   ├── vocabPart1.ts       # Dữ liệu Bài 1 – Bài 7
│   │   ├── vocabPart2.ts       # Dữ liệu Bài 8 – Bài 14
│   │   └── vocabPart3.ts       # Dữ liệu Bài 15 – Bài 20
│   ├── hooks/
│   │   └── useAppState.ts      # Quản lý state & đồng bộ tiến độ
│   ├── utils/
│   │   ├── pinyin.ts           # Phân tách âm tiết, thanh điệu & chấm gõ
│   │   ├── shuffle.ts          # Hàm xáo trộn dùng chung
│   │   ├── speech.ts           # Web Speech API (zh-CN)
│   │   └── storage.ts          # Đọc/ghi localStorage & tính streak
│   ├── types/
│   │   └── vocab.ts            # Định nghĩa kiểu TypeScript
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
