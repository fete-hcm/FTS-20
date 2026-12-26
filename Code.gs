/* =====================================================================
   MÁY CHỦ WEBSITE 20 NĂM FPTS HCM - Google Apps Script
   Cách cài: xem file HUONG-DAN-CAI-DAT.md
   ===================================================================== */
var COT = ['id', 'col', 'st', 'by', 'at', 'json'], COTU = ['user', 'name', 'dept', 'role', 'active', 'salt', 'hash'];

/* CHẠY HÀM NÀY MỘT LẦN: tạo bảng dữ liệu và tài khoản quản trị "fete" */
function setup() {
  var P = PropertiesService.getScriptProperties(), ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!P.getProperty('KEY')) P.setProperty('KEY', Utilities.getUuid() + Utilities.getUuid());
  if (!P.getProperty('FOLDER')) {
    var f = DriveApp.createFolder('Ảnh website 20 năm FPTS HCM');
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    P.setProperty('FOLDER', f.getId());
  }
  [['DATA', COT], ['USERS', COTU]].forEach(function (x) {
    if (ss.getSheetByName(x[0])) return;
    var s = ss.insertSheet(x[0]);
    s.getRange(1, 1, s.getMaxRows(), x[1].length).setNumberFormat('@');
    s.getRange(1, 1, 1, x[1].length).setValues([x[1]]); s.setFrozenRows(1);
  });
  MailApp.getRemainingDailyQuota(); // xin quyền gửi email
  if (sh_('DATA').getLastRow() < 2) write_(SEED.live, []);
  else { var cu = rows_(), moi = SEED.nang(cu); if (moi.length) { write_(moi, []); Logger.log('Đã cập nhật quá trình tăng vốn.'); } }
  if (!users_().fete) Logger.log('TÀI KHOẢN QUẢN TRỊ: fete   MẬT KHẨU: ' + addUser_('fete', 'Ban FETE', 'FETE', 'admin'));
  else Logger.log('Đã cài đặt từ trước. Quên mật khẩu fete thì chạy hàm datLaiMatKhauFete.');
}
function datLaiMatKhauFete() { Logger.log('MẬT KHẨU MỚI CỦA fete: ' + setPass_('fete', rnd_())); }

