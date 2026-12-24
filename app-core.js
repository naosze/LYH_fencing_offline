const OFFLINE_STORAGE_KEY = 'lyh_fencing_offline_db_v1';
const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

let lang = 'zh';
try {
  lang = localStorage.getItem('fencing_lang_offline') || 'zh';
} catch (e) { lang = 'zh'; }

const I18N = {
  zh: {
    btn_back:'⬅️ 返回', offline_badge:'📴 離線查詢',
    off_hero_title:'離線查詢模式 · 尚未載入比賽資料',
    off_hero_desc:'請選擇由雲端版匯出的備份檔（fencing_backup_xxxx.json）。匯入後會自動儲存在此裝置，之後在大陸或沒網路時也能隨時開啟查閱！',
    off_btn_import:'📂 匯入 / 更新本機 JSON 備份檔',
    off_btn_export:'💾 匯出目前已載入的 JSON 備份',
    off_btn_clear:'🗑️ 清除此裝置的離線快取',
    off_card_title:'📂 本機離線 JSON 資料庫',
    off_note:'💡 提示：目前為離線查詢模式（支援全總表、賽事折疊、10分制評分篩選、對手 H2H、標籤、檢討、教練錦囊與團體賽序）。若在中國大陸無法連 Google，YouTube 影片將無法播放，但所有文字與時間點紀錄均可正常查看。',
    nav_summary:'總表', nav_lookup:'對手/標籤', nav_local_json:'本機資料',
    sum_mode_bouts:'📋 全部資料總表', sum_mode_tour:'🏆 按賽事折疊', exp_all:'➕ 展開全部', col_all:'➖ 全部收合',
    sum_search_ph:'🔍 搜尋賽事、對手、檢討...', btn_filter:'🎛️ 篩選', btn_reset_filter:'重設',
    opt_all_month:'全部月份', opt_all_stage:'全部賽制', opt_all_res:'全部勝負', opt_win:'只看勝', opt_loss:'只看負',
    sc_basis_avg:'📊 基準: 綜合平均', sc_basis_auto:'🤖 基準: APP評分', sc_basis_self:'📝 基準: 自評分', sc_basis_coach:'👨‍🏫 基準: 教練分',
    sc_sort_date:'🕒 按日期 (最新)', sc_sort_desc:'🌟 表現最好 (高→低)', sc_sort_asc:'⚠️ 表現待改進 (低→高)',
    sc_perf_all:'全部表現', sc_perf_good:'🌟 好 (≥7分)', sc_perf_mid:'⚖️ 一般 (5~6.9)', sc_perf_bad:'⚠️ 待改進 (<5分)', sc_perf_un:'❓ 尚未評分',
    lk_search_ph:'🔍 搜尋對手姓名／屬會...', sort_recent:'🕒 最新對戰', sort_count:'🔥 次數多→少', sort_name:'🔤 姓名 A-Z',
    col_date:'日期/式', col_comp:'賽事', col_opp:'對手', col_score:'得分/評', col_yt:'片', col_cn:'評',
    col_rem:'學生檢討/<br>教練錦囊', th_tour:'賽事 / 日期', th_stat:'戰績 / 評分',
    lbl_tour_full:'賽事全名：', lbl_club:'對手屬會/隊伍：', lbl_review:'學生檢討：', lbl_orig:'原文：', no_review:'暫無檢討',
    no_data:'暫無比賽紀錄', no_opp:'暫無對手紀錄', not_found:'未找到',
    btn_watch:'▶ 睇片 ↗', btn_res:'📊 成績 ↗', btn_res_full:'📊 賽會成績 ↗', btn_jump_sum:'📊 總表定位',
    coach_tip:'👨‍🏫 教練錦囊', expand:'▾ 展開', collapse:'▴ 收合', latest_tag:'[最新]',
    hand_l:'⚠️ 左手劍', hand_r:'右手劍', hand_u:'慣用手: 未標',
    ref_opp:'📌 參考場次（隊友）', team_lbl:'團體', bout_w:'勝', bout_l:'負',
    nb_match:'NEW', nb_rem:'NEW 檢討', nb_cn:'NEW 錦囊', nb_vid:'NEW 片',
    lu_none:'🕒 暫無更新紀錄', lu_recent:'🕒 最近更新紀錄', lu_match:'新比賽', lu_remark:'新檢討', lu_coach:'新錦囊', lu_video:'新影片'
  },
  en: {
    btn_back:'⬅️ Back', offline_badge:'📴 Offline Mode',
    off_hero_title:'Offline Query Mode · No JSON Loaded Yet',
    off_hero_desc:'Select your exported backup file (fencing_backup_xxxx.json). Once imported, it is saved in this device so you can search & view everything offline anytime!',
    off_btn_import:'📂 Import / Update Local JSON Backup',
    off_btn_export:'💾 Export Currently Loaded JSON',
    off_btn_clear:'🗑️ Clear Local Offline Cache',
    off_card_title:'📂 Local Offline JSON Database',
    off_note:'💡 Note: You are in Offline Query Mode (supports Summary, Tournament folders, 10-pt ratings & filters, Opponent H2H, Tags, Reviews, Coach Tips & Team Relay logs). YouTube links cannot play without Google access, but all notes and timestamps remain viewable.',
    nav_summary:'Summary', nav_lookup:'Opponents', nav_local_json:'Local JSON',
    sum_mode_bouts:'📋 All Bouts', sum_mode_tour:'🏆 By Tournament', exp_all:'➕ Expand All', col_all:'➖ Collapse All',
    sum_search_ph:'🔍 Search event, opponent, score...', btn_filter:'🎛️ Filter', btn_reset_filter:'Reset',
    opt_all_month:'All Months', opt_all_stage:'All Stages', opt_all_res:'All Results', opt_win:'Wins Only', opt_loss:'Losses Only',
    sc_basis_avg:'📊 Basis: Combined Avg', sc_basis_auto:'🤖 Basis: APP Score', sc_basis_self:'📝 Basis: Self-Rating', sc_basis_coach:'👨‍🏫 Basis: Coach Score',
    sc_sort_date:'🕒 By Date (Newest)', sc_sort_desc:'🌟 Best First (High→Low)', sc_sort_asc:'⚠️ Needs Work (Low→High)',
    sc_perf_all:'All Scores', sc_perf_good:'🌟 Good (≥7)', sc_perf_mid:'⚖️ Fair (5~6.9)', sc_perf_bad:'⚠️ Needs Work (<5)', sc_perf_un:'❓ Unrated',
    lk_search_ph:'🔍 Search opponent or club...', sort_recent:'🕒 Most Recent', sort_count:'🔥 Most Bouts', sort_name:'🔤 Name A-Z',
    col_date:'Date/Stg', col_comp:'Event', col_opp:'Opponent', col_score:'Score/Sc', col_yt:'Vid', col_cn:'Tip',
    col_rem:'Review /<br>Coach Tip', th_tour:'Event / Date', th_stat:'Record / Score',
    lbl_tour_full:'Event: ', lbl_club:'Club/Team: ', lbl_review:'Review: ', lbl_orig:'Original: ', no_review:'No review yet',
    no_data:'No bouts recorded', no_opp:'No opponents yet', not_found:'Not found',
    btn_watch:'▶ Video ↗', btn_res:'📊 Results ↗', btn_res_full:'📊 Results ↗', btn_jump_sum:'📊 Locate',
    coach_tip:'👨‍🏫 Coach Tip', expand:'▾ More', collapse:'▴ Less', latest_tag:'[Latest]',
    hand_l:'⚠️ Left', hand_r:'Right', hand_u:'Hand: ?',
    ref_opp:'📌 Ref Bout (Team)', team_lbl:'Team', bout_w:'W', bout_l:'L',
    nb_match:'NEW', nb_rem:'NEW Rev', nb_cn:'NEW Tip', nb_vid:'NEW Vid',
    lu_none:'🕒 No updates yet', lu_recent:'🕒 Recent Updates', lu_match:'New Match', lu_remark:'New Review', lu_coach:'New Tip', lu_video:'New Video'
  }
};
function t(k){ return (I18N[lang] && I18N[lang][k]) || I18N.zh[k] || k; }

