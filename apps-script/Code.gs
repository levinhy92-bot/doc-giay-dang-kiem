/**
 * Web App: nhận ?id=<ID file Google Drive>, dùng OCR của Google Drive
 * chuyển PDF/ảnh giấy đăng kiểm thành chữ, trả về JSON {ok, id, text}.
 * Không dùng AI. Trang GitHub Pages sẽ tách 18 trường từ phần chữ này.
 *
 * Yêu cầu: bật dịch vụ nâng cao "Drive API" (v3) — đã khai báo sẵn trong appsscript.json.
 */

var CACHE_SECONDS = 6 * 60 * 60; // nhớ kết quả 6 giờ, chạy lại không phải OCR lại

function doGet(e) {
  var id = String((e && e.parameter && e.parameter.id) || "").trim();
  try {
    if (!/^[\w-]{20,}$/.test(id)) throw new Error("ID file Google Drive không hợp lệ");
    return json_({ ok: true, id: id, text: ocrText_(id) });
  } catch (err) {
    return json_({ ok: false, id: id, error: String((err && err.message) || err) });
  }
}

function ocrText_(id) {
  var cache = CacheService.getScriptCache();
  var hit = cache.get("ocr_" + id);
  if (hit) return hit;

  var blob = getPublicBlob_(id);
  var type = blob.getContentType();
  if (!/^(application\/pdf|image\/)/.test(type)) {
    throw new Error("File không phải PDF/ảnh (" + type + ")");
  }

  // Tạo Google Docs tạm từ file -> Google tự OCR (tiếng Việt), lấy chữ rồi xoá file tạm
  var tmp = Drive.Files.create(
    { name: "ocr_tmp_" + id, mimeType: "application/vnd.google-apps.document" },
    blob,
    { ocrLanguage: "vi", fields: "id" }
  );
  var text;
  try {
    text = DocumentApp.openById(tmp.id).getBody().getText();
  } finally {
    try { DriveApp.getFileById(tmp.id).setTrashed(true); } catch (ignore) {}
  }
  if (!text || !text.trim()) throw new Error("OCR không đọc được chữ nào (ảnh mờ hoặc file rỗng)");

  if (text.length < 90000) cache.put("ocr_" + id, text, CACHE_SECONDS);
  return text;
}

/**
 * Chỉ đọc file đã chia sẻ "Bất kỳ ai có đường liên kết" — Web App mở công khai,
 * nên không cho đọc các file riêng tư trong Drive của người triển khai.
 */
function getPublicBlob_(id) {
  var file = null, driveErr = "";
  try { file = DriveApp.getFileById(id); } catch (err) { driveErr = String((err && err.message) || err); }
  if (file) {
    var access = file.getSharingAccess();
    if (access !== DriveApp.Access.ANYONE_WITH_LINK && access !== DriveApp.Access.ANYONE) {
      throw new Error("File chưa chia sẻ 'Bất kỳ ai có đường liên kết'");
    }
    return file.getBlob();
  }
  // Không truy cập trực tiếp được -> thử tải như người dùng ẩn danh
  var res = UrlFetchApp.fetch("https://drive.google.com/uc?export=download&id=" + id, {
    muteHttpExceptions: true,
    followRedirects: true
  });
  if (res.getResponseCode() !== 200) {
    throw new Error(
      "Không mở được file ID " + id + " (HTTP " + res.getResponseCode() + "). " +
      "Kiểm tra: ID đúng chưa (phần giữa /d/ và /view), file có chia sẻ 'Bất kỳ ai có đường liên kết' không. " +
      (driveErr ? "Chi tiết Drive: " + driveErr : "")
    );
  }
  return res.getBlob();
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Chạy thử trong trình soạn Apps Script: dán ID một file giấy đăng kiểm
 * (phần giữa /d/ và /view trong link Drive) vào TEST_ID, chọn hàm testOcr rồi bấm Run.
 */
var TEST_ID = "DAN_ID_FILE_DRIVE_VAO_DAY";
function testOcr() {
  var id = String(TEST_ID).trim();
  var m = id.match(/\/d\/([\w-]{20,})/) || id.match(/[?&]id=([\w-]{20,})/);
  if (m) id = m[1]; // dán cả link Drive cũng được
  if (id === "DAN_ID_FILE_DRIVE_VAO_DAY" || !/^[\w-]{20,}$/.test(id)) {
    throw new Error("Chưa dán ID file vào TEST_ID (dòng var TEST_ID = ...). Có thể dán cả link Google Drive của giấy đăng kiểm.");
  }
  var text = ocrText_(id);
  Logger.log(text.slice(0, 1500));
}
