/**
 * Backend Tes DISC: simpan hasil ke Google Sheets.
 * Pasang di Spreadsheet: Extensions > Apps Script, tempel file ini, lalu
 * Project Settings > Script properties > tambah ADMIN_KEY (kunci rahasia admin).
 * Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 */
var SHEET_NAME = 'Hasil';
var HEADERS = ['Waktu','Nama','Email','Divisi','Jabatan','Tipe Utama','Tipe Pendukung',
  'Most D','Most I','Most S','Most C','Least D','Least I','Least S','Least C',
  'Selisih D','Selisih I','Selisih S','Selisih C','Durasi (detik)','Jawaban'];
var KEYS = ['D','I','S','C'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}
function text_(v, max) {
  var s = String(v == null ? '' : v).slice(0, max || 120);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // cegah formula injection
  return s;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function compute_(answers) {
  var M = {D:0,I:0,S:0,C:0}, L = {D:0,I:0,S:0,C:0}, diff = {};
  answers.forEach(function (p) { M[p.charAt(0)]++; L[p.charAt(1)]++; });
  KEYS.forEach(function (k) { diff[k] = M[k] - L[k]; });
  var order = KEYS.slice().sort(function (a, b) {
    return diff[b] - diff[a] || M[b] - M[a] || KEYS.indexOf(a) - KEYS.indexOf(b);
  });
  return {M: M, L: L, diff: diff, primary: order[0], secondary: diff[order[1]] > 0 ? order[1] : ''};
}
function doGet() { return json_({ok: true, service: 'disc-test'}); }

function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ok: false, error: 'bad_json'}); }
  if (body.action === 'submit') return submit_(body.record || {});
  if (body.action === 'list') return list_(body);
  return json_({ok: false, error: 'unknown_action'});
}

function submit_(r) {
  var name = String(r.name || '').trim(), division = String(r.division || '').trim();
  if (!name || !division) return json_({ok: false, error: 'missing_fields'});
  var parts = String(r.answers || '').split(',');
  if (parts.length !== 24) return json_({ok: false, error: 'bad_answers'});
  for (var i = 0; i < parts.length; i++) {
    if (!/^[DISC]{2}$/.test(parts[i]) || parts[i].charAt(0) === parts[i].charAt(1)) return json_({ok: false, error: 'bad_answers'});
  }
  var c = compute_(parts);
  var dur = Math.max(0, Math.min(86400, Number(r.durationSec) || 0));
  var row = [new Date(), text_(name), text_(r.email), text_(division), text_(r.position), c.primary, c.secondary]
    .concat(KEYS.map(function (k) { return c.M[k]; }))
    .concat(KEYS.map(function (k) { return c.L[k]; }))
    .concat(KEYS.map(function (k) { return c.diff[k]; }))
    .concat([dur, parts.join(',')]);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { sheet_().appendRow(row); } finally { lock.releaseLock(); }
  return json_({ok: true});
}

function list_(body) {
  var key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!key) return json_({ok: false, error: 'no_admin_key'});
  if (String(body.key) !== key) return json_({ok: false, error: 'unauthorized'});
  var sh = sheet_(), last = sh.getLastRow(), rows = [];
  if (last > 1) {
    sh.getRange(2, 1, last - 1, HEADERS.length).getValues().forEach(function (r, i) {
      rows.push({id: i + 2, createdAt: +new Date(r[0]), name: String(r[1]), email: String(r[2]),
        division: String(r[3]), position: String(r[4]), durationSec: Number(r[19]) || 0, answers: String(r[20])});
    });
  }
  return json_({ok: true, rows: rows});
}