function applyStaticI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  if ($('langToggle')) $('langToggle').textContent = (lang === 'en') ? '🌐 中' : '🌐 Eng';
  if ($('coachToggle')) $('coachToggle').textContent = t('offline_badge');
  if ($('navSettingsLabel')) $('navSettingsLabel').textContent = t('nav_local_json');
}
function toggleLang(){
  lang = (lang === 'zh') ? 'en' : 'zh';
  try { localStorage.setItem('fencing_lang_offline', lang); } catch (e) {}
  applyStaticI18n();
  refreshAll();
}

let db = {
  hailey: { matches: [], team_logs: {}, activity_log: [], tour_ratings: {} },
  hayden: { matches: [], team_logs: {}, activity_log: [], tour_ratings: {} },
  opponents: [],
  shares: []
};
let offlineMeta = { exported_at: '', imported_at: '', filename: '' };
let currentKidId = 'hailey', currentTab = 'summary', summaryMode = 'bouts';
let oppSort = 'recent', selectedTag = '';
try { oppSort = localStorage.getItem('fencing_opp_sort') || 'recent'; } catch (e) {}
let navHistory = [];
let expandedTourKeys = new Set(), expandedBoutIds = new Set(), expandedRemarkIds = new Set(), expandedTeamLogKeys = new Set();
let oppBoutToggleState = {}, latestUpdatesCache = [], currentSummaryGroups = [];

const $ = id => document.getElementById(id);
function esc(s){ return s ? String(s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])) : ''; }
function safeStr(s){ return s == null ? '' : String(s); }
function extractYtId(u){ const m = safeStr(u).match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|shorts\/)|[?&]v=)([a-zA-Z0-9_-]{11})/); return m ? m[1] : ''; }
function ytJumpUrl(u, sec){ const id = extractYtId(u); return id ? `https://youtu.be/${id}?t=${sec}` : (u || '#'); }
function isWithin14Days(iso){ if (!iso) return false; const ts = Date.parse(iso); return !isNaN(ts) && (Date.now() - ts) >= 0 && (Date.now() - ts) <= TWO_WEEKS_MS; }

