/**
 * T-Lab Film — dữ liệu dùng chung trong Google Sheet.
 *
 * Dán toàn bộ tệp này vào Apps Script được mở từ chính Google Sheet.
 * Chạy hàm taoBangDuLieu() một lần trước khi triển khai Web app.
 */

const TEN_TRANG = 'Dữ liệu sản phẩm';
const COT = [
  'Mã mục',
  'Loại mục',
  'Tên hiển thị',
  'Giá tham khảo (VNĐ)',
  'Định mức xuất/ngày',
  'ISO',
  'Mô tả ngắn',
  'Ngày bắt đầu',
  'Ngày cập nhật'
];

const KHOA_SHEET_ID = 'tlab_sheet_id_v1';

/** Chạy một lần trong Apps Script để tạo trang và hàng tiêu đề. */
function taoBangDuLieu() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Hãy mở Apps Script từ Google Sheet rồi chạy lại hàm này.');
  PropertiesService.getScriptProperties().setProperty(KHOA_SHEET_ID, ss.getId());
  const sheet = layTrang_();
  return 'Đã sẵn sàng: ' + sheet.getName();
}

/** Đọc toàn bộ dữ liệu: mở /exec hoặc /exec?action=list. */
function doGet(e) {
  try {
    const action = String((e && e.parameter && e.parameter.action) || 'list').toLowerCase();
    if (action !== 'list') throw new Error('Hành động GET chỉ hỗ trợ: list.');
    return traVe_({ ok: true, items: docTatCa_() });
  } catch (error) {
    return traVeLoi_(error);
  }
}

/**
 * Nhận dữ liệu văn bản thường (text/plain) từ app.
 * body ví dụ: {"action":"add","item":{"id":"kodak-gold-200",...}}
 */
function doPost(e) {
  try {
    const request = docNoiDung_(e);
    const action = String(request.action || '').toLowerCase();
    let result;

    if (action === 'list') result = { ok: true, items: docTatCa_() };
    else if (action === 'add') result = them_(request.item || {});
    else if (action === 'update') result = sua_(request.id, request.item || {});
    else if (action === 'delete') result = xoa_(request.id);
    else throw new Error('Hành động không hợp lệ. Dùng: list, add, update hoặc delete.');

    return traVe_(result);
  } catch (error) {
    return traVeLoi_(error);
  }
}

function them_(item) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = layTrang_();
    const cleaned = chuanHoaMuc_(item);
    if (!cleaned.id) cleaned.id = 'muc-' + Utilities.getUuid();
    if (timDongTheoId_(sheet, cleaned.id)) throw new Error('Mã mục đã tồn tại: ' + cleaned.id);
    cleaned.ngayCapNhat = homNay_();
    sheet.appendRow(mucThanhDong_(cleaned));
    datDinhDangNgay_(sheet, sheet.getLastRow());
    return { ok: true, item: cleaned };
  } finally {
    lock.releaseLock();
  }
}

function sua_(id, item) {
  if (!id) throw new Error('Cần có id để sửa một mục.');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = layTrang_();
    const row = timDongTheoId_(sheet, id);
    if (!row) throw new Error('Không tìm thấy mục có mã: ' + id);
    const before = dongThanhMuc_(sheet.getRange(row, 1, 1, COT.length).getValues()[0]);
    const after = chuanHoaMuc_({ ...before, ...item, id: id, ngayCapNhat: homNay_() });
    sheet.getRange(row, 1, 1, COT.length).setValues([mucThanhDong_(after)]);
    datDinhDangNgay_(sheet, row);
    return { ok: true, item: after };
  } finally {
    lock.releaseLock();
  }
}

function xoa_(id) {
  if (!id) throw new Error('Cần có id để xoá một mục.');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = layTrang_();
    const row = timDongTheoId_(sheet, id);
    if (!row) throw new Error('Không tìm thấy mục có mã: ' + id);
    sheet.deleteRow(row);
    return { ok: true, id: String(id) };
  } finally {
    lock.releaseLock();
  }
}