function sh_(n) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n); }
function read_(n) { var s = sh_(n), l = s.getLastRow(); return l < 2 ? [] : s.getRange(2, 1, l - 1, (n === 'DATA' ? COT : COTU).length).getValues(); }
function rows_() { return read_('DATA').filter(function (r) { return r[0]; }).map(function (r) { return { id: String(r[0]), col: String(r[1]), st: String(r[2]), by: String(r[3]), at: String(r[4]), d: JSON.parse(r[5]) }; }); }
function users_() {
  var o = {};
  read_('USERS').forEach(function (r, i) { if (r[0]) o[String(r[0])] = { user: String(r[0]), name: String(r[1]), dept: String(r[2]), role: String(r[3]), active: String(r[4]) !== '0', salt: String(r[5]), hash: String(r[6]), row: i + 2 }; });
  return o;
}
function put_(s, r, vals) { s.getRange(r, 1, 1, vals.length).setNumberFormat('@').setValues([vals]); }
function write_(put, del) {
  var s = sh_('DATA'), ids = s.getLastRow() < 2 ? [] : s.getRange(2, 1, s.getLastRow() - 1, 1).getValues().map(function (x) { return String(x[0]); }), add = [];
  (put || []).forEach(function (r) {
    var j = JSON.stringify(r.d); if (j.length > 49000) throw new Error('Nội dung quá dài.');
    var v = [r.id, r.col, r.st, r.by, r.at, j], i = ids.indexOf(r.id);
    if (i >= 0) put_(s, i + 2, v); else add.push(v);
  });
  if (add.length) s.getRange(s.getLastRow() + 1, 1, add.length, COT.length).setNumberFormat('@').setValues(add);
  (del || []).map(function (id) { return ids.indexOf(id); }).filter(function (i) { return i >= 0; }).sort(function (a, b) { return b - a; }).forEach(function (i) { s.deleteRow(i + 2); });
}
function mac_(t) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(t, PropertiesService.getScriptProperties().getProperty('KEY'), Utilities.Charset.UTF_8)); }
function rnd_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function addUser_(u, name, dept, role) {
  var pw = rnd_(), salt = rnd_(); put_(sh_('USERS'), sh_('USERS').getLastRow() + 1, [u, name, dept, role, '1', salt, mac_(salt + '|' + pw)]); return pw;
}
function setPass_(u, pw) {
  var x = users_()[u]; if (!x) throw new Error('Không có tài khoản này.');
  var salt = rnd_(); sh_('USERS').getRange(x.row, 6, 1, 2).setNumberFormat('@').setValues([[salt, mac_(salt + '|' + pw)]]); return pw;
}
function token_(u) { var p = u.user + '|' + (Date.now() + 14 * 864e5) + '|' + u.hash.slice(0, 8); return Utilities.base64EncodeWebSafe(p, Utilities.Charset.UTF_8) + '.' + mac_(p); }
function me_(tk, us) {
  var a = String(tk || '').split('.'), p; if (a.length !== 2) throw new Error('LOGIN');
  try { p = Utilities.newBlob(Utilities.base64DecodeWebSafe(a[0])).getDataAsString(); } catch (e) { throw new Error('LOGIN'); }
  if (mac_(p) !== a[1]) throw new Error('LOGIN');
  var b = p.split('|'), u = us[b[0]];
  if (!u || !u.active || u.role !== 'admin' || Number(b[1]) < Date.now() || u.hash.slice(0, 8) !== b[2]) throw new Error('LOGIN');
  return u;
}
function ctx_() { return { now: new Date().toISOString(), today: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd'), id: function () { return 'n' + Utilities.getUuid().replace(/-/g, '').slice(0, 16); } }; }

function doGet() { return ContentService.createTextOutput('Máy chủ website 20 năm FPTS HCM đang chạy.'); }
function doPost(e) {
  var out; try { out = { ok: 1, data: handle_(JSON.parse(e.postData.contents)) }; } catch (x) { out = { ok: 0, err: x.message }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function handle_(q) {
  var C = CacheService.getScriptCache(), us, me, L;
  if (q.a === 'login') {
    var name = String(q.user || '').trim().toLowerCase(), k = 'f' + name.slice(0, 60), n = Number(C.get(k) || 0);
    if (n >= 8) throw new Error('Sai quá nhiều lần. Vui lòng thử lại sau 15 phút.');
    us = users_(); var u = us[name];
    if (!u || !u.active || u.role !== 'admin' || mac_(u.salt + '|' + q.pass) !== u.hash) { C.put(k, String(n + 1), 900); throw new Error('Tên đăng nhập hoặc mật khẩu chưa đúng.'); }
    C.remove(k); return { token: token_(u), view: CORE.view(rows_(), u, us) };
  }
  us = users_();
  // Chỉ FETE có tài khoản. CBNV là khách, nhận biết bằng mã riêng của trình duyệt (chỉ lưu bản đã mã hoá).
  if (q.token) me = me_(q.token, us);
  else {
    me = { user: /^[0-9a-f]{32}$/.test(q.dev || '') ? 'k-' + mac_('may|' + q.dev).replace(/[^A-Za-z0-9]/g, '').slice(0, 20) : '', name: '', dept: '', role: 'guest' };
    var st0 = rows_().filter(function (r) { return r.col === 'set'; })[0];
    if (st0 && st0.d.xemtudo === 'Không') throw new Error('LOGIN');
    if (q.a !== 'boot') chan_(C, me.user, q.a);
  }
  if (q.a === 'boot') return CORE.view(rows_(), me, us);
  if (q.a === 'upload') {
    if (!me.user) throw new Error('Trình duyệt chưa sẵn sàng. Hãy tải lại trang.');
    var m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(q.data || ''); if (!m || m[3].length > 8e6) throw new Error('Ảnh không hợp lệ hoặc quá lớn.');
    var file = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER')).createFile(Utilities.newBlob(Utilities.base64Decode(m[3]), m[1], me.user + '-' + Date.now() + '.' + m[2]));
    return { url: 'https://lh3.googleusercontent.com/d/' + file.getId() + '=w1600' };
  }
  L = LockService.getScriptLock(); L.waitLock(20000);
  try {
    if (q.a === 'act') {
      var rows = rows_(), r = CORE.act(rows, me, q.t, q.p, ctx_());
      write_(r.put, r.del); SpreadsheetApp.flush();
      return { msg: r.msg, view: CORE.view(rows_(), me, us) };
    }
    if (q.a === 'chpass') {
      if (mac_(me.salt + '|' + q.old) !== me.hash) throw new Error('Mật khẩu hiện tại chưa đúng.');
      if (String(q.pass || '').length < 8) throw new Error('Mật khẩu mới cần ít nhất 8 ký tự.');
      setPass_(me.user, String(q.pass)); SpreadsheetApp.flush(); return { token: token_(users_()[me.user]) };
    }
    if (me.role !== 'admin') throw new Error('Chỉ quản trị viên được thực hiện thao tác này.');
    if (q.a === 'notify') {
      var all = rows_(), it = all.filter(function (r) { return r.id === q.id; })[0], st = all.filter(function (r) { return r.col === 'set'; })[0];
      var to = String(st && st.d.emailtb || '').split(/[,;\s]+/).filter(Boolean);
      if (!it) throw new Error('Nội dung không còn.');
      if (!to.length || to.length > 50 || !to.every(function (e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); })) throw new Error('Email nhận thông báo trong Cài đặt chưa đúng (tối đa 50 địa chỉ).');
      if (!String(q.subject || '').trim() || !String(q.body || '').trim()) throw new Error('Thiếu tiêu đề hoặc nội dung.');
      if (MailApp.getRemainingDailyQuota() < to.length) throw new Error('Hôm nay đã hết lượt gửi email của tài khoản Google. Hãy thử lại vào ngày mai.');
      MailApp.sendEmail({ to: to.join(','), subject: String(q.subject).slice(0, 200), body: String(q.body).slice(0, 5000), name: 'FETE - Ban gắn kết và sự kiện' });
      it.d.tb = new Date().toISOString(); write_([it], []); SpreadsheetApp.flush();
      return { msg: 'Đã gửi email đến ' + to.length + ' địa chỉ.', view: CORE.view(rows_(), me, us) };
    }
    throw new Error('Thao tác không hợp lệ.');
  } finally { L.releaseLock(); }
}
// Giới hạn số lần gửi của khách, tránh bị gửi rác
function chan_(C, u, a) {
  if (!u) throw new Error('Trình duyệt chưa sẵn sàng. Hãy tải lại trang.');
  [['g' + u, 60], ['g-chung', 1500]].concat(a === 'upload' ? [['a' + u, 10], ['a-chung', 150]] : []).forEach(function (x) {
    var o = Math.floor(Date.now() / 6e5), k = x[0] + '-' + o, n = Number(C.get(k) || 0);
    if (n >= x[1]) throw new Error('Có quá nhiều lượt gửi. Vui lòng thử lại sau 10 phút.');
    C.put(k, String(n + 1), 900);
  });
}

/* ===== LOGIC DÙNG CHUNG (bản xem thử trong trình duyệt và máy chủ Google Apps Script chạy cùng đoạn này) ===== */
var CORE = (function () {
  var CONTENT = ['news', 'event', 'year', 'stage', 'office', 'leader', 'award', 'dept', 'person', 'contest', 'quiz', 'album', 'video'];
  // Nội dung CBNV gửi: các trường được nhận và số ký tự tối đa
  var UGC = {
    post: { chuyenmuc: 60, nam: 4, title: 160, body: 6000, img: 700000 },
    photo: { album: 60, title: 200, img: 700000 },
    memo: { nam: 4, body: 3000, img: 700000 },
    thanks: { toi: 120, body: 1000 },
    intro: { toi: 120, phong: 120, body: 2000, img: 700000 },
    mail: { title: 160, body: 4000 }
  };
  var MO = ['post', 'thanks', 'mail']; // CBNV chỉ gửi được nội dung ở mục Chia sẻ
  var EMO = ['👍', '❤️', '😄', '🔥'];
  // Điểm cho bảng xếp hạng và các danh hiệu mặc định (FETE sửa được trong Quản trị)
  var PTS = { post: 20, thanks: 5, reg: 10, vt: 5, cm: 2, quiz: 5 }, THI0 = 'thi-lichsu';
  var DANH = '0|Hành khách mới\n30|Hành khách thân thiết\n80|Trưởng toa\n150|Trưởng tàu\n300|Huyền thoại đường ray';
  function danh(set) { return String((set && set.danhhieu) || DANH).split('\n').map(function (l) { var a = l.split('|'); return { p: Number(a[0]) || 0, t: (a[1] || '').trim(), q: (a[2] || '').trim() }; }).filter(function (x) { return x.t; }).sort(function (a, b) { return a.p - b.p; }); }
  function arr(o) { return Array.isArray(o) ? o : [Number(o)]; }

  function bad(m) { throw new Error(m); }
  function okUrl(u) { return !u || /^(https:\/\/|data:image\/(jpeg|png|webp|gif);base64,|art:[a-z]+$)/.test(u); }
  function chuanTen(s) { return String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function nm(users, u) { var x = users[u]; return x ? { name: x.name, dept: x.dept } : { name: 'CBNV FPTS', dept: '' }; }
  function options(d) { return String(d.luachon || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }

  /* Gom dữ liệu cho một người xem: chỉ trả về những gì người đó được phép thấy */
  function view(rows, me, users) {
    var ad = me.role === 'admin', o = { me: { user: me.user, name: me.name, dept: me.dept, role: me.role }, items: {}, set: {}, rx: {}, myrx: {}, cm: {}, vt: {}, myvt: {}, reg: {}, myreg: {}, quiz: {}, board: [], rank: null };
    var pts = {}, cms = {}, ten = {}, toi = {};
    // Điểm tính theo tên và phòng ban người gửi đã ghi
    var add = function (r, n) { var u = users[r.by], k = r.d.k || r.by; if (!n || (u ? u.role === 'admin' : !r.d.author)) return; pts[k] = (pts[k] || 0) + n; ten[k] = ten[k] || ai(r); if (me.user && r.by === me.user) toi[k] = 1; };
    var ai = function (r) { var w = nm(users, r.by); return { name: r.d.author || w.name, dept: r.d.author ? r.d.authorDept || '' : w.dept }; };
    CONTENT.concat(Object.keys(UGC)).forEach(function (c) { o.items[c] = []; });
    if (ad) o.regs = [];
    rows.forEach(function (r) {
      var d = r.d, mine = !!me.user && r.by === me.user, w;
      if (r.col === 'set') { for (var z in d) if (ad || z !== 'emailtb') o.set[z] = d[z]; return; }
      if (r.col === 'rx') { var m = o.rx[d.t] = o.rx[d.t] || {}; m[d.e] = (m[d.e] || 0) + 1; if (mine) o.myrx[d.t] = d.e; return; }
      if (r.col === 'vt') { var v = o.vt[d.c] = o.vt[d.c] || {}; arr(d.o).forEach(function (i) { v[i] = (v[i] || 0) + 1; }); if (mine) o.myvt[d.c] = arr(d.o); add(r, PTS.vt); return; }
      if (r.col === 'reg') { o.reg[d.e] = (o.reg[d.e] || 0) + 1; if (mine) o.myreg[d.e] = 1; add(r, PTS.reg); if (ad) { w = ai(r); o.regs.push({ id: r.id, e: d.e, name: w.name, dept: w.dept, at: r.at }); } return; }
      if (r.col === 'qz') { add(r, d.s * PTS.quiz); if (mine) o.quiz[d.c || THI0] = d; return; }
      if (r.col === 'cm') {
        if (r.st !== 'ok' && !mine && !ad) return;
        if (r.st === 'ok') { w = d.k || r.by; cms[w] = (cms[w] || 0) + 1; if (cms[w] <= 25) add(r, PTS.cm); }
        w = ai(r);
        (o.cm[d.t] = o.cm[d.t] || []).push({ id: r.id, st: r.st, at: r.at, mine: mine, name: w.name, dept: w.dept, text: d.text });
        return;
      }
      if (!o.items[r.col]) return;
      if (r.col === 'mail' && !ad) return;
      if (r.st !== 'ok' && !mine && !ad) return;
      if (UGC[r.col] && r.st === 'ok') add(r, PTS[r.col] || 0);
      var x = { id: r.id, col: r.col, st: r.st, at: r.at, mine: mine };
      for (var k in d) x[k] = d[k];
      if (r.col === 'quiz' && !ad) delete x.dung;
      delete x.k; if (UGC[r.col]) { w = ai(r); x.name = w.name; x.dept = w.dept; }
      o.items[r.col].push(x);
    });
    if (o.set.bxh !== 'Không') {
      var ds = danh(o.set), tt = function (p) { return ds.filter(function (x) { return p >= x.p; }).pop() || { t: '', q: '' }; };
      var b = Object.keys(pts).map(function (u) { var n = ten[u]; return { name: n.name, dept: n.dept, pts: pts[u], me: !!toi[u], title: tt(pts[u]).t }; }).sort(function (x, y) { return y.pts - x.pts; });
      b.forEach(function (x, i) { x.pos = i && b[i - 1].pts === x.pts ? b[i - 1].pos : i + 1; });
      o.rank = b.filter(function (x) { return x.me; })[0] || null; o.board = b.slice(0, 20);
    }
    return o;
  }

  /* Thực hiện một thao tác. Trả về {put:[dòng cần ghi], del:[mã cần xoá], msg, res} */
  function act(rows, me, t, p, ctx) {
    var ad = me.role === 'admin', get = function (id) { return rows.find(function (r) { return r.id === id; }); };
    var set = (rows.find(function (r) { return r.col === 'set'; }) || { d: {} }).d;
    var row = function (id, col, st, d) { return { id: id, col: col, st: st, by: me.user, at: ctx.now, d: d }; };
    var txt = function (s, n) { s = String(s == null ? '' : s).trim(); if (s.length > n) bad('Nội dung quá dài (tối đa ' + n + ' ký tự).'); return s; };
    p = p || {};
    // CBNV không có tài khoản: phải ghi tên và phòng ban. Mỗi trình duyệt có một mã riêng để sửa, xoá phần mình đã gửi.
    if (!me.user) bad('Trình duyệt chưa sẵn sàng. Hãy tải lại trang.');
    var ky = function (d) {
      if (ad) return d;
      var a = p.ai || {}, n = txt(a.n, 80).replace(/\s+/g, ' '), b = txt(a.p, 80).replace(/\s+/g, ' ');
      if (n.length < 2) bad('Bạn chưa ghi họ tên.'); if (b.length < 2) bad('Bạn chưa ghi phòng ban.');
      d.author = n; d.authorDept = b; d.k = chuanTen(n) + '|' + chuanTen(b); return d;
    };
    var trung = function (col, key, val, m) { var k = ky({}).k; if (k && rows.some(function (r) { return r.col === col && (r.d[key] || THI0) === val && r.d.k === k && r.by !== me.user; })) bad('Tên và phòng ban này đã ' + m + ' từ máy khác. Nếu có nhầm lẫn, hãy báo Ban FETE.'); };
    if (t === 'submit') {
      var f = Object.prototype.hasOwnProperty.call(UGC, p.col) ? UGC[p.col] : bad('Loại nội dung không hợp lệ.'), d = {};
      if (!ad && MO.indexOf(p.col) < 0) bad('Mục này chỉ quản trị viên được thêm nội dung.');
      for (var k in f) if (p.d && p.d[k]) d[k] = txt(p.d[k], f[k]);
      if (!okUrl(d.img)) bad('Ảnh không hợp lệ.');
      if (p.col === 'photo' ? !d.img : !d.body) bad(p.col === 'photo' ? 'Bạn chưa chọn ảnh.' : 'Bạn chưa viết nội dung.');
      if (d.nam && !/^20\d\d$/.test(d.nam)) bad('Năm không hợp lệ.');
      if (p.col === 'post' && !d.title) bad('Bạn chưa đặt tiêu đề.');
      if ((p.col === 'thanks' || p.col === 'intro') && !d.toi) bad('Bạn chưa ghi tên đồng nghiệp.');
      var wait = !ad && p.col !== 'mail';
      return { put: [row(ctx.id(), p.col, wait ? 'cho' : 'ok', ky(d))], msg: p.col === 'mail' ? 'Đã gửi tới Ban FETE.' : wait ? 'Đã gửi. Bài sẽ hiện sau khi FETE duyệt.' : 'Đã đăng.' };
    }
    if (t === 'comment') {
      var s = txt(p.text, 1000); if (!s) bad('Bạn chưa viết bình luận.');
      if (!/^[\w-]{1,60}$/.test(p.t || '')) bad('Không tìm thấy bài viết.');
      if (!get(p.t)) bad('Không tìm thấy bài viết.');
      var hold = set.duyetcm !== 'Không' && !ad;
      return { put: [row(ctx.id(), 'cm', hold ? 'cho' : 'ok', ky({ t: p.t, text: s }))], msg: hold ? 'Bình luận sẽ hiện sau khi FETE duyệt.' : 'Đã gửi bình luận.' };
    }
    if (t === 'react') {
      if (EMO.indexOf(p.e) < 0 || !/^[\w-]{1,60}$/.test(p.t || '')) bad('Không hợp lệ.');
      var ri = 'rx|' + me.user + '|' + p.t, old = get(ri);
      return old && old.d.e === p.e ? { del: [ri] } : { put: [row(ri, 'rx', 'ok', { t: p.t, e: p.e })] };
    }
    if (t === 'vote') {
      var c = get(p.c); if (!c || c.col !== 'contest' || c.st !== 'ok') bad('Không tìm thấy cuộc bình chọn.');
      if ((c.d.tu && ctx.today < c.d.tu) || (c.d.den && ctx.today > c.d.den)) bad('Cuộc bình chọn hiện không mở.');
      if (!(p.o >= 0 && p.o < options(c.d).length)) bad('Lựa chọn không hợp lệ.');
      trung('vt', 'c', p.c, 'bình chọn');
      var vi = 'vt|' + me.user + '|' + p.c, cu = get(vi) ? arr(get(vi).d.o) : [], so = Number(p.o), max = Math.max(1, Number(c.d.sophieu) || 1);
      if (cu.indexOf(so) >= 0) cu = cu.filter(function (i) { return i !== so; }); else if (max === 1) cu = [so]; else { if (cu.length >= max) bad('Mỗi người chọn tối đa ' + max + '. Bỏ một lựa chọn cũ trước.'); cu = cu.concat([so]); }
      return cu.length ? { put: [row(vi, 'vt', 'ok', get(vi) && get(vi).d.k ? { c: p.c, o: cu, author: get(vi).d.author, authorDept: get(vi).d.authorDept, k: get(vi).d.k } : ky({ c: p.c, o: cu }))], msg: 'Đã ghi nhận bình chọn.' } : { del: [vi], msg: 'Đã bỏ bình chọn.' };
    }
    if (t === 'reg') {
      var e = get(p.e); if (!e || e.col !== 'event' || e.st !== 'ok') bad('Không tìm thấy sự kiện.');
      var gi = 'reg|' + me.user + '|' + p.e;
      if (e.d.ngay < ctx.today) bad('Sự kiện đã diễn ra.');
      if (get(gi)) return { del: [gi], msg: 'Đã huỷ đăng ký.' };
      if (e.d.dangky === 'Không') bad('Sự kiện này không cần đăng ký.');
      if (e.d.han && ctx.today > e.d.han) bad('Đã hết hạn đăng ký.');
      if (Number(e.d.socho) && rows.filter(function (r) { return r.col === 'reg' && r.d.e === p.e; }).length >= Number(e.d.socho)) bad('Sự kiện đã đủ chỗ.');
      trung('reg', 'e', p.e, 'đăng ký'); var dk = ky({ e: p.e });
      return { put: [row(gi, 'reg', 'ok', dk)], msg: dk.author ? 'Đã đăng ký cho ' + dk.author + ', ' + dk.authorDept + '.' : 'Đã đăng ký tham gia.' };
    }
    if (t === 'quiz') {
      var th = String(p.c || THI0), ct = get(th), qi = 'qz|' + me.user + '|' + th;
      if (!ct || ct.col !== 'contest' || ct.st !== 'ok') bad('Không tìm thấy cuộc thi.');
      if ((ct.d.tu && ctx.today < ct.d.tu) || (ct.d.den && ctx.today > ct.d.den)) bad('Cuộc thi hiện không mở.');
      if (get(qi) || (th === THI0 && get('qz|' + me.user))) bad('Bạn đã trả lời rồi.');
      trung('qz', 'c', th, 'trả lời');
      var qs = rows.filter(function (r) { return r.col === 'quiz' && r.st === 'ok' && (r.d.thi || THI0) === th; }), n = 0, key = {};
      if (!qs.length) bad('Chưa có câu hỏi.');
      qs.forEach(function (q) { key[q.id] = Number(q.d.dung) - 1; if (p.a && Number(p.a[q.id]) === key[q.id] && p.a[q.id] !== '') n++; });
      return { put: [row(qi, 'qz', 'ok', ky({ c: th, s: n, n: qs.length, key: key, a: p.a || {} }))], msg: 'Bạn đúng ' + n + '/' + qs.length + ' câu.' };
    }
    if (t === 'remove') {
      var x = get(p.id); if (!x) bad('Nội dung không còn.');
      if (!ad && !(x.by === me.user && (MO.indexOf(x.col) >= 0 || x.col === 'cm'))) bad('Bạn không có quyền xoá.');
      return { del: [p.id].concat(rows.filter(function (r) { return (r.col === 'cm' || r.col === 'rx') && r.d.t === p.id; }).map(function (r) { return r.id; })), msg: 'Đã xoá.' };
    }
    if (!ad) bad('Chỉ quản trị viên được thực hiện thao tác này.');
    if (t === 'status') {
      var y = get(p.id); if (!y) bad('Nội dung không còn.');
      if (['ok', 'cho', 'an'].indexOf(p.st) < 0) bad('Không hợp lệ.');
      return { put: [{ id: y.id, col: y.col, st: p.st, by: y.by, at: p.st === 'ok' && y.st === 'cho' ? ctx.now : y.at, d: y.d }], msg: p.st === 'ok' ? 'Đã duyệt.' : 'Đã ẩn.' };
    }
    if (t === 'save') {
      if (CONTENT.indexOf(p.col) < 0) bad('Mục không hợp lệ.');
      var g = {}, had = p.id && get(p.id);
      for (var j in p.d) if (p.d[j] !== '' && j !== 'mau' && j !== 'tb') g[j] = txt(p.d[j], j === 'img' ? 700000 : 20000);
      if (!okUrl(g.img)) bad('Link ảnh phải bắt đầu bằng https://');
      if (g.link && !/^https:\/\//.test(g.link)) bad('Link phải bắt đầu bằng https://');
      if (had && had.d.tb) g.tb = had.d.tb;
      return { put: [had ? { id: had.id, col: had.col, st: had.st, by: had.by, at: had.at, d: g } : row(ctx.id(), p.col, 'ok', g)], msg: 'Đã lưu.' };
    }
    if (t === 'set') { var h = {}; for (var l in p.d) h[l] = txt(p.d[l], l === 'bia' ? 4000000 : 6000); return { put: [row('set', 'set', 'ok', h)], msg: 'Đã lưu cài đặt.' }; }
    if (t === 'clear') return { del: rows.filter(function (r) { return r.d.mau; }).map(function (r) { return r.id; }), msg: 'Đã xoá toàn bộ nội dung mẫu.' };
    bad('Thao tác không hợp lệ.');
  }
  return { CONTENT: CONTENT, UGC: UGC, EMO: EMO, THI0: THI0, DANH: DANH, danh: danh, view: view, act: act, options: options };
})();

/* ===== NỘI DUNG BAN ĐẦU ===== */
var SEED = (function () {
  var R = [], n = 0;
  function a(col, d, at, by, st) { R.push({ id: col + '-' + (++n), col: col, st: st || 'ok', by: by || 'mau', at: at || '2026-12-15T02:00:00.000Z', d: d }); return col + '-' + n; }
  R.push({ id: 'set', col: 'set', st: 'ok', by: 'mau', at: '2026-12-15T02:00:00.000Z', d: {
    ten: 'CTCP Chứng khoán FPT chi nhánh TPHCM', khauhieu: '20 năm một hành trình', dem: '2027-07-13', demten: 'Sinh nhật FPTS tuổi 20',
    gioithieu: 'Ngày 13/07/2007, Công ty Cổ phần Chứng khoán FPT nhận giấy phép hoạt động. Ba tháng sau, ngày 24/10/2007, chi nhánh TP.HCM ra đời. Từ đó, mỗi năm là một ga, mỗi đồng nghiệp là một hành khách góp phần đưa con tàu đi xa hơn.\nWebsite này lưu lại chặng đường 2007–2027 bằng chính ảnh và câu chuyện của những người đã đi cùng nhau.',
    thongdiep: 'Cảm ơn những người đã lên tàu từ ga đầu tiên, và chào những người vừa bước lên. Hành trình tiếp theo, chúng ta đi cùng nhau.',
    conso: '20|năm, từ 2007 đến 2027\n24/10/2007|ngày thành lập chi nhánh TP.HCM\n3|thành phố có FPTS: Hà Nội, TP.HCM, Đà Nẵng\n200|đồng nghiệp (khoảng) tại chi nhánh TPHCM hôm nay',
    von: '2007|440\n2011|550\n2012|733\n2015|807\n2016|903\n2017|994\n2019|1202\n2020|1323\n2021|1476\n2022|1951\n2023|2146\n2024|3059\n2025|3465\n2026|3812',
    lienhe: 'FETE - Ban gắn kết và sự kiện CTCP Chứng khoán FPT chi nhánh TPHCM'
  } });
  // --- Dấu mốc từ hồ sơ công khai của FTS ---
  [[2007, 'Con tàu rời ga', '13/07/2007: thành lập Công ty Cổ phần Chứng khoán FPT, vốn điều lệ ban đầu 200 tỷ đồng.\n24/10/2007: thành lập chi nhánh TP.HCM.\n19/11/2007: ngày khai trương chi nhánh được công bố, sàn giao dịch đặt tại tầng 3 tòa nhà Citylight, Quận 1.\n04/12/2007: tăng vốn điều lệ lên 440 tỷ đồng.', 'art:train'],
  [2008, 'Thêm nghiệp vụ, thêm thành phố', '09/05/2008: bổ sung nghiệp vụ bảo lãnh phát hành.\n09/06/2008: thành lập chi nhánh Đà Nẵng.', 'art:office'],
  [2011, 'Vốn điều lệ 550 tỷ đồng', '13/04/2011: tăng vốn điều lệ lên 550 tỷ đồng.', 'art:chart'],
  [2012, 'Vốn điều lệ 733 tỷ đồng', '18/06/2012: tăng vốn điều lệ lên khoảng 733,3 tỷ đồng.', 'art:chart'],
  [2015, 'Vốn điều lệ 807 tỷ đồng', '23/06/2015: tăng vốn điều lệ lên khoảng 806,6 tỷ đồng.', 'art:chart'],
  [2016, 'Vốn điều lệ 903 tỷ đồng', '08/06/2016: tăng vốn điều lệ lên khoảng 903,4 tỷ đồng.', 'art:chart'],
  [2017, 'FTS chào sàn HOSE', '13/01/2017: cổ phiếu FTS giao dịch phiên đầu tiên trên HOSE, giá tham chiếu 18.000 đồng.\n06/06/2017: tăng vốn điều lệ lên khoảng 993,8 tỷ đồng.', 'art:bell'],
  [2019, 'Vượt mốc 1.000 tỷ đồng', '13/07/2019: tăng vốn điều lệ lên khoảng 1.202,4 tỷ đồng, đúng sinh nhật 12 tuổi.\n13/09/2019: được vinh danh công ty chứng khoán tiêu biểu giai đoạn 2018–2019.', 'art:medal'],
  [2020, 'Vốn điều lệ 1.323 tỷ đồng', '08/07/2020: tăng vốn điều lệ lên khoảng 1.322,7 tỷ đồng.', 'art:chart'],
  [2021, 'Vốn điều lệ 1.476 tỷ đồng', '16/08/2021: tăng vốn điều lệ lên khoảng 1.454,9 tỷ đồng.\n30/08/2021: tiếp tục tăng lên khoảng 1.475,7 tỷ đồng.', 'art:chart'],
  [2022, 'Vốn điều lệ 1.951 tỷ đồng', '12/2022: tăng vốn điều lệ lên khoảng 1.950,6 tỷ đồng.', 'art:chart'],
  [2023, 'Vượt mốc 2.000 tỷ đồng', '10/2023: tăng vốn điều lệ lên khoảng 2.145,6 tỷ đồng.', 'art:chart'],
  [2024, 'Vượt mốc 3.000 tỷ đồng', '07/06/2024: tăng vốn điều lệ lên khoảng 3.003,9 tỷ đồng.\n18/06/2024: tiếp tục tăng lên khoảng 3.059,2 tỷ đồng.', 'art:chart'],
  [2025, 'Vốn điều lệ 3.465 tỷ đồng', '06/06/2025: tăng vốn điều lệ lên khoảng 3.365,1 tỷ đồng.\n02/07/2025: tiếp tục tăng lên khoảng 3.465,0 tỷ đồng.', 'art:chart'],
  [2026, 'Chuẩn bị cho tuổi 20', '06/2026: tăng vốn điều lệ lên khoảng 3.811,5 tỷ đồng.', 'art:team'],
  [2027, 'Ga 20 năm', '13/07/2027: FPTS tròn 20 tuổi.\n24/10/2027: chi nhánh TP.HCM tròn 20 tuổi.', 'art:stage']
  ].forEach(function (y) { a('year', { nam: String(y[0]), title: y[1], body: y[2], img: y[3] }); });
  [['2007', '2010', 'Khởi hành', 'Thành lập công ty và ba điểm hoạt động: Hà Nội, TP.HCM, Đà Nẵng.'], ['2011', '2016', 'Bền bỉ', 'Bốn lần tăng vốn, từ 550 lên hơn 903 tỷ đồng.'], ['2017', '2021', 'Lên sàn', 'FTS niêm yết trên HOSE, vốn điều lệ vượt 1.000 tỷ đồng.'], ['2022', '2027', 'Tăng tốc', 'Vốn điều lệ từ gần 2.000 lên hơn 3.800 tỷ đồng, hướng đến tuổi 20.']]
    .forEach(function (s) { a('stage', { tu: s[0], den: s[1], title: s[2], body: s[3] }); });
  a('office', { title: 'Tòa nhà Citylight, Quận 1', thoigian: '2007', body: 'Sàn giao dịch đầu tiên của chi nhánh, tầng 3.' });
  a('office', { title: '159C Phan Đăng Lưu, Phú Nhuận', thoigian: 'Địa chỉ trong hồ sơ công ty', body: '' });
  n++; // giữ nguyên số thứ tự mã
  n += 3;
  a('award', { thoigian: '2017', title: 'Niêm yết trên HOSE', body: 'Mã chứng khoán FTS, phiên đầu tiên ngày 13/01/2017.' });
  a('award', { thoigian: '2017', title: 'Top 10 thị phần môi giới', body: 'Có mặt trong top 10 môi giới cổ phiếu tại cả HOSE và HNX, theo Báo cáo thường niên 2017.' });
  a('award', { thoigian: '2019', title: 'Công ty chứng khoán tiêu biểu', body: 'Vinh danh giai đoạn 2018–2019, theo Báo cáo thường niên 2019.' });
  // --- Câu hỏi từ dữ kiện công khai ---
  [['FPTS được cấp phép thành lập vào ngày nào?', '24/10/2007\n13/07/2007\n13/01/2017', 2], ['Chi nhánh TP.HCM thành lập ngày nào?', '24/10/2007\n09/06/2008\n04/12/2007', 1], ['Vốn điều lệ ban đầu của FPTS là bao nhiêu?', '100 tỷ đồng\n440 tỷ đồng\n200 tỷ đồng', 3], ['Cổ phiếu FTS niêm yết trên sàn nào?', 'HNX\nHOSE\nUPCoM', 2], ['FTS giao dịch phiên đầu tiên vào năm nào?', '2017\n2015\n2019', 1], ['Chi nhánh Đà Nẵng ra đời năm nào?', '2011\n2007\n2008', 3]]
    .forEach(function (q) { a('quiz', { title: q[0], luachon: q[1], dung: String(q[2]) }); });
  // --- Tên mục lấy từ file yêu cầu của FETE. Nội dung và ảnh bìa để trống ---
  function b(id, col, d) { R.push({ id: id, col: col, st: 'ok', by: 'mau', at: '2026-12-22T07:00:00.000Z', d: d }); }
  b('thi-logo', 'contest', { title: 'Thiết kế logo 20 năm', loai: 'Thiết kế' });
  b('thi-lichsu', 'contest', { title: 'Tìm hiểu lịch sử CTCP Chứng khoán FPT chi nhánh TPHCM', loai: 'Trắc nghiệm' });
  b('thi-anh', 'contest', { title: 'Cuộc thi ảnh và video', loai: 'Ảnh và video' });
  b('thi-tranh', 'contest', { title: 'Vẽ tranh thiếu nhi', loai: 'Thiếu nhi' });
  b('thi-minigame', 'contest', { title: 'Minigame theo tháng', loai: 'Minigame' });
  b('thi-binhchon', 'contest', { title: 'Bình chọn khoảnh khắc ấn tượng', loai: 'Bình chọn' });
  b('alb-phongban', 'album', { title: 'Ảnh tập thể các phòng ban', loai: 'Phòng ban' });
  b('alb-hautruong', 'album', { title: 'Hình ảnh hậu trường', loai: 'Hậu trường' });
  b('alb-noibo', 'album', { title: 'Hoạt động nội bộ qua các năm', loai: 'Sự kiện' });
  var U = { fete: { name: 'Quản trị xem thử', dept: 'Ban FETE', role: 'admin' } };
  // --- Quá trình tăng vốn: số liệu do FETE cung cấp ngày 25/12/2026. Mỗi dòng: thời gian|số tiền (đồng)|nội dung ---
  var TV = ['13/7/2007|200.000.000.000|Thành lập Công ty.',
    '11/2007|440.000.000.000|Phát hành cho cổ đông hiện hữu và cán bộ công nhân viên với số lượng là 24.000.000 cổ phiếu.',
    '4/2011|550.000.000.000|Tăng vốn từ việc phát hành 11.000.000 cổ phiếu riêng lẻ cho SBI Securities.',
    '6/2012|733.323.900.000|Tăng vốn từ chia thưởng cổ phiếu theo tỷ lệ 3:1 cho cổ đông hiện hữu.',
    '6/2015|806.648.700.000|Tăng vốn cổ phần từ nguồn vốn chủ sở hữu, tỷ lệ 10:1 cho cổ đông hiện hữu.',
    '6/2016|903.437.270.000|Phát hành cổ phiếu để trả cổ tức cho cổ đông, tỷ lệ 12%.',
    '6/2017|993.769.520.000|Phát hành cổ phiếu để trả cổ tức cho cổ đông, tỷ lệ 10%.',
    '6/2018|1.093.136.880.000|Phát hành cổ phiếu để trả cổ tức cho cổ đông, tỷ lệ 10%.',
    '6/2019|1.202.440.510.000|Phát hành cổ phiếu để trả cổ tức cho cổ đông, tỷ lệ 10%.',
    '7/2020|1.322.673.490.000|Phát hành cổ phiếu tăng vốn từ nguồn vốn chủ sở hữu cho cổ đông hiện hữu, tỷ lệ 10%.',
    '6/2021|1.454.930.970.000|Phát hành cổ phiếu tăng vốn từ nguồn vốn chủ sở hữu cho cổ đông hiện hữu, tỷ lệ 10%.',
    '7/2021|1.475.672.970.000|Phát hành cổ phiếu theo chương trình lựa chọn cho người lao động trong Công ty năm 2021.',
    '9/2022|1.950.599.510.000|Phát hành cổ phiếu theo chương trình lựa chọn cho người lao động trong Công ty năm 2022. Phát hành cổ phiếu tăng vốn từ nguồn vốn chủ sở hữu cho cổ đông hiện hữu, tỷ lệ 20%. Phát hành cổ phiếu cho cổ đông hiện hữu với giá 10.000 đồng/cổ phần, tỷ lệ 10%.',
    '6/2023|2.145.649.870.000|Phát hành cổ phiếu tăng vốn từ nguồn vốn chủ sở hữu cho cổ đông hiện hữu, tỷ lệ 10%.',
    '6/2024|3.003.894.160.000|Phát hành cổ phiếu tăng vốn từ nguồn vốn chủ sở hữu cho cổ đông hiện hữu, tỷ lệ 40%.',
    '6/2024|3.059.193.660.000|Phát hành cổ phiếu theo chương trình lựa chọn cho người lao động trong Công ty năm 2024.',
    '6/2025|3.365.096.090.000|Phát hành cổ phiếu tăng vốn từ nguồn vốn chủ sở hữu cho cổ đông hiện hữu, tỷ lệ 10%.',
    '7/2025|3.464.980.090.000|Phát hành cổ phiếu theo chương trình lựa chọn cho người lao động trong Công ty năm 2025.'];
  /* Đưa bảng trên vào dữ liệu đang có, chỉ chạy một lần, giữ nguyên phần quản trị viên tự viết. Trả về các dòng đã đổi. */
  function nang(rows) {
    var set = rows.filter(function (r) { return r.col === 'set'; })[0], out = [], by = {}, cu = /^[\d\/]+: (tăng vốn điều lệ|tiếp tục tăng) lên/;
    if (!set || set.d.tangvon) return out;
    set.d.tangvon = TV.join('\n'); out.push(set);
    if (!/^2018\|/m.test(set.d.von || '')) set.d.von = String(set.d.von || '').replace(/^(2017\|.*)$/m, '$1\n2018|1093');
    TV.slice(1).forEach(function (l) {
      var p = l.split('|'), y = p[0].slice(-4), ty = Math.round(p[1].replace(/\./g, '') / 1e8) / 10, t = String(ty).split('.');
      (by[y] = by[y] || []).push(p[0] + ': vốn điều lệ đạt ' + t[0].replace(/\B(?=(\d{3})+$)/g, '.') + (t[1] ? ',' + t[1] : '') + ' tỷ đồng. ' + p[2]);
    });
    if (!rows.some(function (r) { return r.col === 'year' && r.d.nam === '2018'; })) {
      var m = { id: 'moc-2018', col: 'year', st: 'ok', by: 'mau', at: '2026-12-25T14:45:00.000Z', d: { nam: '2018', title: 'Vượt mốc 1.000 tỷ đồng', body: by[2018].join('\n') } };
      rows.push(m); out.push(m);
    }
    rows.forEach(function (r) {
      if (r.col !== 'year' || !by[r.d.nam]) return;
      var a = String(r.d.body || '').split('\n'), i = a.findIndex(function (x) { return cu.test(x); }); if (i < 0) return;
      a[i] = by[r.d.nam].join('\n'); r.d.body = a.filter(function (x) { return !cu.test(x); }).join('\n');
      if (r.d.nam === '2019' && r.d.title === 'Vượt mốc 1.000 tỷ đồng') r.d.title = 'Công ty chứng khoán tiêu biểu';
      out.push(r);
    });
    return out;
  }
  nang(R);
  return { rows: R, users: U, live: R, nang: nang };
})();
