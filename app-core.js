const _rawGasMode = '<?= initialMode ?>';
const _rawGasShare = '<?= initialShareId ?>';
const _isGasTemplated = !_rawGasMode.includes('<?');
const _urlParams = new URLSearchParams(window.location.search);
const IS_OFFLINE = (typeof google === 'undefined' || !google.script || !google.script.run);
const INITIAL_SHARE_ID = IS_OFFLINE ? '' : (_isGasTemplated ? _rawGasShare : (_urlParams.get('share') || '')).trim();
const _rawMode = _isGasTemplated ? _rawGasMode : (_urlParams.get('mode') || '');
const INITIAL_MODE = IS_OFFLINE ? 'offline' : (INITIAL_SHARE_ID ? 'share' : ((_rawMode === 'coach' || _rawMode === 'fencer') ? _rawMode : 'parent'));
const IS_LOCKED_COACH = !IS_OFFLINE && (INITIAL_MODE === 'coach');
const IS_LOCKED_FENCER = !IS_OFFLINE && (INITIAL_MODE === 'fencer');
const IS_SHARE_MODE = !IS_OFFLINE && (INITIAL_MODE === 'share' || !!INITIAL_SHARE_ID);
const OFFLINE_STORAGE_KEY = 'lyh_fencing_offline_db_v1';
const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

let lang = 'zh';
try {
  const lKey = IS_OFFLINE ? 'fencing_lang_offline' : (IS_SHARE_MODE ? ('fencing_lang_share_' + INITIAL_SHARE_ID) : ('fencing_lang_' + INITIAL_MODE));
  const savedL = localStorage.getItem(lKey);
  lang = savedL || (IS_LOCKED_FENCER ? 'en' : 'zh');
} catch (e) { lang = IS_LOCKED_FENCER ? 'en' : 'zh'; }

