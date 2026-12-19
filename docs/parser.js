/*
 * Tách 18 trường từ chữ (OCR) của Giấy chứng nhận kiểm định xe cơ giới.
 * Không dùng AI: chỉ dùng quy tắc theo nhãn in sẵn trên giấy.
 * Dùng được cả trong trình duyệt (window.DangKiemParser) lẫn Apps Script.
 */
(function (root) {
  "use strict";

  var FIELDS = [
    ["bien_so_xe", "Biển số xe"],
    ["loai_phuong_tien", "Loại phương tiện"],
    ["nhan_hieu", "Nhãn hiệu/ tên thương mại"],
    ["so_khung", "Số khung"],
    ["so_dong_co", "Số động cơ"],
    ["ma_kieu_loai", "Mã kiểu loại"],
    ["nam_san_xuat", "Năm sản xuất"],
    ["nien_han", "Niên hạn sử dụng"],
    ["kich_thuoc_bao", "Kích thước bao"],
    ["khoang_cach_truc", "Khoảng cách trục"],
    ["kich_thuoc_long", "Kích thước lòng/ bao thùng xe/ bao ngoài xi téc"],
    ["kl_ban_than", "Khối lượng bản thân:"],
    ["kl_toan_bo", "Khối lượng toàn bộ theo TK/CPLN:"],
    ["kl_hang_cc", "Khối lượng hàng CC theo TK/CPLN:"],
    ["kl_keo_theo", "Khối lượng kéo theo TK/CPLN:"],
    ["nhien_lieu", "Loại nhiên liệu"],
    ["hieu_luc", "Chứng nhận có hiệu lực đến hết ngày:"],
    ["so_seri_tem", "Số seri tem KĐ (Inspection sticker serial No"]
  ];

  // Nhãn kế tiếp có thể xuất hiện ngay sau một giá trị dạng chữ tự do
  var STOPS = [
    "Biển số xe", "Số quản lý", "Loại phương tiện", "Nhãn hiệu", "Số khung", "Mã kiểu loại",
    "Số động cơ", "Năm sản xuất", "Nước sản xuất", "Niên hạn", "Có kinh doanh", "Có cải tạo",
    "THÔNG SỐ", "Kích thước", "Khoảng cách", "Khối lượng", "Số người", "Công thức",
    "Đạt mức", "Công suất", "Thiết bị", "Ghi chú", "Số seri", "Chứng nhận có hiệu lực",
    "\\(Trademark", "\\(Vehicle", "\\(Model", "\\(Production", "\\(Lifetime", "\\(Chassis",
    "\\(Engine", "\\(Fuel", "\\(Valid"
  ];
  var STOP = "(?=\\s*(?:" + STOPS.join("|") + ")|\\s*$)";
  var PAREN = "\\s*(?:\\([^)]*\\))?\\s*"; // phần tiếng Anh trong ngoặc sau nhãn, có thể có/không
  var KG_LABEL = "theo\\s*TK\\s*\\/\\s*CP[A-Z]*" + PAREN + ":\\s*([\\d\\s\\/.,]*?)\\s*\\(?\\s*kg";

  function re(src) { return new RegExp(src, "iu"); }
  function grab(text, src) { var m = text.match(re(src)); return m ? m[1] : ""; }
  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim().replace(/^[-–:]\s*$/, ""); }
  function dims(s) { s = clean(s); return s ? s.replace(/\s*[xX×*]\s*/g, " x ") + " (mm)" : ""; }
  function unit(s, u) { s = clean(s).replace(/\s*\/\s*/g, "/").replace(/\s*\+\s*/g, " + "); return /\d/.test(s) ? s + " (" + u + ")" : ""; }
  function free(text, label) { return clean(grab(text, label + PAREN + ":\\s*(.+?)" + STOP)); }

  function parse(raw) {
    var t = String(raw || "");
    if (t.normalize) t = t.normalize("NFC");
    t = t.replace(/[\s\u00a0]+/g, " "); // gộp xuống dòng để nhãn và giá trị nằm liền nhau

    var r = {};
    r.bien_so_xe = clean(grab(t, "Biển số xe" + PAREN + ":\\s*([0-9A-Z][0-9A-Z.\\-]{3,15})")).toUpperCase();
    r.loai_phuong_tien = free(t, "Loại phương tiện");
    r.nhan_hieu = free(t, "Nhãn hiệu\\s*\\/?\\s*tên thương mại");
    r.so_khung = clean(grab(t, "Số khung" + PAREN + ":\\s*([0-9A-Z\\-]{5,25})")).toUpperCase();
    r.so_dong_co = clean(grab(t, "Số động cơ" + PAREN + ":\\s*([0-9A-Z\\-.]{3,25})")).toUpperCase();
    r.ma_kieu_loai = free(t, "Mã kiểu loại");
    r.nam_san_xuat = grab(t, "Năm sản xuất" + PAREN + ":\\s*(\\d{4})");
    r.nien_han = free(t, "Niên hạn sử dụng");
    r.kich_thuoc_bao = dims(grab(t, "Kích thước bao" + PAREN + ":\\s*(\\d+\\s*[xX×*]\\s*\\d+\\s*[xX×*]\\s*\\d+)"));
    r.khoang_cach_truc = unit(grab(t, "Khoảng cách trục" + PAREN + ":\\s*(\\d+(?:\\s*\\+\\s*\\d+)*)"), "mm");
    r.kich_thuoc_long = dims(grab(t, "Kích thước lòng[^:]{0,80}:\\s*(\\d+\\s*[xX×*]\\s*\\d+\\s*[xX×*]\\s*\\d+)"));
    r.kl_ban_than = unit(grab(t, "Khối lượng bản thân" + PAREN + ":\\s*(\\d+)"), "kg");
    r.kl_toan_bo = unit(grab(t, "Khối lượng toàn bộ\\s*" + KG_LABEL), "kg");
    r.kl_hang_cc = unit(grab(t, "Khối lượng hàng\\s*(?:CC|chuyên chở)\\s*" + KG_LABEL), "kg");
    r.kl_keo_theo = unit(grab(t, "Khối lượng kéo theo\\s*" + KG_LABEL), "kg");
    r.nhien_lieu = clean(grab(t, "Loại nhiên liệu" + PAREN + ":\\s*(.+?)(?=\\s*-?\\s*(?:Đạt mức|Công suất|Thiết bị|\\(Emission)|\\s*$)"));
    r.hieu_luc = grab(t, "hiệu lực đến hết ngày\\s*:?\\s*(\\d{1,2}\\/\\d{1,2}\\/\\d{4})");
    r.so_seri_tem = clean(grab(t, "Số seri tem\\s*K[ĐD]" + PAREN + ":\\s*([A-Z]{1,3}\\s*-?\\s*\\d{4,9})")).replace(/\s+/g, "").toUpperCase();
    return r;
  }

  /** Lấy ID file Google Drive từ link (file/d/…, open?id=…, uc?id=…). */
  function driveId(url) {
    var s = String(url || "");
    var m = s.match(/\/d\/([\w-]{20,})/) || s.match(/[?&]id=([\w-]{20,})/);
    return m ? m[1] : "";
  }

  var api = { FIELDS: FIELDS, parse: parse, driveId: driveId };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.DangKiemParser = api;
})(typeof window !== "undefined" ? window : this);