function scrollToTop(){ window.scrollTo({ top: 0, behavior: 'smooth' }); }
window.addEventListener('scroll', () => { const b = $('scrollTopBtn'); if (b) b.classList.toggle('hidden', (window.scrollY || 0) < 140); }, { passive: true });
function applyTheme(id){ document.body.className = (id === 'hayden') ? 'theme-hayden' : 'theme-hailey'; }

// ===== 本機離線 JSON 存取 =====
function hasAnyOfflineData(){
  return ((db.hailey?.matches?.length || 0) + (db.hayden?.matches?.length || 0) + (db.opponents?.length || 0)) > 0;
}
function loadOfflineDbFromStorage(){
  try {
    const raw = localStorage.getItem(OFFLINE_STORAGE_KEY); if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || !data.hailey || !data.hayden) return false;
    db = {
      hailey: { kid_id:'hailey', kid_name:'Hailey', default_weapon:data.hailey.default_weapon||'花劍', matches:data.hailey.matches||[], team_logs:data.hailey.team_logs||{}, tour_ratings:data.hailey.tour_ratings||{}, activity_log:data.hailey.activity_log||[] },
      hayden: { kid_id:'hayden', kid_name:'Hayden', default_weapon:data.hayden.default_weapon||'花劍', matches:data.hayden.matches||[], team_logs:data.hayden.team_logs||{}, tour_ratings:data.hayden.tour_ratings||{}, activity_log:data.hayden.activity_log||[] },
      opponents: data.opponents || [],
      shares: data.shares || []
    };
    offlineMeta = { exported_at: data.exported_at || '', imported_at: data.imported_at || '', filename: data.filename || '' };
    return true;
  } catch (e) { return false; }
}
function saveOfflineDbToStorage(payload){
  try {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (e) {
    alert(lang === 'en' ? '⚠️ Loaded into memory, but browser storage quota exceeded.' : '⚠️ 已匯入畫面查詢，但瀏覽器空間不足，關閉分頁後可能需要重新匯入。');
    return false;
  }
}
function triggerOfflineJsonImport(){ const inp = $('offlineJsonInput'); if (inp) { inp.value = ''; inp.click(); } }
function handleOfflineJsonFile(inp){
  const file = inp.files && inp.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    inp.value = '';
    try {
      const data = JSON.parse(e.target.result);
      if (!data || !data.hailey || !Array.isArray(data.hailey.matches) || !data.hayden || !Array.isArray(data.hayden.matches) || !Array.isArray(data.opponents)) {
        return alert(lang === 'en' ? '❌ Invalid backup JSON format!' : '❌ 無效的 JSON 備份檔格式（請選擇從雲端版下載的 fencing_backup_xxx.json）');
      }
      const nowIso = new Date().toISOString();
      const payload = {
        exported_at: data.exported_at || '', imported_at: nowIso, filename: file.name || '', version: data.version || 1,
        hailey: { kid_id:'hailey', kid_name:'Hailey', default_weapon:data.hailey.default_weapon||'花劍', matches:data.hailey.matches, team_logs:data.hailey.team_logs||{}, tour_ratings:data.hailey.tour_ratings||{}, activity_log:data.hailey.activity_log||[] },
        hayden: { kid_id:'hayden', kid_name:'Hayden', default_weapon:data.hayden.default_weapon||'花劍', matches:data.hayden.matches, team_logs:data.hayden.team_logs||{}, tour_ratings:data.hayden.tour_ratings||{}, activity_log:data.hayden.activity_log||[] },
        opponents: data.opponents, shares: data.shares || []
      };
      db = { hailey: payload.hailey, hayden: payload.hayden, opponents: payload.opponents, shares: payload.shares };
      offlineMeta = { exported_at: payload.exported_at, imported_at: payload.imported_at, filename: payload.filename };
      saveOfflineDbToStorage(payload);
      expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState = {};
      refreshAll(); switchTab('summary');
      alert(lang === 'en'
        ? `✅ Imported! Hailey: ${db.hailey.matches.length} | Hayden: ${db.hayden.matches.length} | Opponents: ${db.opponents.length}`
        : `✅ 已匯入離線資料庫！Hailey ${db.hailey.matches.length} 場 ｜ Hayden ${db.hayden.matches.length} 場 ｜ 對手 ${db.opponents.length} 位`);
    } catch (err) { alert('❌ JSON Error: ' + err.message); }
  };
  reader.readAsText(file, 'UTF-8');
}
function exportOfflineJsonCopy(){
  if (!hasAnyOfflineData()) return alert(lang === 'en' ? 'No data loaded yet!' : '目前尚未匯入任何 JSON 資料！');
  const today = new Date().toISOString().slice(0, 10);
  const payload = { exported_at: offlineMeta.exported_at || new Date().toISOString(), version: 1, hailey: db.hailey || {}, hayden: db.hayden || {}, opponents: db.opponents || [], shares: db.shares || [] };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `fencing_backup_${today}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function clearOfflineCache(){
  if (!confirm(lang === 'en' ? 'Clear offline JSON cache on this device?' : '確定清除此裝置暫存的離線 JSON 資料？')) return;
  try { localStorage.removeItem(OFFLINE_STORAGE_KEY); } catch (e) {}
  db = { hailey:{matches:[],team_logs:{},activity_log:[],tour_ratings:{}}, hayden:{matches:[],team_logs:{},activity_log:[],tour_ratings:{}}, opponents:[], shares:[] };
  offlineMeta = { exported_at: '', imported_at: '', filename: '' };
  expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState = {};
  refreshAll();
}
function renderOfflinePanel(){
  const hasData = hasAnyOfflineData();
  $('offlineEmptyCard')?.classList.toggle('hidden', hasData);
  const bar = $('offlineStatusBar');
  if (bar) {
    if (hasData) {
      bar.classList.remove('hidden');
      const dtStr = offlineMeta.exported_at ? fmtUpdateTime(offlineMeta.exported_at) : (offlineMeta.imported_at ? fmtUpdateTime(offlineMeta.imported_at) : '');
      const h1 = db.hailey?.matches?.length || 0, h2 = db.hayden?.matches?.length || 0;
      const txt = lang === 'en'
        ? `📴 Offline JSON${dtStr ? ' (' + dtStr + ')' : ''} · Hailey ${h1} / Hayden ${h2}`
        : `📴 離線查詢中${dtStr ? ' · 備份於 ' + dtStr : ''}（Hailey ${h1}場 / Hayden ${h2}場）`;
      bar.innerHTML = `<span style="font-weight:700">${esc(txt)}</span><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:3px 9px" onclick="triggerOfflineJsonImport()">📂 ${lang === 'en' ? 'Update JSON' : '換新 JSON'}</button>`;
    } else bar.classList.add('hidden');
  }
  const statsEl = $('offlineDbStats');
  if (statsEl) {
    if (!hasData) {
      statsEl.innerHTML = `<span style="color:var(--muted)">${esc(t('off_hero_title'))}</span>`;
    } else {
      const expStr = offlineMeta.exported_at ? new Date(offlineMeta.exported_at).toLocaleString() : '-';
      const impStr = offlineMeta.imported_at ? new Date(offlineMeta.imported_at).toLocaleString() : '-';
      statsEl.innerHTML = lang === 'en'
        ? `<div><b>File:</b> ${esc(offlineMeta.filename || 'Cached')}</div><div><b>Backup Date:</b> ${esc(expStr)}</div><div><b>Imported At:</b> ${esc(impStr)}</div><div><b>Data:</b> Hailey ${db.hailey?.matches?.length || 0} bouts · Hayden ${db.hayden?.matches?.length || 0} bouts · ${db.opponents?.length || 0} opponents</div>`
        : `<div><b>檔案名稱：</b>${esc(offlineMeta.filename || '瀏覽器快取')}</div><div><b>雲端備份時間：</b>${esc(expStr)}</div><div><b>匯入本機時間：</b>${esc(impStr)}</div><div><b>資料統計：</b>Hailey ${db.hailey?.matches?.length || 0} 場 ｜ Hayden ${db.hayden?.matches?.length || 0} 場 ｜ 對手 ${db.opponents?.length || 0} 位</div>`;
    }
  }
}