const I18N = {
  zh: {
    btn_back:'⬅️ 返回', btn_close:'✕ 關閉', btn_copy:'🔗 複製', copied:'✅ 已複製',
    coach_on:'👨‍🏫 教練模式: 開', coach_off:'👨‍🏫 教練模式: 關', coach_locked:'👨‍🏫 教練檢視', fencer_locked:'🤺 劍手檢視', share_locked:'📤 分享檢視',
    offline_badge:'📴 離線查詢',
    lock_coach:'此數據由家長輸入', lock_fencer:'劍手模式只可查看及寫檢討，不能改動賽果或刪除資料', lock_share:'分享模式僅供唯讀檢視',
    lock_offline:'目前為離線查詢模式（僅供查閱已匯入的本機 JSON 資料）',
    lock_banner:'🔒 此數據由家長輸入（僅供檢視）',
    off_hero_title:'離線查詢模式 · 尚未載入比賽資料',
    off_hero_desc:'請選擇由雲端版匯出的備份檔（fencing_backup_xxxx.json）。匯入後會自動儲存在此裝置，之後在大陸或沒網路時也能隨時開啟查閱！',
    off_btn_import:'📂 匯入 / 更新本機 JSON 備份檔',
    off_btn_export:'💾 匯出目前已載入的 JSON 備份',
    off_btn_clear:'🗑️ 清除此裝置的離線快取',
    off_card_title:'📂 本機離線 JSON 資料庫',
    off_note:'💡 提示：目前為離線查詢模式（支援全總表、賽事折疊、對手 H2H、標籤、檢討、教練錦囊與團體賽序）。若在中國大陸無法連 Google，YouTube 影片將無法播放，但所有文字與時間點紀錄均可正常查看。',
    nav_local_json:'本機資料',
    help_title:'📖 教練模式操作說明', help_sec_cur:'📌 本頁按鈕功能', help_sec_common:'🔔 頂部共用與標籤說明',
    nav_summary:'總表', nav_lookup:'對手/標籤', nav_add:'匯入/編輯', nav_settings:'設定',
    rv_title:'✏️ 寫比賽檢討 / 標籤 / 時間點', rv_lbl_remark:'📝 我的檢討原文（保留原話，可用手機咪直接講廣東話）',
    rv_ph_remark:'寫低呢場打得好嘅地方、失分原因、下次注意...', rv_btn_ai:'🎙️ AI 提煉列點重點＋自動加標籤/時間點',
    rv_lbl_points:'📌 重點列點（每行一點，可手動微調）', rv_ph_points:'開局搶攻奏效\n中段距離過近失反攻',
    rv_yt_link:'▶ 打開此場影片 ↗', rv_lbl_tags:'🏷️ 戰術標籤（逗號或空格分隔，例如 #搶攻 #距離）',
    rv_lbl_ts:'⏱️ 關鍵 Timestamps（每行：01:20 重點備註）', rv_btn_save:'💾 儲存檢討',
    rv_ai_done:'✅ 已保留原文，並整理好重點列點／標籤／時間點！記得按下方「💾 儲存檢討」。',
    eo_title:'✏️ 修改對手檔案', eo_note:'修改後會即時套用到 Hailey 與 Hayden 所有曾對戰的場次。',
    eo_lbl_name:'對手主顯示名稱', eo_lbl_aliases:'別名（逗號分隔，供 AI 自動配對中/英文）', eo_ph_aliases:'例如：李浩洋, Ocean Li',
    eo_lbl_club:'屬會 / 學校', eo_lbl_hand:'慣用手', eo_btn_save:'💾 儲存對手資料',
    tl_ed_title:'🛡️ 編輯團體全隊賽序 (含隊友 1~9 局)', tl_ed_lbl:'對陣標題與總分（例：Brave Kids vs mycroft (40:23)）',
    tl_btn_recalc_run:'🧮 依單局分重算累計', tl_btn_recalc_leg:'🧮 由累計分反推單局分', tl_btn_swap_all:'⇄ 全部敵我互換',
    tl_chk_sync:'🔄 自動同步「我方孩子」局數的分數、對手姓名及影片連結回個人總表',
    tl_btn_add:'➕ 補加一局', tl_btn_save:'💾 儲存團體全隊賽序',
    qr_modal_title:'📱 掃描 QR Code 分享', qr_btn_dl:'💾 下載圖片',
    st_qr_title:'📱 QR Code 即掃即入 App', qr_tab_coach:'👨‍🏫 教練模式', qr_tab_fencer:'🤺 劍手模式', qr_tab_parent:'🏠 家長主頁',
    st_coach_note:'教練可瀏覽按賽事折疊與編輯「教練錦囊」，不能改賽果或刪除資料。',
    st_fencer_note:'孩子只可睇片與編輯「學生檢討 / 標籤 / Timestamps」，完全不能改動賽果或刪除任何資料。',
    st_parent_note:'家長完整管理版（可匯入比賽、修改賽果與管理設定）。',
    sh_title:'📤 建立專屬分享連結', sh_lbl_scope:'分享範圍',
    sh_opt_bout:'⚔️ 只限此單場對戰', sh_opt_tour:'🏆 整場賽事 (含所有場次與團體賽序)',
    sh_lbl_privacy:'🔒 顯示內容設定（其他比賽及對手資料絕對隔離）',
    sh_chk_rem:'📝 顯示學生檢討 / 戰術標籤', sh_chk_cn:'👨‍🏫 顯示教練錦囊（預設隱藏）',
    sh_chk_tm:'🛡️ 同時分享全部隊友的比賽（團體全隊賽序與隊友影片）',
    sh_tm_card_title:'🛡️ 團體賽全隊出戰賽序（含全部隊友）',
    sh_kid_bouts_title:'🤺 個人上場紀錄與檢討',
    sh_lbl_doc:'📂 分享文件連結（選填，如 Google Drive）',
    sh_lbl_doc_name:'按鈕名稱（選填）',
    sh_ph_doc_name:'分享文件',
    sh_lbl_lang:'預設顯示語言', sh_btn_create:'🔗 產生並複製分享連結', sh_created_msg:'✅ 已產生專屬唯讀分享連結！',
    hand_unknown_opt:'未標記', hand_right_opt:'右手劍', hand_left_opt:'左手劍 ⚠️',
    pl_title:'🔗 YouTube Playlist 自動配對片段', pl_lbl_url:'貼上 YouTube Playlist 連結', pl_btn_match:'🤖 讀取清單並 AI 自動配對',
    pl_chk_comm:'同時讀取留言並 AI 執錯字寫入 Remark', pl_btn_save:'💾 確認全部黐落對應場次',
    mm_title:'🔗 合併中／英文重複對手身分', mm_lbl_1:'1. 搜尋並選擇要合併過來的重複對手', mm_ph_search:'🔍 輸入中文或英文過濾...',
    mm_lbl_2:'2. 合併後的主顯示名稱（保留所有別名供 AI 識別）', mm_btn_exec:'🔗 確認合併兩個對手檔案',
    em_title:'🛠️ 編輯單場資料', em_kid:'所屬孩子', em_date:'比賽日期', em_comp:'賽事名稱', em_cat:'組別與劍種',
    em_stage:'賽制階段', em_round:'輪次', em_opp:'對手姓名', em_hand:'對手慣用手', em_club:'對手屬會 / 團體隊名',
    em_ms:'我方得分', em_os:'對手得分', em_res:'勝負狀態', em_yt:'YouTube 片段連結', em_resurl:'賽會成績連結',
    em_rem:'學生檢討原文 / Remark', em_rem_pts:'📌 檢討重點列點 (每行一點)', em_cn:'👨‍🏫 教練錦囊 / 意見', em_ts:'關鍵 Timestamps (每行：01:20 備註)',
    em_tags:'戰術標籤 (逗號或空格分隔)', em_btn_save:'💾 儲存修改', em_btn_del:'🗑️ 刪除此場比賽',
    sum_mode_bouts:'📋 全部資料總表', sum_mode_tour:'🏆 按賽事折疊', exp_all:'➕ 展開全部', col_all:'➖ 全部收合',
    sum_search_ph:'🔍 搜賽事、組別、對手、檢討或錦囊...', opt_all_month:'全部月份', opt_all_stage:'全部賽制',
    opt_all_res:'全部勝負', opt_win:'只看勝', opt_loss:'只看負',
    lk_search_ph:'🔍 搜尋對手姓名／屬會...', sort_recent:'🕒 最新對戰', sort_count:'🔥 次數多→少', sort_name:'🔤 姓名 A-Z',
    sub_ai:'✨ AI 匯入', sub_manual:'🛠️ 手動 / 批次改', sub_tools:'🔗 配片 / 語音',
    ai_card_title:'✨ 智能一鍵匯入（文字 / FencingTimeLive 截圖）',
    ai_card_note:'可直接貼上文字，或截圖後按 Ctrl+V 貼上（或手機選圖）！支援團體賽自動抽出個人對手並把隊友 1~9 局收進箭咀。',
    ai_lbl_text:'貼上比賽文字 / 補充賽事日期與名稱 (選填)', ai_ph_text:'貼上文字或按 Ctrl+V 貼上截圖...',
    ai_img_zone:'📷 截圖區（支援多張，最多 5 張）', ai_btn_img:'📱 選擇／上傳截圖', ai_btn_parse:'🤖 AI 極速解析並預覽修改',
    pl_ext_title:'🎬 從 YouTube Playlist 一鍵提取整場賽事',
    pl_ext_note:'貼上 Playlist，AI 自動讀取清單影片標題／簡介並拆出整場比賽＋黐好連結（團體賽會自動辨別我方隊員及對手）！',
    pl_ext_lbl:'YouTube Playlist 連結', pl_ext_btn:'🤖 一鍵提取整場賽事數據',
    pv_btn_add:'➕ 補加一場', pv_btn_clr:'清除', pv_btn_save:'💾 確認全部存入雲端數據庫',
    man_title:'✍️ 手動建立整場賽事（免經 AI）', man_note:'一鍵產生空白表格，快速手動輸入對手、分數與 Remark：',
    man_btn_5:'➕ 小組賽 5 場 (P1~P5)', man_btn_6:'➕ 小組賽 6 場 (P1~P6)', man_btn_1:'➕ 空白 1 場',
    be_title:'🛠️ 批次修改已存賽事（一次過改整場比賽）', be_lbl_pick:'選擇要一次過修改的賽事',
    be_bulk_title:'📌 整場共用設定', be_lbl_pl:'賽事 Playlist 連結', be_lbl_date:'統一日期', be_lbl_cat:'統一組別',
    be_btn_apply:'套用全部', be_btn_add:'➕ 補加一場對戰', be_btn_save:'💾 一次過儲存整場賽事修改',
    tl_pl_title:'🔗 YouTube Playlist 自動配對影片', tl_pl_1:'1. 選擇要配對的賽事', tl_pl_2:'2. 貼上 YouTube Playlist 連結', tl_pl_btn:'🤖 讀取 Playlist 並自動配對',
    vc_title:'🎙️ 自由測試：語音檢討 / 留言執錯字', vc_ph:'用手機鍵盤麥克風講廣東話檢討...', vc_btn:'✨ AI 修正錯字＋列點重點',
    st_share_title:'🔗 分享連結（QR Code／單場比賽） & 匯出備份',
    st_share_title_coach:'🔗 分享連結（QR Code／賽事分享）',
    st_active_shares:'📤 已建立的單場 / 賽事分享連結',
    st_no_shares:'暫無已建立的單場／賽事分享連結（可於總表展開賽事或單場後按「📤 分享」建立）',
    st_no_shares_coach:'暫無已建立的單場／賽事分享連結（由家長於總表建立後會顯示在此）',
    sh_revoke:'🗑️ 撤銷',
    st_drive_link:'📂 打開 Drive JSON 檔案夾 ↗', st_btn_sheets:'📗 匯出 Google Sheets', st_open_sheets:'打開試算表 ↗',
    st_btn_json_dl:'💾 下載 JSON 備份', st_btn_json_ul:'📥 還原 JSON 備份',
    st_api_title:'🔑 Gemini API Key 設定', st_api_ph:'貼上 AIzaSy... 開頭的 Gemini API Key', st_api_save:'儲存 API Key',
    st_opp_title:'👥 對手資料管理（修改／合併重複）', st_edit_opp_lbl:'✏️ 修改單一對手檔案（同步更新兩位孩子所有紀錄）',
    st_opp_search_ph:'🔍 搜尋要修改的對手...', st_btn_edit_opp:'✏️ 修改資料',
    st_merge_title:'🔗 合併中／英文重複對手檔案', st_merge_1:'1. 將這個重複對手（合併後會移除）', st_merge_ph1:'🔍 搜尋要移除的對手...',
    st_merge_2:'2. 合併到目標對手（保留這一個）', st_merge_ph2:'🔍 搜尋要保留的目標對手...',
    st_merge_3:'3. 合併後的主顯示名稱（可保留或合成雙語）', st_merge_btn:'🔗 執行合併',
    st_danger_title:'⚠️ 危險操作：清空數據', st_clear_cur:'🗑️ 清空目前顯示孩子的全部數據', st_clear_all:'💣 清空全部數據 (Hailey ＋ Hayden ＋ 對手庫)',
    col_date:'日期/式', col_comp:'賽事', col_opp:'對手', col_score:'得分', col_yt:'片', col_cn:'評', col_cn_f:'寫',
    col_rem:'學生檢討/<br>教練錦囊', th_tour:'賽事 / 日期', th_stat:'戰績 / 得分',
    lbl_tour_full:'賽事全名：', lbl_club:'對手屬會/隊伍：', lbl_review:'學生檢討：', lbl_orig:'原文：', no_review:'暫無檢討',
    no_data:'暫無比賽紀錄', no_opp:'暫無對手紀錄', not_found:'未找到',
    btn_watch:'▶ 睇片 ↗', btn_res:'📊 成績 ↗', btn_res_full:'📊 賽會成績 ↗', btn_batch:'🛠️ 整場批次修改',
    btn_edit1:'✏️ 單場修改', btn_rev:'📝 寫檢討', btn_rev_full:'✏️ 寫檢討 / 標籤 / 時間點', btn_yt_sync:'✨ 抓留言',
    btn_del_tour:'🗑️ 刪除整場賽事', btn_pl:'🔗 配對 Playlist', btn_jump_sum:'📊 總表定位',
    btn_share:'📤 分享此賽事', btn_share_bout:'📤 分享', btn_edit_tl:'✏️ 編輯全隊賽序', btn_create_tl:'➕ 建立全隊賽序 (含隊友)',
    coach_tip:'👨‍🏫 教練錦囊', coach_tip_edit:'👨‍🏫 教練錦囊（編輯）', coach_tip_ref:'👨‍🏫 教練錦囊（參考）', edit:'✏️ 編輯',
    expand:'▾ 展開', collapse:'▴ 收合', latest_tag:'[最新]',
    hand_l:'⚠️ 左手劍', hand_r:'右手劍', hand_u:'慣用手: 未標', hand_u_tap:'慣用手: 未標(點此設)',
    ref_opp:'📌 參考場次（隊友）', team_lbl:'團體', bout_w:'勝', bout_l:'負',
    nb_match:'NEW', nb_rem:'NEW 檢討', nb_cn:'NEW 錦囊', nb_vid:'NEW 片',
    lu_none:'🕒 暫無更新紀錄', lu_recent:'🕒 最近更新紀錄', lu_match:'新比賽', lu_remark:'新檢討', lu_coach:'新錦囊', lu_video:'新影片',
    btn_edit_opp:'✏️ 修改對手', btn_merge_opp:'🔗 合併重複'
  },
  en: {
    btn_back:'⬅️ Back', btn_close:'✕ Close', btn_copy:'🔗 Copy', copied:'✅ Copied',
    coach_on:'👨‍🏫 Coach: ON', coach_off:'👨‍🏫 Coach: OFF', coach_locked:'👨‍🏫 Coach View', fencer_locked:'🤺 Fencer View', share_locked:'📤 Shared View',
    offline_badge:'📴 Offline Mode',
    lock_coach:'Data is managed by parents', lock_fencer:'Fencer Mode: view & write reviews only (no edits or deletes)', lock_share:'Shared View (read-only)',
    lock_offline:'Offline Query Mode (viewing locally imported JSON backup)',
    lock_banner:'🔒 Read-only in this mode (managed by parents)',
    off_hero_title:'Offline Query Mode · No JSON Loaded Yet',
    off_hero_desc:'Select your exported backup file (fencing_backup_xxxx.json). Once imported, it is saved in this device so you can search & view everything offline anytime!',
    off_btn_import:'📂 Import / Update Local JSON Backup',
    off_btn_export:'💾 Export Currently Loaded JSON',
    off_btn_clear:'🗑️ Clear Local Offline Cache',
    off_card_title:'📂 Local Offline JSON Database',
    off_note:'💡 Note: You are in Offline Query Mode (supports Summary, Tournament folders, Opponent H2H, Tags, Reviews, Coach Tips & Team Relay logs). YouTube links cannot play without Google access, but all notes and timestamps remain viewable.',
    nav_local_json:'Local JSON',
    help_title:'📖 Coach Mode Guide', help_sec_cur:'📌 Buttons on This Page', help_sec_common:'🔔 Top Bar & Badge Legend',
    nav_summary:'Summary', nav_lookup:'Opponents', nav_add:'Import/Edit', nav_settings:'Settings',
    rv_title:'✏️ Match Review / Tags / Timestamps', rv_lbl_remark:'📝 Original Review (kept verbatim; voice input supported)',
    rv_ph_remark:'What worked well, mistakes made, key takeaways...', rv_btn_ai:'🎙️ AI Summarize Bullets + Auto Tags/Timestamps',
    rv_lbl_points:'📌 Key Bullet Points (1 per line, editable)', rv_ph_points:'Good opening attacks\nLost points on middle-distance ripostes',
    rv_yt_link:'▶ Watch Bout Video ↗', rv_lbl_tags:'🏷️ Tactical Tags (space or comma separated)',
    rv_lbl_ts:'⏱️ Key Timestamps (1 per line: 01:20 Note)', rv_btn_save:'💾 Save Review',
    rv_ai_done:'✅ Original kept! Updated bullet points, tags & timestamps — tap "💾 Save Review" below.',
    eo_title:'✏️ Edit Opponent Profile', eo_note:'Changes apply across all Hailey & Hayden bouts against this opponent.',
    eo_lbl_name:'Display Name', eo_lbl_aliases:'Aliases (comma-separated for AI matching)', eo_ph_aliases:'e.g. 李浩洋, Ocean Li',
    eo_lbl_club:'Club / School', eo_lbl_hand:'Handedness', eo_btn_save:'💾 Save Opponent',
    tl_ed_title:'🛡️ Edit Team Relay Log (Teammates B1~B9)', tl_ed_lbl:'Matchup Label & Final Score (e.g. Brave Kids vs mycroft (40:23))',
    tl_btn_recalc_run:'🧮 Recalc Cumulative from Legs', tl_btn_recalc_leg:'🧮 Calc Legs from Cumulative', tl_btn_swap_all:'⇄ Swap All Sides',
    tl_chk_sync:'🔄 Auto-sync fencer leg scores, opponent & video back to Summary',
    tl_btn_add:'➕ Add Leg', tl_btn_save:'💾 Save Team Relay Log',
    qr_modal_title:'📱 Scan QR Code to Share', qr_btn_dl:'💾 Save Image',
    st_qr_title:'📱 Quick QR Code Access', qr_tab_coach:'👨‍🏫 Coach Mode', qr_tab_fencer:'🤺 Fencer Mode', qr_tab_parent:'🏠 Parent Home',
    st_coach_note:'Coaches can browse by tournament and edit Coach Notes, but cannot edit scores or delete data.',
    st_fencer_note:'Kids can watch videos and write Reviews / Tags / Timestamps only. Scores & deletes are locked.',
    st_parent_note:'Full parent admin access (import, edit bouts & manage settings).',
    sh_title:'📤 Create Share Link', sh_lbl_scope:'Share Scope',
    sh_opt_bout:'⚔️ This Single Bout Only', sh_opt_tour:'🏆 Full Tournament (all bouts & team logs)',
    sh_lbl_privacy:'🔒 Privacy Settings (other events & opponents are completely isolated)',
    sh_chk_rem:'📝 Show Student Review / Tags', sh_chk_cn:'👨‍🏫 Show Coach Tip (hidden by default)',
    sh_chk_tm:'🛡️ Include All Teammates\' Bouts (Team Relay B1~B9 & videos)',
    sh_tm_card_title:'🛡️ Full Team Relay Bouts (All Teammates)',
    sh_kid_bouts_title:'🤺 Individual Bouts & Reviews',
    sh_lbl_doc:'📂 Shared File URL (Optional, e.g. Google Drive)',
    sh_lbl_doc_name:'Button Label',
    sh_ph_doc_name:'Shared File',
    sh_lbl_lang:'Default Language', sh_btn_create:'🔗 Generate & Copy Share Link', sh_created_msg:'✅ Read-only share link ready!',
    hand_unknown_opt:'Unknown', hand_right_opt:'Right-handed', hand_left_opt:'Left-handed ⚠️',
    pl_title:'🔗 Auto-Match YouTube Playlist', pl_lbl_url:'Paste YouTube Playlist URL', pl_btn_match:'🤖 Load & AI Match Videos',
    pl_chk_comm:'Also fetch comments & AI-clean into Remark', pl_btn_save:'💾 Apply Matched Videos',
    mm_title:'🔗 Merge Duplicate Opponent Profiles', mm_lbl_1:'1. Select duplicate opponent to merge & remove', mm_ph_search:'🔍 Filter by name or club...',
    mm_lbl_2:'2. Merged display name (aliases kept for AI)', mm_btn_exec:'🔗 Confirm Merge',
    em_title:'🛠️ Edit Bout Details', em_kid:'Fencer', em_date:'Date', em_comp:'Competition', em_cat:'Category / Weapon',
    em_stage:'Stage', em_round:'Round', em_opp:'Opponent Name', em_hand:'Handedness', em_club:'Club / Team Name',
    em_ms:'My Score', em_os:'Opp Score', em_res:'Result', em_yt:'YouTube URL', em_resurl:'Results URL',
    em_rem:'Student Original Review / Remark', em_rem_pts:'📌 Review Bullet Points (1 per line)', em_cn:'👨‍🏫 Coach Note', em_ts:'Key Timestamps (01:20 Note)',
    em_tags:'Tags (space or comma separated)', em_btn_save:'💾 Save Changes', em_btn_del:'🗑️ Delete Bout',
    sum_mode_bouts:'📋 All Bouts', sum_mode_tour:'🏆 By Tournament', exp_all:'➕ Expand All', col_all:'➖ Collapse All',
    sum_search_ph:'🔍 Search event, opponent, review or coach note...', opt_all_month:'All Months', opt_all_stage:'All Stages',
    opt_all_res:'All Results', opt_win:'Wins Only', opt_loss:'Losses Only',
    lk_search_ph:'🔍 Search opponent or club...', sort_recent:'🕒 Most Recent', sort_count:'🔥 Most Bouts', sort_name:'🔤 Name A-Z',
    sub_ai:'✨ AI Import', sub_manual:'🛠️ Manual / Batch', sub_tools:'🔗 Playlist / Voice',
    ai_card_title:'✨ Smart Import (Text / FencingTimeLive Screenshots)',
    ai_card_note:'Paste text or screenshots (Ctrl+V / upload). Team relay sheets auto-extract your bouts & 1-9 leg logs.',
    ai_lbl_text:'Paste text or optional date/event note', ai_ph_text:'Paste text or press Ctrl+V to paste screenshots...',
    ai_img_zone:'📷 Screenshots (up to 5)', ai_btn_img:'📱 Upload Screenshots', ai_btn_parse:'🤖 AI Parse & Preview',
    pl_ext_title:'🎬 Extract Full Tournament from YouTube Playlist',
    pl_ext_note:'Paste a Playlist URL — AI extracts bouts, links, teammates & opponents automatically!',
    pl_ext_lbl:'YouTube Playlist URL', pl_ext_btn:'🤖 Extract Tournament Data',
    pv_btn_add:'➕ Add Bout', pv_btn_clr:'Clear', pv_btn_save:'💾 Save All to Cloud',
    man_title:'✍️ Manual Tournament Entry (No AI)', man_note:'Generate blank rows to enter opponents, scores & notes:',
    man_btn_5:'➕ 5-Bout Pool (P1~P5)', man_btn_6:'➕ 6-Bout Pool (P1~P6)', man_btn_1:'➕ 1 Blank Bout',
    be_title:'🛠️ Batch Edit Saved Tournament', be_lbl_pick:'Select tournament to edit',
    be_bulk_title:'📌 Shared Tournament Settings', be_lbl_pl:'Playlist URL', be_lbl_date:'Set All Dates', be_lbl_cat:'Set All Categories',
    be_btn_apply:'Apply All', be_btn_add:'➕ Add Bout', be_btn_save:'💾 Save Full Tournament',
    tl_pl_title:'🔗 Match Playlist to Existing Tournament', tl_pl_1:'1. Select Tournament', tl_pl_2:'2. Paste Playlist URL', tl_pl_btn:'🤖 Load & Auto-Match',
    vc_title:'🎙️ Voice Draft / Comment Typo Fixer', vc_ph:'Dictate or paste rough notes...', vc_btn:'✨ AI Clean + Bullets',
    st_share_title:'🔗 Share Links (QR Code / Event) & Backup',
    st_share_title_coach:'🔗 Share Links (QR Code / Event)',
    st_active_shares:'📤 Active Event / Bout Share Links',
    st_no_shares:'No active event/bout share links yet (tap "📤 Share" on any event or bout to create one).',
    st_no_shares_coach:'No active event/bout share links yet (created by parents from Summary).',
    sh_revoke:'🗑️ Revoke',
    st_drive_link:'📂 Open Drive JSON Folder ↗', st_btn_sheets:'📗 Export Google Sheets', st_open_sheets:'Open Sheet ↗',
    st_btn_json_dl:'💾 Download JSON Backup', st_btn_json_ul:'📥 Restore JSON Backup',
    st_api_title:'🔑 Gemini API Key', st_api_ph:'Paste AIzaSy... Gemini API Key', st_api_save:'Save API Key',
    st_opp_title:'👥 Opponent Management (Edit / Merge)', st_edit_opp_lbl:'✏️ Edit Opponent Profile (updates all bouts)',
    st_opp_search_ph:'🔍 Search opponent to edit...', st_btn_edit_opp:'✏️ Edit Profile',
    st_merge_title:'🔗 Merge Duplicate Opponents', st_merge_1:'1. Duplicate to merge & remove', st_merge_ph1:'🔍 Search duplicate...',
    st_merge_2:'2. Target profile to keep', st_merge_ph2:'🔍 Search target...',
    st_merge_3:'3. Final Display Name', st_merge_btn:'🔗 Merge Profiles',
    st_danger_title:'⚠️ Danger Zone: Clear Data', st_clear_cur:'🗑️ Clear Current Kid Data', st_clear_all:'💣 Clear ALL Data (Hailey + Hayden + Opponents)',
    col_date:'Date/Stg', col_comp:'Event', col_opp:'Opponent', col_score:'Score', col_yt:'Vid', col_cn:'Tip', col_cn_f:'Rev',
    col_rem:'Review /<br>Coach Tip', th_tour:'Event / Date', th_stat:'Record / Pts',
    lbl_tour_full:'Event: ', lbl_club:'Club/Team: ', lbl_review:'Review: ', lbl_orig:'Original: ', no_review:'No review yet',
    no_data:'No bouts recorded', no_opp:'No opponents yet', not_found:'Not found',
    btn_watch:'▶ Video ↗', btn_res:'📊 Results ↗', btn_res_full:'📊 Results ↗', btn_batch:'🛠️ Batch Edit',
    btn_edit1:'✏️ Edit Bout', btn_rev:'📝 Review', btn_rev_full:'✏️ Write Review / Tags / Timestamps', btn_yt_sync:'✨ Sync YT',
    btn_del_tour:'🗑️ Delete Event', btn_pl:'🔗 Match Playlist', btn_jump_sum:'📊 Locate',
    btn_share:'📤 Share Event', btn_share_bout:'📤 Share', btn_edit_tl:'✏️ Edit Relay Log', btn_create_tl:'➕ Create Team Relay Log',
    coach_tip:'👨‍🏫 Coach Tip', coach_tip_edit:'👨‍🏫 Coach Tip (Edit)', coach_tip_ref:'👨‍🏫 Coach Tip (Ref)', edit:'✏️ Edit',
    expand:'▾ More', collapse:'▴ Less', latest_tag:'[Latest]',
    hand_l:'⚠️ Left', hand_r:'Right', hand_u:'Hand: ?', hand_u_tap:'Hand: ? (Tap)',
    ref_opp:'📌 Ref Bout (Team)', team_lbl:'Team', bout_w:'W', bout_l:'L',
    nb_match:'NEW', nb_rem:'NEW Rev', nb_cn:'NEW Tip', nb_vid:'NEW Vid',
    lu_none:'🕒 No updates yet', lu_recent:'🕒 Recent Updates', lu_match:'New Match', lu_remark:'New Review', lu_coach:'New Tip', lu_video:'New Video',
    btn_edit_opp:'✏️ Edit Profile', btn_merge_opp:'🔗 Merge'
  }
};
function t(k){ return (I18N[lang]&&I18N[lang][k])||I18N.zh[k]||k; }

