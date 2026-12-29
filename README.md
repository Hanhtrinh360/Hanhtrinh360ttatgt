# Hành trình 360° – Cổng giáo dục an toàn giao thông

Web học an toàn giao thông cho học sinh 12–18 tuổi và giáo viên, gồm:

- **Quiz tình huống**: tự học 20 câu, có lời giải sau mỗi câu.
- **Phòng thi trực tuyến**: giáo viên hoặc học sinh tạo phòng, mọi người vào bằng mã 6 số hoặc mã QR, có xếp hạng và nút thoát phòng.
- **Luyện tập cá nhân**: phòng chờ → 20 câu ngẫu nhiên (đổi mỗi lượt), âm thanh đúng/sai, nút thoát phòng.
- **Cẩm nang**: 2 mục – biển báo (105 biển, bản nháp chờ duyệt) và tra cứu hành vi vi phạm, mức phạt (134 hành vi theo Nghị định 168/2024/NĐ-CP đã sửa đổi).
- **Trợ lý tra cứu**: bong bóng chat, mở nhỏ hoặc mở rộng thành một màn; AI trả lời theo nguyên văn luật, nghị định trong content/van-ban, ngoài phạm vi thì từ chối (cách bật: docs/TRO-LY-AI.md). Chưa bật, AI lỗi hoặc hết lượt thì tự tra cứu trong cẩm nang.

Giao diện dựng theo file Figma "Untitled" (trang **Page 1** và **Components**).

## Chạy trên máy

Cần cài [Node.js](https://nodejs.org) bản 20 trở lên.

```bash
npm install          # cài thư viện (một lần)
npm run dev          # chạy thử, mở http://localhost:5173
npm test             # kiểm tra cách tính điểm, chọn câu hỏi, trợ lý tra cứu
npm run build        # tạo bản web hoàn chỉnh trong thư mục dist/
```

Chưa cấu hình Firebase thì mọi chức năng vẫn chạy. Riêng phòng thi dùng **chế độ thử**: chỉ hoạt động giữa các tab trên cùng một trình duyệt.

## Đưa lên mạng

Làm theo [docs/FIREBASE.md](docs/FIREBASE.md): tạo dự án Firebase, điền cấu hình vào `.env.local`, rồi chạy `npm run deploy`.

## Xem web qua GitHub Pages (tùy chọn)

Kho đã có sẵn `.github/workflows/github-pages.yml`: mỗi lần đưa code mới lên nhánh `main`, GitHub tự dựng web và đưa lên địa chỉ `https://<tài-khoản>.github.io/<tên-kho>/`.

- Bật một lần: **Settings → Pages → Source: GitHub Actions**.
- Với tài khoản GitHub miễn phí, kho phải để **Public** thì mới dùng được GitHub Pages (kho Private cần gói trả phí).
- Mặc định dựng bản chạy thử: ẩn logo, tên đơn vị, thông tin tác giả. Đổi `VITE_AN_THONG_TIN_DON_VI` trong file trên thành `'0'` để hiện đầy đủ.
- Phòng thi trên GitHub Pages chỉ chạy chế độ thử (một trình duyệt) cho đến khi cấu hình Firebase.

## Tài liệu bàn giao

| Tài liệu | Nội dung |
| --- | --- |
| [docs/BAN-GIAO.md](docs/BAN-GIAO.md) | Danh sách bàn giao, tài khoản, việc còn chờ |
| [docs/CAU-TRUC.md](docs/CAU-TRUC.md) | Cấu trúc thư mục, component code ↔ component Figma, các màn |
| [docs/NOI-DUNG.md](docs/NOI-DUNG.md) | Cách sửa câu hỏi, cẩm nang, biển báo, thông tin chân trang |
| [docs/CHAM-DIEM.md](docs/CHAM-DIEM.md) | Cách tính điểm, chọn câu hỏi, xếp loại, luồng phòng thi |
| [docs/FIREBASE.md](docs/FIREBASE.md) | Cài Firebase để thi nhiều máy và đưa web lên mạng |
| [docs/KIEM-TRA-THIET-KE.md](docs/KIEM-TRA-THIET-KE.md) | So sánh web với thiết kế Figma, các điểm khác có chủ đích |

## Công nghệ

React 18 + TypeScript + Vite, CSS Modules, Firebase (Firestore, Authentication, Hosting), lucide-react (biểu tượng), qrcode (mã QR), Inter (phông chữ, gói kèm, không cần mạng).