// ===== 10分制劍擊評分系統 =====
function sanitizeScoreVal(v){
  if (v === null || v === undefined || v === '') return null;
  const n = Math.round(Number(v));
  return (!isNaN(n) && n >= 1 && n <= 10) ? n : null;
}
function round1(x){ return Math.round(x * 10) / 10; }
function scoreColorClass(v){
  if (v === null || v === undefined || isNaN(v)) return 'sc-muted';
  return v >= 7 ? 'sc-good' : (v >= 5 ? 'sc-mid' : 'sc-bad');
}
function calcBoutAutoScore(m){
  if (!m || m.is_reference) return null;
  const my = Number(m.my_score) || 0, opp = Number(m.opp_score) || 0;
  if (my === 0 && opp === 0 && m.stage === 'Team') return null;
  let isWin = false, isDraw = false;
  if (m.result === 'W') isWin = true;
  else if (m.result === 'L') isWin = false;
  else { if (my > opp) isWin = true; else if (my === opp) isDraw = true; }
  let val = 0;
  if (isWin) val = my > 0 ? (6.0 + 4.0 * Math.max(0, (my - opp) / my)) : 6.0;
  else if (isDraw) val = 5.5;
  else val = opp > 0 ? (5.5 * (my / opp)) : 0;
  return round1(Math.min(10, Math.max(0, val)));
}
function getBoutScores(m){
  return { auto: calcBoutAutoScore(m), self: sanitizeScoreVal(m.self_score), coach: sanitizeScoreVal(m.coach_score), selfAvg: false, coachAvg: false };
}
function calcTourAutoScore(matches){
  const nonRef = (matches || []).filter(m => !m.is_reference);
  if (!nonRef.length) return null;
  const ind = nonRef.filter(m => m.result === 'W' || m.result === 'L');
  let winRate = null;
  if (ind.length > 0) {
    winRate = ind.filter(m => m.result === 'W').length / ind.length;
  } else {
    const scored = nonRef.filter(m => (Number(m.my_score) || 0) > 0 || (Number(m.opp_score) || 0) > 0);
    if (!scored.length) return null;
    let pts = 0;
    scored.forEach(m => { const my = Number(m.my_score) || 0, opp = Number(m.opp_score) || 0; if (my > opp) pts += 1; else if (my === opp) pts += 0.5; });
    winRate = pts / scored.length;
  }
  const totMy = nonRef.reduce((s, m) => s + (Number(m.my_score) || 0), 0);
  const totOpp = nonRef.reduce((s, m) => s + (Number(m.opp_score) || 0), 0);
  const touchRatio = (totMy + totOpp) > 0 ? (totMy / (totMy + totOpp)) : 0.5;
  return round1(Math.min(10, Math.max(0, 10 * (0.6 * winRate + 0.4 * touchRatio))));
}
function getTourScores(g){
  const tr = (db[currentKidId]?.tour_ratings || {})[g.key] || {};
  const manualSelf = sanitizeScoreVal(tr.self_score), manualCoach = sanitizeScoreVal(tr.coach_score);
  const nonRef = (g.matches || []).filter(m => !m.is_reference);
  const sVals = nonRef.map(m => sanitizeScoreVal(m.self_score)).filter(v => v !== null);
  const cVals = nonRef.map(m => sanitizeScoreVal(m.coach_score)).filter(v => v !== null);
  let self = manualSelf, selfAvg = false;
  if (self === null && sVals.length) { self = round1(sVals.reduce((a, b) => a + b, 0) / sVals.length); selfAvg = true; }
  let coach = manualCoach, coachAvg = false;
  if (coach === null && cVals.length) { coach = round1(cVals.reduce((a, b) => a + b, 0) / cVals.length); coachAvg = true; }
  return { auto: calcTourAutoScore(g.matches), self, coach, selfAvg, coachAvg, manualSelf, manualCoach };
}
function getBasisScore(sc, basis){
  if (basis === 'auto') return sc.auto;
  if (basis === 'self') return sc.self;
  if (basis === 'coach') return sc.coach;
  const arr = [sc.auto, sc.self, sc.coach].filter(v => v !== null && v !== undefined && !isNaN(v));
  return arr.length ? round1(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
}
function matchesPerfFilter(sc, basis, pf){
  if (pf === 'ALL') return true;
  const val = getBasisScore(sc, basis);
  if (pf === 'UNRATED') {
    if (basis === 'self') return sc.self === null;
    if (basis === 'coach') return sc.coach === null;
    if (basis === 'auto') return sc.auto === null;
    return sc.self === null && sc.coach === null;
  }
  if (val === null) return false;
  if (pf === 'GOOD') return val >= 7;
  if (pf === 'MID') return val >= 5 && val < 7;
  if (pf === 'BAD') return val < 5;
  return true;
}
function fmtScNum(v){
  if (v === null || v === undefined || isNaN(v)) return '';
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}
function renderScoreChipsHtml(sc, opts){
  const o = opts || {}, clsSm = o.sm ? ' sm' : '', parts = [];
  if (sc.auto !== null) parts.push(`<span class="sc-chip${clsSm} ${scoreColorClass(sc.auto)}" title="APP Score">🤖${sc.auto.toFixed(1)}</span>`);
  if (sc.self !== null) parts.push(`<span class="sc-chip${clsSm} ${scoreColorClass(sc.self)}" title="Self Rating">📝${sc.selfAvg ? '~' : ''}${fmtScNum(sc.self)}</span>`);
  if (sc.coach !== null) parts.push(`<span class="sc-chip${clsSm} ${scoreColorClass(sc.coach)}" title="Coach Rating">👨‍🏫${sc.coachAvg ? '~' : ''}${fmtScNum(sc.coach)}</span>`);
  if (!parts.length) return '';
  return `<div class="sc-chip-row" style="${o.right ? 'justify-content:flex-end' : ''}">${parts.join('')}</div>`;
}

// ===== 通用顯示輔助 =====
function getScoreColorClass(m){
  if (m.result === 'W' || m.result === 'L') return m.result;
  if (m.stage === 'Team' && (Number(m.my_score) > 0 || Number(m.opp_score) > 0)) {
    if (Number(m.my_score) > Number(m.opp_score)) return 'W';
    if (Number(m.my_score) < Number(m.opp_score)) return 'L';
  }
  return 'Team';
}
function ytIconBtn(url, variant, title){
  return url ? `<a class="yt-play-icon ${variant || ''}" href="${esc(url)}" target="_blank" onclick="event.stopPropagation();" title="${esc(title || 'Video')}">▶</a>` : '';
}
function getDisplayOpp(m){
  if (m.is_reference || m.opponent_id === '__REF__') return { name: t('ref_opp'), handedness: 'Unknown', club_school: m.opponent_team || '', isRef: true };
  return db.opponents.find(o => o.opponent_id === m.opponent_id) || { name: (lang === 'en' ? 'Unknown' : '未知對手'), handedness: 'Unknown', club_school: '', isRef: false };
}
function getLatestTourKey(matches){ const groups = getTournamentGroups(matches || []); return groups.length ? groups[0].key : ''; }
function getMatchTourKey(m){ const comp = safeStr(m.competition || '常規賽事').trim(), d = safeStr(m.date).trim(); return (d ? d.slice(0, 7) : '未定日期') + '||' + comp; }
function getNewBadgesHtml(m, latestTourKey, opts){
  const o = opts || { match: true, rem: true, cn: true, vid: true }, out = [];
  if (o.match && latestTourKey && getMatchTourKey(m) === latestTourKey) out.push(`<span class="new-badge nb-match">${t('nb_match')}</span>`);
  if (o.rem && (safeStr(m.remark).trim() || (m.remark_points && m.remark_points.length) || sanitizeScoreVal(m.self_score) !== null) && isWithin14Days(m.remark_at)) out.push(`<span class="new-badge nb-rem">${t('nb_rem')}</span>`);
  if (o.cn && (safeStr(m.coach_note).trim() || sanitizeScoreVal(m.coach_score) !== null) && isWithin14Days(m.coach_note_at)) out.push(`<span class="new-badge nb-cn">${t('nb_cn')}</span>`);
  if (o.vid && safeStr(m.youtube_url).trim() && isWithin14Days(m.video_at)) out.push(`<span class="new-badge nb-vid">${t('nb_vid')}</span>`);
  return out.join('');
}
function renderStudentReviewHtml(m, opts){
  const o = opts || {}, pts = (m.remark_points || []).map(x => safeStr(x).trim()).filter(Boolean), raw = safeStr(m.remark).trim();
  const sNew = (o.showNewBadge && (pts.length || raw) && isWithin14Days(m.remark_at)) ? `<span class="new-badge nb-rem">${t('nb_rem')}</span> ` : '';
  if (!pts.length && !raw) return o.showEmpty ? `<div class="remark-text" style="margin:2px 0;color:var(--muted)">${esc(t('no_review'))}</div>` : '';
  if (pts.length) {
    const ul = `${sNew}<ul class="rev-points">${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
    const orig = raw ? `<div class="rev-orig-box"><span style="font-weight:700;font-size:10.5px">${t('lbl_orig')}</span>${esc(raw)}</div>` : '';
    return ul + orig;
  }
  return `${sNew}<div class="remark-text" style="margin:2px 0">${esc(raw)}</div>`;
}
function renderCoachNoteHtml(m){
  const note = safeStr(m.coach_note).trim(), cs = sanitizeScoreVal(m.coach_score);
  if (!note && cs === null) return '';
  const nb = isWithin14Days(m.coach_note_at) ? `<span class="new-badge nb-cn">${t('nb_cn')}</span>` : '';
  const scPill = cs !== null ? `<span class="sc-chip ${scoreColorClass(cs)}" style="margin-left:4px">⭐ ${cs}/10</span>` : '';
  return `<div class="coach-box"><div class="coach-box-title"><span>${t('coach_tip')} ${scPill} ${nb}</span></div>${note ? `<div class="coach-box-text">${esc(note)}</div>` : ''}</div>`;
}
function showStatHint(msg){
  const el = $('statsHint'); if (!el) return;
  if (!el.classList.contains('hidden') && el.textContent === msg) { el.classList.add('hidden'); return; }
  el.textContent = msg; el.classList.remove('hidden');
}

function fmtUpdateTime(iso){
  if (!iso) return '';
  const d = new Date(iso); if (isNaN(d.getTime())) return safeStr(iso).slice(5, 16).replace('T', ' ');
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function formatLogLine(it){
  const typeLbl = it.type === 'remark' ? t('lu_remark') : (it.type === 'coach_note' ? t('lu_coach') : (it.type === 'video' ? t('lu_video') : t('lu_match')));
  const timeStr = fmtUpdateTime(it.ts);
  const detail = it.opp ? `${it.comp ? it.comp + ' ' : ''}vs ${it.opp}` : `${it.comp || ''}${it.count > 1 ? ` (${it.count}${lang === 'en' ? ' bouts' : '場'})` : ''}`;
  return `${timeStr ? timeStr + ' - ' : ''}[${typeLbl}] ${detail.trim()}`;
}
function renderLatestUpdateBar(){
  const kid = db[currentKidId] || {};
  let logs = [...(kid.activity_log || [])];
  if (!logs.length && (kid.matches || []).length) {
    const latest = [...kid.matches].sort((a, b) => safeStr(b.updated_at || b.date).localeCompare(safeStr(a.updated_at || a.date)))[0];
    if (latest) {
      const opp = getDisplayOpp(latest);
      logs = [{ ts: latest.updated_at || (latest.date + 'T00:00:00'), type: 'match', comp: latest.competition, opp: opp.isRef ? '' : opp.name, count: 1, match_id: latest.match_id }];
    }
  }
  latestUpdatesCache = logs.slice(0, 8);
  const txtEl = $('latestUpdateText'), moreBtn = $('latestUpdateMoreBtn'), menu = $('latestUpdateMenu');
  if (menu) menu.classList.add('hidden');
  if (!latestUpdatesCache.length) {
    if (txtEl) txtEl.textContent = t('lu_none');
    if (moreBtn) moreBtn.classList.add('hidden');
    return;
  }
  if (txtEl) txtEl.textContent = '🔔 ' + formatLogLine(latestUpdatesCache[0]);
  if (moreBtn) moreBtn.classList.toggle('hidden', latestUpdatesCache.length <= 1);
  if (menu) {
    menu.innerHTML = `<div style="font-size:11px;font-weight:800;color:var(--primary);padding:3px 6px 5px">${esc(t('lu_recent'))}</div>` +
      latestUpdatesCache.map(it => `<div class="lu-item" onclick="jumpFromUpdateLog('${esc(it.match_id)}')">${esc(formatLogLine(it))}</div>`).join('');
  }
}
function onLatestUpdateClick(){ if (latestUpdatesCache[0] && latestUpdatesCache[0].match_id) jumpFromUpdateLog(latestUpdatesCache[0].match_id); }
function toggleLatestUpdateMenu(e){ e.stopPropagation(); $('latestUpdateMenu')?.classList.toggle('hidden'); }
function jumpFromUpdateLog(matchId){ $('latestUpdateMenu')?.classList.add('hidden'); if (matchId) jumpToMatchDetail(matchId); }
document.addEventListener('click', e => { if (!e.target.closest('#latestUpdateWrap')) $('latestUpdateMenu')?.classList.add('hidden'); });

function getOppSortMeta(oppId, kidMatches){
  const list = kidMatches.filter(m => m.opponent_id === oppId);
  let latestDate = '', latestUpdated = '';
  list.forEach(m => { const d = safeStr(m.date), u = safeStr(m.updated_at); if (d > latestDate) latestDate = d; if (u > latestUpdated) latestUpdated = u; });
  return { count: list.length, latestDate, latestUpdated };
}
function sortOpponentsList(oppArr, kidMatches){
  const map = {}; oppArr.forEach(o => { map[o.opponent_id] = getOppSortMeta(o.opponent_id, kidMatches); });
  return [...oppArr].sort((a, b) => {
    const ma = map[a.opponent_id], mb = map[b.opponent_id];
    if (oppSort === 'recent') return mb.latestDate.localeCompare(ma.latestDate) || mb.latestUpdated.localeCompare(ma.latestUpdated) || safeStr(a.name).localeCompare(safeStr(b.name));
    if (oppSort === 'count') return (mb.count - ma.count) || mb.latestDate.localeCompare(ma.latestDate) || safeStr(a.name).localeCompare(safeStr(b.name));
    return safeStr(a.name).localeCompare(safeStr(b.name));
  });
}
function changeOppSort(){ oppSort = $('oppSortSelect').value || 'recent'; try { localStorage.setItem('fencing_opp_sort', oppSort); } catch (e) {} renderLookupDropdowns(); if (!selectedTag) renderOpponentLookup(); }

function abbrDate(s){ const t0 = safeStr(s).trim(); return !t0 ? '-' : (t0.length >= 10 ? t0.slice(2).replace(/-/g, '/') : t0); }
function abbrComp(c){
  const s = safeStr(c || '常規').trim();
  if (/hong\s*kong\s*open/i.test(s)) return 'HK Open';
  if (/inter-?\s*school/i.test(s)) return lang === 'en' ? 'Intersch' : '學界';
  if (/under\s*14.*championship/i.test(s)) return 'U14 Champs';
  if (/under\s*20.*championship/i.test(s)) return 'U20 Champs';
  if (/深水埗/.test(s)) return lang === 'en' ? 'SSP' : '深水埗賽';
  if (/國\s*慶\s*盃/.test(s)) return lang === 'en' ? 'Nat Day' : '國慶盃';
  if (/廣州/.test(s)) return lang === 'en' ? 'GZ' : '廣州賽';
  if (/長沙/.test(s)) return lang === 'en' ? 'CS' : '長沙賽';
  if (/盈動/.test(s)) return '盈動賽';
  if (/林大輝/.test(s)) return '林大輝';
  if (/元朗/.test(s)) return lang === 'en' ? 'YL' : '元朗賽';
  if (/大埔/.test(s)) return lang === 'en' ? 'TP' : '大埔賽';
  if (/精英/.test(s)) return lang === 'en' ? 'All HK' : '精英賽';
  if (/挑戰盃/.test(s)) return lang === 'en' ? 'Challenge' : '挑戰盃';
  if (/分齡/.test(s)) return lang === 'en' ? 'Age Grp' : '分齡賽';
  return s.replace(/Fencing|Championships|Competition|202\d/gi, '').trim().slice(0, 10) || s.slice(0, 10);
}
function abbrStageRound(m){
  const cat = safeStr(m.category); let cs = '';
  const u = cat.match(/U-?(\d{2})/i);
  if (u) cs = 'U' + u[1]; else if (/cadet/i.test(cat)) cs = 'Cadet'; else if (/公開/.test(cat)) cs = 'Open'; else if (/乙組/.test(cat)) cs = 'B'; else if (/甲組/.test(cat)) cs = 'A'; else if (/\bC\b/i.test(cat)) cs = 'C';
  const rl = safeStr(m.round_label).trim(); let rnd = '';
  if (m.is_reference) rnd = 'Ref';
  else if (m.stage === 'Team') { const bm = rl.match(/\d+/); rnd = bm ? (lang === 'en' ? 'T' + bm[0] : '團' + bm[0]) : (lang === 'en' ? 'Tm' : '團'); }
  else if (/^bout\s*(\d+)/i.test(rl)) rnd = (m.stage === 'Poule' ? 'P' : 'B') + rl.match(/\d+/)[0];
  else if (/^t[o0](\d+)/i.test(rl)) rnd = 'T' + rl.match(/\d+/)[0];
  else if (/semi/i.test(rl)) rnd = 'SF'; else if (/final/i.test(rl)) rnd = 'F'; else if (/淘汰/.test(rl)) rnd = 'DE';
  else if (rl) rnd = rl.slice(0, 4); else rnd = m.stage === 'Poule' ? 'P' : (m.stage === 'DE' ? 'DE' : 'Tm');
  return cs ? `${cs}·${rnd}` : rnd;
}
function fmtDateLabel(minD, maxD, fullYear){
  const a = safeStr(minD).trim(), b = safeStr(maxD).trim();
  if (!a && !b) return '-'; if (!b || a === b) return fullYear ? a : abbrDate(a);
  return `${fullYear ? a : abbrDate(a)}~${b.length >= 8 ? b.slice(fullYear ? 5 : 8) : b}`;
}
function getTournamentGroups(matches){
  const map = {};
  (matches || []).forEach(m => {
    const comp = safeStr(m.competition || '常規賽事').trim(), d = safeStr(m.date).trim(), ym = d ? d.slice(0, 7) : '未定日期', key = ym + '||' + comp;
    if (!map[key]) map[key] = { key, competition: comp, minDate: d, maxDate: d, matches: [] };
    const g = map[key]; if (d) { if (!g.minDate || d < g.minDate) g.minDate = d; if (!g.maxDate || d > g.maxDate) g.maxDate = d; }
    g.matches.push(m);
  });
  return Object.values(map).sort((a, b) => safeStr(b.maxDate).localeCompare(safeStr(a.maxDate)));
}
function getRoundSortRank(m){
  const rl = safeStr(m.round_label).trim(), st = safeStr(m.stage);
  if (st === 'Poule') { const num = rl.match(/\d+/); return num ? Number(num[0]) : 999; }
  if (st === 'DE') {
    if (/semi|\bsf\b|準決|4強|四強/i.test(rl)) return 996;
    if (/bronze|3rd|季軍/i.test(rl)) return 997;
    if (/final|\bf\b|決賽/i.test(rl)) return 998;
    if (/\bqf\b|quarter|8強|八強/i.test(rl)) return 992;
    const tm = rl.match(/^t[o0]?\s*(\d+)/i); if (tm) return 1000 - Number(tm[1]);
    const bm = rl.match(/\d+/); return bm ? (900 + Number(bm[0])) : 999;
  }
  if (st === 'Team') { const bm = rl.match(/\d+/); return bm ? Number(bm[0]) : 999; }
  return 999;
}
function parseMatchIdTail(id){ const m = safeStr(id).match(/_(\d+)$/); return m ? Number(m[1]) : 0; }
function compareBoutsInTour(a, b){
  const aHas = (a.sort_order !== undefined && a.sort_order !== null && a.sort_order !== '');
  const bHas = (b.sort_order !== undefined && b.sort_order !== null && b.sort_order !== '');
  if (aHas && bHas) return Number(a.sort_order) - Number(b.sort_order);
  if (aHas !== bHas) return aHas ? -1 : 1;
  const catCmp = safeStr(a.category).localeCompare(safeStr(b.category)); if (catCmp !== 0) return catCmp;
  const ord = { Poule: 1, DE: 2, Team: 3 };
  const stCmp = (ord[a.stage] || 9) - (ord[b.stage] || 9); if (stCmp !== 0) return stCmp;
  const rndCmp = getRoundSortRank(a) - getRoundSortRank(b); if (rndCmp !== 0) return rndCmp;
  return (parseMatchIdTail(a.match_id) - parseMatchIdTail(b.match_id)) || safeStr(a.match_id).localeCompare(safeStr(b.match_id));
}
function sortBoutsInTour(bouts){ return [...(bouts || [])].sort(compareBoutsInTour); }

function setupClearButtons(root){
  const scope = root || document;
  scope.querySelectorAll('input,textarea').forEach(el => {
    if (el.dataset.clearReady) return;
    const tp = (el.getAttribute('type') || 'text').toLowerCase();
    if (el.tagName === 'INPUT' && !['text', 'search', 'url', 'password', 'email', 'tel'].includes(tp)) return;
    if (el.readOnly || el.classList.contains('hidden')) return;
    el.dataset.clearReady = '1';
    const wrap = document.createElement('div');
    wrap.className = 'clearable-wrap' + (el.tagName === 'TEXTAREA' ? ' is-ta' : '');
    if (el.style.flex) { wrap.style.flex = el.style.flex; wrap.style.minWidth = '0'; el.style.flex = ''; }
    if (el.style.marginTop) { wrap.style.marginTop = el.style.marginTop; el.style.marginTop = ''; }
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'clear-x-btn hidden'; btn.textContent = '✕'; btn.title = 'Clear';
    btn.addEventListener('click', e => {
      e.stopPropagation();
      el.value = ''; btn.classList.add('hidden');
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.focus();
    });
    wrap.appendChild(btn);
    const sync = () => btn.classList.toggle('hidden', !el.value);
    el._syncClear = sync;
    el.addEventListener('input', sync);
    el.addEventListener('change', sync);
    sync();
  });
}
function syncAllClearButtons(){
  document.querySelectorAll('input,textarea').forEach(el => { if (el._syncClear) el._syncClear(); });
}