function applyStaticI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent=t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el=>{ el.placeholder=t(el.dataset.i18nPh); });
  if($('langToggle')) $('langToggle').textContent=(lang==='en')?'🌐 中':'🌐 Eng';
  if($('navSettingsLabel')) $('navSettingsLabel').textContent=IS_OFFLINE?t('nav_local_json'):t('nav_settings');
  if($('coachToggle')){
    $('coachToggle').textContent=IS_OFFLINE?t('offline_badge'):(IS_SHARE_MODE?t('share_locked'):(IS_LOCKED_COACH?t('coach_locked'):(IS_LOCKED_FENCER?t('fencer_locked'):(coachMode?t('coach_on'):t('coach_off')))));
  }
}
function toggleLang(){
  lang=(lang==='zh')?'en':'zh';
  try{
    const lKey=IS_OFFLINE?'fencing_lang_offline':(IS_SHARE_MODE?('fencing_lang_share_'+INITIAL_SHARE_ID):('fencing_lang_'+INITIAL_MODE));
    localStorage.setItem(lKey,lang);
  }catch(e){}
  applyStaticI18n();
  if(IS_SHARE_MODE) renderShareView();
  else refreshAll();
  if(!$('coachHelpModal').classList.contains('hidden')) openCoachHelpModal();
}