function docTatCa_() {
  const sheet = layTrang_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, COT.length).getValues()
    .map(dongThanhMuc_)
    .filter(function (item) { return item.id; });
}

function layTrang_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(KHOA_SHEET_ID);
  let ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Chưa biết Google Sheet nào cần dùng. Hãy chạy hàm taoBangDuLieu() một lần trong Sheet.');
  if (!id) props.setProperty(KHOA_SHEET_ID, ss.getId());

  let sheet = ss.getSheetByName(TEN_TRANG);
  if (!sheet) sheet = ss.insertSheet(TEN_TRANG);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COT.length).setValues([COT]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, COT.length).setFontWeight('bold').setBackground('#d9ead3');
    sheet.autoResizeColumns(1, COT.length);
  }
  return sheet;
}

function timDongTheoId_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues().flat();
  const index = ids.findIndex(function (value) { return String(value) === String(id); });
  return index < 0 ? 0 : index + 2;
}

function chuanHoaMuc_(item) {
  return {
    id: String(item.id || '').trim(),
    loai: String(item.loai || 'film').trim(),
    ten: String(item.ten || '').trim(),
    giaVnd: so_(item.giaVnd),
    dinhMucXuatNgay: so_(item.dinhMucXuatNgay),
    iso: so_(item.iso),
    moTa: String(item.moTa || '').trim(),
    ngayBatDau: ngayChoSheet_(item.ngayBatDau),
    ngayCapNhat: ngayChoSheet_(item.ngayCapNhat)
  };
}

function mucThanhDong_(item) {
  return [
    item.id, item.loai, item.ten, item.giaVnd, item.dinhMucXuatNgay,
    item.iso, item.moTa, item.ngayBatDau, item.ngayCapNhat
  ];
}

function dongThanhMuc_(row) {
  return {
    id: String(row[0] || ''),
    loai: String(row[1] || ''),
    ten: String(row[2] || ''),
    giaVnd: so_(row[3]),
    dinhMucXuatNgay: so_(row[4]),
    iso: so_(row[5]),
    moTa: String(row[6] || ''),
    ngayBatDau: ngayTuSheet_(row[7]),
    ngayCapNhat: ngayTuSheet_(row[8])
  };
}

// Google Sheet có thể biến chữ ngày thành kiểu ngày tháng; luôn trả về YYYY-MM-DD cho app.
function ngayTuSheet_(value) {
  if (!value) return '';
  const tz = layMuiGio_();
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, tz, 'yyyy-MM-dd');
  }
  const match = String(value).match(/^(\d{4})[-/]?(\d{2})[-/]?(\d{2})/);
  return match ? match[1] + '-' + match[2] + '-' + match[3] : String(value);
}

function ngayChoSheet_(value) {
  if (!value) return '';
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) return value;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : String(value);
}

function datDinhDangNgay_(sheet, row) {
  sheet.getRange(row, 8, 1, 2).setNumberFormat('yyyy-mm-dd');
}

function homNay_() {
  return Utilities.formatDate(new Date(), layMuiGio_(), 'yyyy-MM-dd');
}

function layMuiGio_() {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(KHOA_SHEET_ID)).getSpreadsheetTimeZone() || 'Asia/Ho_Chi_Minh';
}

function so_(value) {
  if (value === '' || value === null || value === undefined) return '';
  const number = Number(value);
  return Number.isFinite(number) ? number : '';
}

function docNoiDung_(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw) throw new Error('Chưa nhận được nội dung gửi lên.');
  try { return JSON.parse(raw); }
  catch (_) { throw new Error('Dữ liệu gửi lên không phải JSON hợp lệ.'); }
}

function traVe_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function traVeLoi_(error) {
  return traVe_({ ok: false, error: error && error.message ? error.message : String(error) });
}
