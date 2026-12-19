<img src="docs/logo.jpg" alt="Thợ Điện máy Xanh" height="60">

# CẬP NHẬT THÔNG TIN XE

Đọc **giấy đăng kiểm** (giấy chứng nhận kiểm định) từ link Google Drive, tách 18 trường thông tin xe và xuất Excel.
**Không dùng AI**: Google Apps Script dùng OCR của Google Drive, trang web tách trường theo nhãn in trên giấy.

| Bước | Nội dung |
|---|---|
| A. Data cần lấy | File Excel import: cột A = HÌNH ẢNH GIẤY ĐĂNG KIỂM (link Drive, hoặc tên file có gắn hyperlink) |
| B. Xử lý | Apps Script tải file → OCR (tiếng Việt) → trang web tách 18 trường |
| C. Kết quả | Excel: Biển số, Loại phương tiện, Nhãn hiệu, Số khung, Số động cơ, Mã kiểu loại, Năm SX, Niên hạn, Kích thước bao, Khoảng cách trục, Kích thước lòng thùng, KL bản thân, KL toàn bộ, KL hàng CC, KL kéo theo, Nhiên liệu, Hiệu lực đến ngày, Số seri tem KĐ |

## Cấu trúc

| Thư mục | Vai trò |
|---|---|
| `docs/` | Trang web (GitHub Pages): kéo thả Excel, xem bảng, xuất Excel |
| `docs/parser.js` | Quy tắc tách 18 trường từ chữ OCR |
| `apps-script/` | Code Google Apps Script (Web App OCR) |

## Cài đặt Apps Script (làm 1 lần)

1. Mở https://script.google.com → **Dự án mới**, đặt tên `OCR giấy đăng kiểm`.
2. Dán nội dung `apps-script/Code.gs` vào file `Code.gs`.
3. ⚙️ **Cài đặt dự án** → tích **Hiển thị tệp kê khai "appsscript.json"** → mở `appsscript.json`, dán nội dung `apps-script/appsscript.json`.
4. Trong `Code.gs`, dán ID một file giấy đăng kiểm vào `TEST_ID` (phần giữa `/d/` và `/view` trong link Drive) → chọn hàm `testOcr` → **Chạy** → cấp quyền (Drive, Docs) → xem Nhật ký thấy chữ của giấy đăng kiểm là được.
5. **Triển khai → Triển khai mới → Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Ai có quyền truy cập: **Bất kỳ ai**
6. Sao chép **URL ứng dụng web** (đuôi `/exec`) → dán vào ô *URL Apps Script* trên trang web → **Lưu**
   (hoặc dán vào `docs/config.js` để mọi người dùng chung).

> Web App chỉ đọc file đã chia sẻ **"Bất kỳ ai có đường liên kết"**, không đọc được file riêng tư trong Drive của bạn.

## Sử dụng

1. Mở trang web → kéo thả file Excel import (ví dụ `FILE TEST.xlsx`).
2. Bấm **▶ Đọc giấy đăng kiểm** → chờ cột Trạng thái báo *Xong*.
3. Bấm **⬇ Xuất Excel kết quả**.

Nếu file import đã có sẵn dữ liệu ở cột B–S, trang tô **xanh** ô khớp và **đỏ** ô khác để đối chiếu.