let db={ hailey:{matches:[],team_logs:{},activity_log:[]}, hayden:{matches:[],team_logs:{},activity_log:[]}, opponents:[], shares:[] };
let offlineMeta={ exported_at:'', imported_at:'', filename:'' };
let currentKidId='hailey', currentTab='summary', addSubTab='ai', settingsQrMode='coach';
let summaryMode=IS_LOCKED_COACH?'tournament':'bouts';
let oppSort='recent', selectedTag='';
try{ oppSort=localStorage.getItem('fencing_opp_sort')||'recent'; }catch(e){}
let coachMode=IS_LOCKED_COACH, fencerMode=IS_LOCKED_FENCER;
let navHistory=[], parsedBatch=[], parsedTeamLogs=[], pendingImages=[], lastCleanedVoice='';
let expandedTourKeys=new Set(), expandedBoutIds=new Set(), expandedRemarkIds=new Set(), expandedTeamLogKeys=new Set();
let oppBoutToggleState={}, latestUpdatesCache=[];
let currentSummaryGroups=[], plState={ym:'',comp:'',url:'',videos:[],bouts:[],map:{}}, editingMatchId='', reviewMatchId='', editingOppId='', beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false}, mergeModalTargetId='';
let tlState={team_match_id:'',link_match_ids:[],label:'',bouts:[]};
let shState={kid_id:'hailey',scope:'tournament',ym:'',comp:'',matchId:'',label:'',hasTeamLogBout:false,hasTeamLogTour:false,hasTeamStageBout:false,hasTeamStageTour:false};

const $=id=>document.getElementById(id);
function showLoading(m){ $('loadingMsg').textContent=m||'Loading...'; $('loading').classList.remove('hidden'); }
function hideLoading(){ $('loading').classList.add('hidden'); }
function esc(s){ return s?String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])):''; }
function norm(s){ return (s||'').toLowerCase().replace(/\s+/g,'').replace(/[()（）\/\\-]/g,''); }
function safeStr(s){ return s==null?'':String(s); }
function extractYtId(u){ const m=safeStr(u).match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|shorts\/)|[?&]v=)([a-zA-Z0-9_-]{11})/); return m?m[1]:''; }
function ytJumpUrl(u,sec){ const id=extractYtId(u); return id?`https://youtu.be/${id}?t=${sec}`:(u||'#'); }
function isWithin14Days(iso){ if(!iso)return false; const ts=Date.parse(iso); return !isNaN(ts)&&(Date.now()-ts)>=0&&(Date.now()-ts)<=TWO_WEEKS_MS; }

function scrollToTop(){ window.scrollTo({top:0,behavior:'smooth'}); }
window.addEventListener('scroll',()=>{ const b=$('scrollTopBtn'); if(b)b.classList.toggle('hidden',(window.scrollY||0)<140); },{passive:true});

function guardParentOnly(){
  if(IS_OFFLINE){ alert('📴 '+t('lock_offline')); return true; }
  if(IS_SHARE_MODE){ alert('🔒 '+t('lock_share')); return true; }
  if(coachMode){ alert('🔒 '+t('lock_coach')); return true; }
  if(fencerMode){ alert('🔒 '+t('lock_fencer')); return true; }
  return false;
}
function isRestrictedView(){ return coachMode||fencerMode||IS_SHARE_MODE||IS_OFFLINE; }

function hasAnyOfflineData(){
  return ((db.hailey?.matches?.length||0)+(db.hayden?.matches?.length||0)+(db.opponents?.length||0))>0;
}
function loadOfflineDbFromStorage(){
  try{
    const raw=localStorage.getItem(OFFLINE_STORAGE_KEY); if(!raw)return false;
    const data=JSON.parse(raw);
    if(!data||!data.hailey||!data.hayden)return false;
    db={
      hailey:{kid_id:'hailey',kid_name:'Hailey',default_weapon:'花劍',matches:data.hailey.matches||[],team_logs:data.hailey.team_logs||{},activity_log:data.hailey.activity_log||[]},
      hayden:{kid_id:'hayden',kid_name:'Hayden',default_weapon:'花劍',matches:data.hayden.matches||[],team_logs:data.hayden.team_logs||{},activity_log:data.hayden.activity_log||[]},
      opponents:data.opponents||[],
      shares:data.shares||[]
    };
    offlineMeta={exported_at:data.exported_at||'',imported_at:data.imported_at||'',filename:data.filename||''};
    return true;
  }catch(e){ return false; }
}
function saveOfflineDbToStorage(payload){
  try{
    localStorage.setItem(OFFLINE_STORAGE_KEY,JSON.stringify(payload));
    return true;
  }catch(e){
    alert(lang==='en'?'⚠️ Loaded into memory, but browser storage quota exceeded.':'⚠️ 已成功匯入畫面查詢，但瀏覽器儲存空間不足，關閉分頁後可能需要重新匯入。');
    return false;
  }
}
function triggerOfflineJsonImport(){ const inp=$('offlineJsonInput'); if(inp){ inp.value=''; inp.click(); } }
function handleOfflineJsonFile(inp){
  const file=inp.files&&inp.files[0]; if(!file)return;
  const reader=new FileReader();
  reader.onload=e=>{
    inp.value='';
    try{
      const data=JSON.parse(e.target.result);
      if(!data||!data.hailey||!Array.isArray(data.hailey.matches)||!data.hayden||!Array.isArray(data.hayden.matches)||!Array.isArray(data.opponents)){
        return alert(lang==='en'?'❌ Invalid backup JSON format!':'❌ 無效的 JSON 備份檔格式（請選擇從雲端版下載的 fencing_backup_xxx.json）');
      }
      const nowIso=new Date().toISOString();
      const payload={
        exported_at:data.exported_at||'',imported_at:nowIso,filename:file.name||'',version:data.version||1,
        hailey:{kid_id:'hailey',kid_name:'Hailey',default_weapon:data.hailey.default_weapon||'花劍',matches:data.hailey.matches,team_logs:data.hailey.team_logs||{},activity_log:data.hailey.activity_log||[]},
        hayden:{kid_id:'hayden',kid_name:'Hayden',default_weapon:data.hayden.default_weapon||'花劍',matches:data.hayden.matches,team_logs:data.hayden.team_logs||{},activity_log:data.hayden.activity_log||[]},
        opponents:data.opponents,shares:data.shares||[]
      };
      db={hailey:payload.hailey,hayden:payload.hayden,opponents:payload.opponents,shares:payload.shares};
      offlineMeta={exported_at:payload.exported_at,imported_at:payload.imported_at,filename:payload.filename};
      saveOfflineDbToStorage(payload);
      expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState={};
      refreshAll(); switchTab('summary');
      alert(lang==='en'
        ?`✅ Imported! Hailey: ${db.hailey.matches.length} | Hayden: ${db.hayden.matches.length} | Opponents: ${db.opponents.length}`
        :`✅ 已匯入離線資料庫！Hailey ${db.hailey.matches.length} 場 ｜ Hayden ${db.hayden.matches.length} 場 ｜ 對手 ${db.opponents.length} 位`);
    }catch(err){ alert('❌ JSON Error: '+err.message); }
  };
  reader.readAsText(file,'UTF-8');
}
function exportOfflineJsonCopy(){
  if(!hasAnyOfflineData())return alert(lang==='en'?'No data loaded yet!':'目前尚未匯入任何 JSON 資料！');
  const today=new Date().toISOString().slice(0,10);
  const payload={exported_at:offlineMeta.exported_at||new Date().toISOString(),version:1,hailey:db.hailey||{},hayden:db.hayden||{},opponents:db.opponents||[],shares:db.shares||[]};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url; a.download=`fencing_backup_${today}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function clearOfflineCache(){
  if(!confirm(lang==='en'?'Clear offline JSON cache on this device?':'確定清除此裝置暫存的離線 JSON 資料？'))return;
  try{ localStorage.removeItem(OFFLINE_STORAGE_KEY); }catch(e){}
  db={hailey:{matches:[],team_logs:{},activity_log:[]},hayden:{matches:[],team_logs:{},activity_log:[]},opponents:[],shares:[]};
  offlineMeta={exported_at:'',imported_at:'',filename:''};
  expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState={};
  refreshAll();
}
function renderOfflinePanel(){
  if(!IS_OFFLINE)return;
  const hasData=hasAnyOfflineData();
  $('offlineEmptyCard')?.classList.toggle('hidden',hasData);
  const bar=$('offlineStatusBar');
  if(bar){
    if(hasData){
      bar.classList.remove('hidden');
      const dtStr=offlineMeta.exported_at?fmtUpdateTime(offlineMeta.exported_at):(offlineMeta.imported_at?fmtUpdateTime(offlineMeta.imported_at):'');
      const h1=db.hailey?.matches?.length||0,h2=db.hayden?.matches?.length||0;
      const txt=lang==='en'
        ?`📴 Offline JSON${dtStr?' ('+dtStr+')':''} · Hailey ${h1} / Hayden ${h2}`
        :`📴 離線查詢中${dtStr?' · 備份於 '+dtStr:''}（Hailey ${h1}場 / Hayden ${h2}場）`;
      bar.innerHTML=`<span style="font-weight:700">${esc(txt)}</span><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:3px 9px" onclick="triggerOfflineJsonImport()">📂 ${lang==='en'?'Update JSON':'換新 JSON'}</button>`;
    }else{
      bar.classList.add('hidden');
    }
  }
  const statsEl=$('offlineDbStats');
  if(statsEl){
    if(!hasData){
      statsEl.innerHTML=`<span style="color:var(--muted)">${esc(t('off_hero_title'))}</span>`;
    }else{
      const expStr=offlineMeta.exported_at?new Date(offlineMeta.exported_at).toLocaleString():'-';
      const impStr=offlineMeta.imported_at?new Date(offlineMeta.imported_at).toLocaleString():'-';
      statsEl.innerHTML=lang==='en'
        ?`<div><b>File:</b> ${esc(offlineMeta.filename||'Cached')}</div><div><b>Backup Date:</b> ${esc(expStr)}</div><div><b>Imported At:</b> ${esc(impStr)}</div><div><b>Data:</b> Hailey ${db.hailey?.matches?.length||0} bouts · Hayden ${db.hayden?.matches?.length||0} bouts · ${db.opponents?.length||0} opponents</div>`
        :`<div><b>檔案名稱：</b>${esc(offlineMeta.filename||'瀏覽器快取')}</div><div><b>雲端備份時間：</b>${esc(expStr)}</div><div><b>匯入本機時間：</b>${esc(impStr)}</div><div><b>資料統計：</b>Hailey ${db.hailey?.matches?.length||0} 場 ｜ Hayden ${db.hayden?.matches?.length||0} 場 ｜ 對手 ${db.opponents?.length||0} 位</div>`;
    }
  }
}

function attachReadOnlyGuards(){
  ['tab-add','tab-settings'].forEach(tid=>{
    const sec=$(tid); if(!sec)return;
    sec.addEventListener('click',e=>{
      if(!isRestrictedView())return;
      if(e.target.closest('[data-subtab-btn]'))return;
      if(IS_OFFLINE&&e.target.closest('[data-offline-allow]'))return;
      if(coachMode&&!fencerMode&&!IS_SHARE_MODE&&!IS_OFFLINE&&e.target.closest('[data-coach-allow]'))return;
      const el=e.target.closest('button,input,select,textarea,label,a');
      if(el){ e.preventDefault(); e.stopPropagation(); alert((IS_OFFLINE?'📴 ':'🔒 ')+(IS_OFFLINE?t('lock_offline'):(IS_SHARE_MODE?t('lock_share'):(fencerMode?t('lock_fencer'):t('lock_coach'))))); }
    },true);
    sec.addEventListener('focusin',e=>{
      if(!isRestrictedView())return;
      if(e.target.closest('[data-subtab-btn]'))return;
      if(IS_OFFLINE&&e.target.closest('[data-offline-allow]'))return;
      if(coachMode&&!fencerMode&&!IS_SHARE_MODE&&!IS_OFFLINE&&e.target.closest('[data-coach-allow]'))return;
      if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target.tagName)){ e.target.blur(); alert((IS_OFFLINE?'📴 ':'🔒 ')+(IS_OFFLINE?t('lock_offline'):(IS_SHARE_MODE?t('lock_share'):(fencerMode?t('lock_fencer'):t('lock_coach'))))); }
    },true);
  });
}

function applyTheme(id){ document.body.className=(id==='hayden')?'theme-hayden':'theme-hailey'; }
function applyModeUi(){
  const restricted=isRestrictedView();
  if($('coachHelpBtn')) $('coachHelpBtn').classList.toggle('hidden',!coachMode||IS_SHARE_MODE||IS_OFFLINE);
  if($('addLockBanner')) $('addLockBanner').classList.toggle('hidden',!restricted);
  if($('settingsOfflineCard')) $('settingsOfflineCard').classList.toggle('hidden',!IS_OFFLINE);
  if($('settingsMainCard')) $('settingsMainCard').classList.toggle('hidden',IS_OFFLINE);
  if($('settingsLockBanner')) $('settingsLockBanner').classList.toggle('hidden',!restricted||coachMode||IS_OFFLINE);
  if($('settingsBackupBar')) $('settingsBackupBar').classList.toggle('hidden',restricted);
  if($('settingsApiCard')) $('settingsApiCard').classList.toggle('hidden',restricted);
  if($('settingsOppCard')) $('settingsOppCard').classList.toggle('hidden',restricted);
  if($('settingsDangerCard')) $('settingsDangerCard').classList.toggle('hidden',restricted);
  if($('settingsQrSwitcher')) $('settingsQrSwitcher').classList.toggle('hidden',coachMode);
  if($('settingsShareTitle')) $('settingsShareTitle').textContent=coachMode?t('st_share_title_coach'):t('st_share_title');
  if(coachMode) settingsQrMode='coach';
  if($('exportSheetBtn')) $('exportSheetBtn').classList.toggle('hidden',restricted);
  if($('openSheetLink')) $('openSheetLink').classList.toggle('hidden',restricted||!db.sheetUrl);
  const nav=$('bottomNav');
  if(fencerMode&&nav){
    nav.classList.add('two-tabs');
    nav.querySelectorAll('[data-tab="add"],[data-tab="settings"]').forEach(b=>b.classList.add('hidden'));
  }else if(IS_OFFLINE&&nav){
    nav.classList.add('three-tabs');
    nav.querySelectorAll('[data-tab="add"]').forEach(b=>b.classList.add('hidden'));
  }
}

function openCoachHelpModal(){
  const isEn=(lang==='en');
  const pageItems={
    summary:[
      {chip:'🏆 / ⚔️ / P / DE',cls:'',desc:isEn?'Tap any stat on the top bar to see detailed win/loss counts (Events, Individual W-L, Poule %, DE %).':'點擊頂部統計數字，查看賽事數、個人勝敗、小組賽及淘汰賽勝率明細。'},
      {chip:isEn?'📋 / 🏆 View':'📋 / 🏆 檢視',cls:'',desc:isEn?'Switch between "All Bouts" list and "By Tournament" folder view.':'切換「全部資料總表（逐場）」或「按賽事折疊」檢視方式。'},
      {chip:isEn?'➕ Expand All':'➕ 展開全部',cls:'',desc:isEn?'Expand or collapse all tournaments at once (in By Tournament view).':'按賽事折疊模式下，一鍵展開或收合全部賽事。'},
      {chip:'🔍 / ▾ Filter',cls:'',desc:isEn?'Search event/opponent/review/tip, or filter by Month, Stage, and Win/Loss.':'搜尋賽事、對手、檢討或錦囊，亦可依月份、賽制與勝負篩選。'},
      {chip:'▶',cls:'red',desc:isEn?'Open the match YouTube video or full tournament playlist.':'打開該場比賽 YouTube 影片，或整場賽事 Playlist。'},
      {chip:'▼ / ▲',cls:'',desc:isEn?'Expand or collapse tournament bouts and match details.':'展開或收合該賽事所有場次，或該場詳細資料。'},
      {chip:isEn?'👨‍🏫 Coach Tip':'👨‍🏫 教練錦囊',cls:'amber',desc:isEn?'Add or edit Coach Tip for that bout (auto-saved to cloud immediately).':'新增或修改該場「教練錦囊 / 建議」（儲存後即時同步至雲端）。'},
      {chip:isEn?'📊 Results ↗':'📊 成績 ↗',cls:'',desc:isEn?'Open official competition results page (e.g. FencingTimeLive).':'打開賽會官方成績網頁（如 FencingTimeLive）。'},
      {chip:isEn?'▾ Team Relay':'▾ 團體賽序',cls:'',desc:isEn?'Expand full team relay legs (B1~B9) to view teammates\' bouts & videos.':'展開團體全隊 B1~B9 出戰賽序，查看隊友單局比數及影片。'}
    ],
    lookup:[
      {chip:'🔍 + 🕒',cls:'',desc:isEn?'Search opponent/club and sort by Most Recent, Most Bouts, or Name A-Z.':'搜尋對手姓名或屬會，並依「最新對戰／次數多→少／姓名」排序。'},
      {chip:isEn?'👤 / 🏷️ Filter':'👤 / 🏷️ 篩選',cls:'',desc:isEn?'Jump straight to a specific opponent or filter bouts by tactical tag.':'快速跳轉指定對手，或依檢討戰術標籤（如 #搶攻）篩選場次。'},
      {chip:isEn?'Trend Blocks':'紅 / 綠方塊',cls:'',desc:isEn?'Historical H2H scores in chronological order — tap any block to locate that bout.':'顯示歷來對戰分數走勢，點擊任何一個方塊可直接跳去該場詳情。'},
      {chip:isEn?'⚠️ Left / Right':'⚠️ 左 / 右手',cls:'amber',desc:isEn?'Opponent handedness reminder (Left-handed opponents are highlighted with ⚠️).':'標示對手慣用手（遇上左手劍手會以黃色 ⚠️ 醒目提示）。'},
      {chip:'▶ / 📊',cls:'red',desc:isEn?'Watch bout video (▶) or open official tournament results (📊).':'點擊 ▶ 直接睇片，或點擊 📊 查看官方成績。'},
      {chip:isEn?'👨‍🏫 Coach Tip':'👨‍🏫 教練錦囊',cls:'amber',desc:isEn?'Write or edit your Coach Tip directly under any bout.':'在該對手任一場次下直接新增或編輯「教練錦囊」。'}
    ],
    add:[{chip:'✨ / 🛠️ / 🔗',cls:'',desc:isEn?'Switch sub-tabs to view tools. All imports & score edits are managed by parents (read-only here).':'切換瀏覽各分頁；所有比賽匯入與賽果修改均由家長管理（教練模式唯讀）。'}],
    settings:[
      {chip:'📱 QR Code',cls:'',desc:isEn?'Coach Mode QR code — let other coaches scan to open directly on their phone.':'教練模式專用 QR Code，可用另一部手機一掃即入。'},
      {chip:isEn?'💾 Save Image':'💾 下載圖片',cls:'',desc:isEn?'Save the QR code image to forward via WhatsApp.':'下載 QR Code 圖片，方便經 WhatsApp 傳送。'},
      {chip:isEn?'🔗 Copy':'🔗 複製',cls:'',desc:isEn?'Copy the Coach Mode URL or any parent-created event/bout share link.':'一鍵複製教練模式網址，或家長已建立的單場／賽事分享連結。'},
      {chip:'📱 QR',cls:'',desc:isEn?'Show the QR code for a specific single-bout or event share link.':'開啟該場單場或賽事分享連結的專屬 QR Code。'}
    ]
  };
  const commonItems=[
    {chip:'Hailey / Hayden',cls:'',desc:isEn?'Switch between Hailey & Hayden (Coach Mode auto-opens on the latest updated fencer).':'切換孩子分頁（每次打開教練模式會自動跳去最新更新的一位）。'},
    {chip:isEn?'🔔 Latest + ▾':'🔔 最新更新',cls:'',desc:isEn?'Tap the bar to jump to the latest updated bout, or tap ▾ for the recent 8 updates.':'點擊通知列直接跳去最新更新場次；按 ▾ 可展開最近 8 項更新紀錄。'},
    {chip:'🌐 Eng / 中',cls:'',desc:isEn?'Toggle interface language between Traditional Chinese and English.':'一鍵切換繁體中文或英文介面。'},
    {chip:'NEW',cls:'red',desc:isEn?'Highlights updates within 14 days: Red = New Event, Green = Review, Amber = Tip, Blue = Video.':'標記近 14 天內更新：紅 NEW 新賽事、綠 新檢討、橙 新錦囊、藍 新片。'}
  ];
  const list=pageItems[currentTab]||pageItems.summary;
  const renderRows=arr=>`<div class="help-list">${arr.map(it=>`<div class="help-item"><span class="help-chip ${it.cls}">${esc(it.chip)}</span><span class="help-desc">${esc(it.desc)}</span></div>`).join('')}</div>`;
  $('coachHelpBody').innerHTML=`<div class="help-sec-title">${esc(t('help_sec_cur'))}</div>${renderRows(list)}<div class="help-sec-title" style="margin-top:12px">${esc(t('help_sec_common'))}</div>${renderRows(commonItems)}`;
  $('coachHelpModal').classList.remove('hidden');
}
function closeCoachHelpModal(){ $('coachHelpModal').classList.add('hidden'); }

function getScoreColorClass(m){
  if(m.result==='W'||m.result==='L') return m.result;
  if(m.stage==='Team'&&(Number(m.my_score)>0||Number(m.opp_score)>0)){
    if(Number(m.my_score)>Number(m.opp_score)) return 'W';
    if(Number(m.my_score)<Number(m.opp_score)) return 'L';
  }
  return 'Team';
}
function ytIconBtn(url,variant,title){
  return url?`<a class="yt-play-icon ${variant||''}" href="${esc(url)}" target="_blank" onclick="event.stopPropagation();" title="${esc(title||'Video')}">▶</a>`:'';
}
function getDisplayOpp(m){
  if(m.is_reference||m.opponent_id==='__REF__') return { name:t('ref_opp'), handedness:'Unknown', club_school:m.opponent_team||'', isRef:true };
  return db.opponents.find(o=>o.opponent_id===m.opponent_id)||{ name:(lang==='en'?'Unknown':'未知對手'), handedness:'Unknown', club_school:'', isRef:false };
}
function getLatestTourKey(matches){ const groups=getTournamentGroups(matches||[]); return groups.length?groups[0].key:''; }
function getMatchTourKey(m){ const comp=safeStr(m.competition||'常規賽事').trim(),d=safeStr(m.date).trim(); return (d?d.slice(0,7):'未定日期')+'||'+comp; }
function getNewBadgesHtml(m,latestTourKey,opts){
  const o=opts||{match:true,rem:true,cn:true,vid:true}, out=[];
  if(o.match&&latestTourKey&&getMatchTourKey(m)===latestTourKey) out.push(`<span class="new-badge nb-match">${t('nb_match')}</span>`);
  if(o.rem&&(safeStr(m.remark).trim()||(m.remark_points&&m.remark_points.length))&&isWithin14Days(m.remark_at)) out.push(`<span class="new-badge nb-rem">${t('nb_rem')}</span>`);
  if(o.cn&&safeStr(m.coach_note).trim()&&isWithin14Days(m.coach_note_at)) out.push(`<span class="new-badge nb-cn">${t('nb_cn')}</span>`);
  if(o.vid&&safeStr(m.youtube_url).trim()&&isWithin14Days(m.video_at)) out.push(`<span class="new-badge nb-vid">${t('nb_vid')}</span>`);
  return out.join('');
}

function renderStudentReviewHtml(m,opts){
  const o=opts||{};
  const pts=(m.remark_points||[]).map(x=>safeStr(x).trim()).filter(Boolean);
  const raw=safeStr(m.remark).trim();
  const sNew=(o.showNewBadge&&(pts.length||raw)&&isWithin14Days(m.remark_at))?`<span class="new-badge nb-rem">${t('nb_rem')}</span> `:'';
  if(!pts.length&&!raw) return o.showEmpty?`<div class="remark-text" style="margin:2px 0;color:var(--muted)">${esc(t('no_review'))}</div>`:'';
  if(pts.length){
    const ul=`${sNew}<ul class="rev-points">${pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`;
    const orig=raw?`<div class="rev-orig-box"><span style="font-weight:700;font-size:10.5px">${t('lbl_orig')}</span>${esc(raw)}</div>`:'';
    return ul+orig;
  }
  return `${sNew}<div class="remark-text" style="margin:2px 0">${esc(raw)}</div>`;
}

function drawQrInto(containerId,url,size){
  const el=$(containerId); if(!el)return;
  const sz=size||200;
  if(!url){ el.innerHTML=`<div class="small-note" style="padding:16px">Deploy Web App first</div>`; return; }
  try{
    if(typeof qrcode==='function'){
      const qr=qrcode(0,'M'); qr.addData(url); qr.make();
      const cnt=qr.getModuleCount(), pad=12, cell=Math.max(3,Math.floor((sz-pad*2)/cnt)), realSz=cnt*cell+pad*2;
      const cv=document.createElement('canvas'); cv.width=realSz; cv.height=realSz;
      const ctx=cv.getContext('2d'); ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,realSz,realSz); ctx.fillStyle='#0f172a';
      for(let r=0;r<cnt;r++) for(let c=0;c<cnt;c++) if(qr.isDark(r,c)) ctx.fillRect(pad+c*cell,pad+r*cell,cell,cell);
      el.innerHTML=''; el.appendChild(cv); return;
    }
  }catch(e){}
  el.innerHTML=`<img src="https://api.qrserver.com/v1/create-qr-code/?size=${sz}x${sz}&margin=10&data=${encodeURIComponent(url)}" width="${sz}" height="${sz}" alt="QR Code" />`;
}
function downloadQrFromContainer(containerId,filename){
  const el=$(containerId); if(!el)return;
  const cv=el.querySelector('canvas');
  if(cv){ const a=document.createElement('a'); a.href=cv.toDataURL('image/png'); a.download=filename||'fencing_qr.png'; document.body.appendChild(a); a.click(); a.remove(); return; }
  const im=el.querySelector('img'); if(im&&im.src) window.open(im.src,'_blank');
}
function fallbackCopyText_(txt,done){
  try{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); if(done)done(); }catch(e){}
}
function getSettingsQrUrl(mode){ const base=db.webAppUrl||''; if(!base)return ''; if(mode==='parent')return base; return base+(base.includes('?')?'&':'?')+'mode='+mode; }
function switchSettingsQrMode(mode){
  settingsQrMode=coachMode?'coach':(mode||'coach');
  $('qrModeCoachBtn')?.classList.toggle('active',settingsQrMode==='coach');
  $('qrModeFencerBtn')?.classList.toggle('active',settingsQrMode==='fencer');
  $('qrModeParentBtn')?.classList.toggle('active',settingsQrMode==='parent');
  renderSettingsQr();
}
function renderSettingsQr(){
  if(IS_OFFLINE)return;
  const m=coachMode?'coach':settingsQrMode, url=getSettingsQrUrl(m);
  drawQrInto('settingsQrCanvasWrap',url,190);
  if($('settingsQrCaption')) $('settingsQrCaption').textContent=url||'';
  const hint=$('settingsQrModeHint');
  if(hint) hint.textContent=(m==='coach')?t('st_coach_note'):((m==='fencer')?t('st_fencer_note'):t('st_parent_note'));
}
function copySettingsQrUrl(){
  if(fencerMode||IS_SHARE_MODE||IS_OFFLINE)return;
  const url=getSettingsQrUrl(coachMode?'coach':settingsQrMode);
  if(!url)return alert('Deploy Web App first!');
  const done=()=>{ const b=$('settingsQrCopyBtn'); if(b){ const old=b.textContent; b.textContent=t('copied'); setTimeout(()=>b.textContent=old,1600); } };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(()=>fallbackCopyText_(url,done));
  else fallbackCopyText_(url,done);
}
function openQrModal(url,title){
  if(!url)return;
  $('qrModalSub').textContent=title||''; $('qrModalUrlInput').value=url;
  drawQrInto('qrModalCanvasWrap',url,220); $('qrModal').classList.remove('hidden');
}
function closeQrModal(){ $('qrModal').classList.add('hidden'); }

function fmtUpdateTime(iso){
  if(!iso)return '';
  const d=new Date(iso); if(isNaN(d.getTime()))return safeStr(iso).slice(5,16).replace('T',' ');
  return `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}
function formatLogLine(it){
  const typeLbl=it.type==='remark'?t('lu_remark'):(it.type==='coach_note'?t('lu_coach'):(it.type==='video'?t('lu_video'):t('lu_match')));
  const timeStr=fmtUpdateTime(it.ts);
  const detail=it.opp?`${it.comp?it.comp+' ':''}vs ${it.opp}`:`${it.comp||''}${it.count>1?` (${it.count}${lang==='en'?' bouts':'場'})`:''}`;
  return `${timeStr?timeStr+' - ':''}[${typeLbl}] ${detail.trim()}`;
}
function renderLatestUpdateBar(){
  if(IS_SHARE_MODE)return;
  const kid=db[currentKidId]||{};
  let logs=[...(kid.activity_log||[])];
  if(!logs.length&&(kid.matches||[]).length){
    const latest=[...kid.matches].sort((a,b)=>safeStr(b.updated_at||b.date).localeCompare(safeStr(a.updated_at||a.date)))[0];
    if(latest){
      const opp=getDisplayOpp(latest);
      logs=[{ts:latest.updated_at||(latest.date+'T00:00:00'),type:'match',comp:latest.competition,opp:opp.isRef?'':opp.name,count:1,match_id:latest.match_id}];
    }
  }
  latestUpdatesCache=logs.slice(0,8);
  const txtEl=$('latestUpdateText'),moreBtn=$('latestUpdateMoreBtn'),menu=$('latestUpdateMenu');
  if(menu) menu.classList.add('hidden');
  if(!latestUpdatesCache.length){
    if(txtEl) txtEl.textContent=t('lu_none');
    if(moreBtn) moreBtn.classList.add('hidden');
    return;
  }
  if(txtEl) txtEl.textContent='🔔 '+formatLogLine(latestUpdatesCache[0]);
  if(moreBtn) moreBtn.classList.toggle('hidden',latestUpdatesCache.length<=1);
  if(menu){
    menu.innerHTML=`<div style="font-size:11px;font-weight:800;color:var(--primary);padding:3px 6px 5px">${esc(t('lu_recent'))}</div>`+
      latestUpdatesCache.map(it=>`<div class="lu-item" onclick="jumpFromUpdateLog('${esc(it.match_id)}')">${esc(formatLogLine(it))}</div>`).join('');
  }
}
function onLatestUpdateClick(){ if(latestUpdatesCache[0]&&latestUpdatesCache[0].match_id) jumpFromUpdateLog(latestUpdatesCache[0].match_id); }
function toggleLatestUpdateMenu(e){ e.stopPropagation(); $('latestUpdateMenu')?.classList.toggle('hidden'); }
function jumpFromUpdateLog(matchId){ $('latestUpdateMenu')?.classList.add('hidden'); if(matchId)jumpToMatchDetail(matchId); }
document.addEventListener('click',e=>{ if(!e.target.closest('#latestUpdateWrap')) $('latestUpdateMenu')?.classList.add('hidden'); });

function renderCoachNoteHtml(m){
  const note=safeStr(m.coach_note).trim();
  const nb=(note&&isWithin14Days(m.coach_note_at))?`<span class="new-badge nb-cn">${t('nb_cn')}</span>`:'';
  if(fencerMode||IS_SHARE_MODE||IS_OFFLINE){
    if(!note)return '';
    return `<div class="coach-box"><div class="coach-box-title"><span>${t('coach_tip')} ${nb}</span></div><div class="coach-box-text">${esc(note)}</div></div>`;
  }
  if(!note) return `<div class="coach-pill" onclick="event.stopPropagation();editField('${esc(m.match_id)}','coach_note','Coach Note')">${t('coach_tip_edit')}</div>`;
  return `<div class="coach-box"><div class="coach-box-title"><span>${t('coach_tip')} ${nb}</span><span style="cursor:pointer;text-decoration:underline" onclick="event.stopPropagation();editField('${esc(m.match_id)}','coach_note','Coach Note')">${t('edit')}</span></div><div class="coach-box-text">${esc(note)}</div></div>`;
}

function showStatHint(msg){
  const el=$('statsHint'); if(!el)return;
  if(!el.classList.contains('hidden')&&el.textContent===msg){ el.classList.add('hidden'); return; }
  el.textContent=msg; el.classList.remove('hidden');
}

function getOppSortMeta(oppId,kidMatches){
  const list=kidMatches.filter(m=>m.opponent_id===oppId);
  let latestDate='',latestUpdated='';
  list.forEach(m=>{ const d=safeStr(m.date),u=safeStr(m.updated_at); if(d>latestDate)latestDate=d; if(u>latestUpdated)latestUpdated=u; });
  return {count:list.length,latestDate,latestUpdated};
}
function sortOpponentsList(oppArr,kidMatches){
  const map={}; oppArr.forEach(o=>{ map[o.opponent_id]=getOppSortMeta(o.opponent_id,kidMatches); });
  return [...oppArr].sort((a,b)=>{
    const ma=map[a.opponent_id],mb=map[b.opponent_id];
    if(oppSort==='recent') return mb.latestDate.localeCompare(ma.latestDate)||mb.latestUpdated.localeCompare(ma.latestUpdated)||safeStr(a.name).localeCompare(safeStr(b.name));
    if(oppSort==='count') return (mb.count-ma.count)||mb.latestDate.localeCompare(ma.latestDate)||safeStr(a.name).localeCompare(safeStr(b.name));
    return safeStr(a.name).localeCompare(safeStr(b.name));
  });
}
function changeOppSort(){ oppSort=$('oppSortSelect').value||'recent'; try{localStorage.setItem('fencing_opp_sort',oppSort);}catch(e){} renderLookupDropdowns(); if(!selectedTag)renderOpponentLookup(); }

function abbrDate(s){ const t0=safeStr(s).trim(); return !t0?'-':(t0.length>=10?t0.slice(2).replace(/-/g,'/'):t0); }
function abbrComp(c){
  const s=safeStr(c||'常規').trim();
  if(/hong\s*kong\s*open/i.test(s))return 'HK Open';
  if(/inter-?\s*school/i.test(s))return lang==='en'?'Intersch':'學界';
  if(/under\s*14.*championship/i.test(s))return 'U14 Champs';
  if(/under\s*20.*championship/i.test(s))return 'U20 Champs';
  if(/深水埗/.test(s))return lang==='en'?'SSP':'深水埗賽';
  if(/國\s*慶\s*盃/.test(s))return lang==='en'?'Nat Day':'國慶盃';
  if(/廣州/.test(s))return lang==='en'?'GZ':'廣州賽';
  if(/長沙/.test(s))return lang==='en'?'CS':'長沙賽';
  if(/盈動/.test(s))return '盈動賽';
  if(/林大輝/.test(s))return '林大輝';
  if(/元朗/.test(s))return lang==='en'?'YL':'元朗賽';
  if(/大埔/.test(s))return lang==='en'?'TP':'大埔賽';
  if(/精英/.test(s))return lang==='en'?'All HK':'精英賽';
  if(/挑戰盃/.test(s))return lang==='en'?'Challenge':'挑戰盃';
  if(/分齡/.test(s))return lang==='en'?'Age Grp':'分齡賽';
  return s.replace(/Fencing|Championships|Competition|202\d/gi,'').trim().slice(0,10)||s.slice(0,10);
}
function abbrStageRound(m){
  const cat=safeStr(m.category); let cs='';
  const u=cat.match(/U-?(\d{2})/i);
  if(u)cs='U'+u[1]; else if(/cadet/i.test(cat))cs='Cadet'; else if(/公開/.test(cat))cs='Open'; else if(/乙組/.test(cat))cs='B'; else if(/甲組/.test(cat))cs='A'; else if(/\bC\b/i.test(cat))cs='C';
  const rl=safeStr(m.round_label).trim(); let rnd='';
  if(m.is_reference)rnd='Ref';
  else if(m.stage==='Team'){ const bm=rl.match(/\d+/); rnd=bm?(lang==='en'?'T'+bm[0]:'團'+bm[0]):(lang==='en'?'Tm':'團'); }
  else if(/^bout\s*(\d+)/i.test(rl))rnd=(m.stage==='Poule'?'P':'B')+rl.match(/\d+/)[0];
  else if(/^t[o0](\d+)/i.test(rl))rnd='T'+rl.match(/\d+/)[0];
  else if(/semi/i.test(rl))rnd='SF'; else if(/final/i.test(rl))rnd='F'; else if(/淘汰/.test(rl))rnd='DE';
  else if(rl)rnd=rl.slice(0,4); else rnd=m.stage==='Poule'?'P':(m.stage==='DE'?'DE':'Tm');
  return cs?`${cs}·${rnd}`:rnd;
}
function fmtDateLabel(minD,maxD,fullYear){
  const a=safeStr(minD).trim(),b=safeStr(maxD).trim();
  if(!a&&!b)return '-'; if(!b||a===b)return fullYear?a:abbrDate(a);
  return `${fullYear?a:abbrDate(a)}~${b.length>=8?b.slice(fullYear?5:8):b}`;
}
function getTournamentGroups(matches){
  const map={};
  (matches||[]).forEach(m=>{
    const comp=safeStr(m.competition||'常規賽事').trim(),d=safeStr(m.date).trim(),ym=d?d.slice(0,7):'未定日期',key=ym+'||'+comp;
    if(!map[key])map[key]={key,competition:comp,minDate:d,maxDate:d,matches:[]};
    const g=map[key]; if(d){ if(!g.minDate||d<g.minDate)g.minDate=d; if(!g.maxDate||d>g.maxDate)g.maxDate=d; }
    g.matches.push(m);
  });
  return Object.values(map).sort((a,b)=>safeStr(b.maxDate).localeCompare(safeStr(a.maxDate)));
}
function getRoundSortRank(m){
  const rl=safeStr(m.round_label).trim(),st=safeStr(m.stage);
  if(st==='Poule'){ const num=rl.match(/\d+/); return num?Number(num[0]):999; }
  if(st==='DE'){
    if(/semi|\bsf\b|準決|4強|四強/i.test(rl))return 996;
    if(/bronze|3rd|季軍/i.test(rl))return 997;
    if(/final|\bf\b|決賽/i.test(rl))return 998;
    if(/\bqf\b|quarter|8強|八強/i.test(rl))return 992;
    const tm=rl.match(/^t[o0]?\s*(\d+)/i); if(tm)return 1000-Number(tm[1]);
    const bm=rl.match(/\d+/); return bm?(900+Number(bm[0])):999;
  }
  if(st==='Team'){ const bm=rl.match(/\d+/); return bm?Number(bm[0]):999; }
  return 999;
}
function parseMatchIdTail(id){ const m=safeStr(id).match(/_(\d+)$/); return m?Number(m[1]):0; }
function compareBoutsInTour(a,b){
  const aHas=(a.sort_order!==undefined&&a.sort_order!==null&&a.sort_order!=='');
  const bHas=(b.sort_order!==undefined&&b.sort_order!==null&&b.sort_order!=='');
  if(aHas&&bHas)return Number(a.sort_order)-Number(b.sort_order);
  if(aHas!==bHas)return aHas?-1:1;
  const catCmp=safeStr(a.category).localeCompare(safeStr(b.category)); if(catCmp!==0)return catCmp;
  const ord={Poule:1,DE:2,Team:3};
  const stCmp=(ord[a.stage]||9)-(ord[b.stage]||9); if(stCmp!==0)return stCmp;
  const rndCmp=getRoundSortRank(a)-getRoundSortRank(b); if(rndCmp!==0)return rndCmp;
  return (parseMatchIdTail(a.match_id)-parseMatchIdTail(b.match_id))||safeStr(a.match_id).localeCompare(safeStr(b.match_id));
}
function sortBoutsInTour(bouts){ return [...(bouts||[])].sort(compareBoutsInTour); }

function setupClearButtons(root){
  const scope=root||document;
  scope.querySelectorAll('input,textarea').forEach(el=>{
    if(el.dataset.clearReady)return;
    const tp=(el.getAttribute('type')||'text').toLowerCase();
    if(el.tagName==='INPUT'&&!['text','search','url','password','email','tel'].includes(tp))return;
    if(el.readOnly||el.classList.contains('hidden'))return;
    el.dataset.clearReady='1';
    const wrap=document.createElement('div');
    wrap.className='clearable-wrap'+(el.tagName==='TEXTAREA'?' is-ta':'');
    if(el.style.flex){ wrap.style.flex=el.style.flex; wrap.style.minWidth='0'; el.style.flex=''; }
    if(el.style.marginTop){ wrap.style.marginTop=el.style.marginTop; el.style.marginTop=''; }
    el.parentNode.insertBefore(wrap,el);
    wrap.appendChild(el);
    const btn=document.createElement('button');
    btn.type='button'; btn.className='clear-x-btn hidden'; btn.textContent='✕'; btn.title='Clear / 清除';
    btn.addEventListener('click',e=>{
      e.stopPropagation();
      if(el.readOnly||el.disabled)return;
      el.value=''; btn.classList.add('hidden');
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.dispatchEvent(new Event('change',{bubbles:true}));
      el.focus();
    });
    wrap.appendChild(btn);
    const sync=()=>btn.classList.toggle('hidden',!el.value||el.readOnly||el.disabled);
    el._syncClear=sync;
    el.addEventListener('input',sync);
    el.addEventListener('change',sync);
    sync();
  });
}
function syncAllClearButtons(){
  document.querySelectorAll('input,textarea').forEach(el=>{ if(el._syncClear)el._syncClear(); });
}

function getKidLatestUpdateMs(kidId){
  const kid=db[kidId]||{};
  let maxMs=0;
  (kid.activity_log||[]).forEach(it=>{ const ms=Date.parse(it.ts||''); if(!isNaN(ms)&&ms>maxMs)maxMs=ms; });
  (kid.matches||[]).forEach(m=>{
    [m.updated_at,m.remark_at,m.coach_note_at,m.video_at].forEach(iso=>{
      const ms=Date.parse(iso||''); if(!isNaN(ms)&&ms>maxMs)maxMs=ms;
    });
  });
  if(!maxMs){
    (kid.matches||[]).forEach(m=>{
      const ms=Date.parse((m.date||'')+'T00:00:00'); if(!isNaN(ms)&&ms>maxMs)maxMs=ms;
    });
  }
  return maxMs;
}
