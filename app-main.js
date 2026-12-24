function updateBackBtn() {
  $('backBtn')?.classList.toggle('hidden', navHistory.length === 0);
}

function pushNavState() {
  navHistory.push({
    tab: currentTab, summaryMode, selectedTag,
    searchInput: $('searchInput')?.value || '',
    sumSearch: $('sumSearch')?.value || '',
    sumMonth: $('sumMonthFilter')?.value || 'ALL',
    sumStage: $('sumStageFilter')?.value || 'ALL',
    sumResult: $('sumResultFilter')?.value || 'ALL',
    sumScoreBasis: $('sumScoreBasis')?.value || 'avg',
    sumScoreSort: $('sumScoreSort')?.value || 'date',
    sumPerfFilter: $('sumPerfFilter')?.value || 'ALL',
    scrollY: window.scrollY || 0
  });
  if (navHistory.length > 25) navHistory.shift();
  updateBackBtn();
}

function goBack() {
  if (!navHistory.length) return;
  const p = navHistory.pop();
  updateBackBtn();
  selectedTag = p.selectedTag || '';
  if (p.summaryMode && p.summaryMode !== summaryMode) switchSummaryMode(p.summaryMode, true);
  $('searchInput').value = p.searchInput || '';
  $('sumSearch').value = p.sumSearch || '';
  $('sumMonthFilter').value = p.sumMonth || 'ALL';
  $('sumStageFilter').value = p.sumStage || 'ALL';
  $('sumResultFilter').value = p.sumResult || 'ALL';
  if ($('sumScoreBasis')) $('sumScoreBasis').value = p.sumScoreBasis || 'avg';
  if ($('sumScoreSort')) $('sumScoreSort').value = p.sumScoreSort || 'date';
  if ($('sumPerfFilter')) $('sumPerfFilter').value = p.sumPerfFilter || 'ALL';
  if ($('tagFilterSelect')) $('tagFilterSelect').value = selectedTag;
  switchTab(p.tab, null, true);
  syncAllClearButtons();
  setTimeout(() => window.scrollTo({ top: p.scrollY || 0, behavior: 'auto' }), 50);
}

function jumpToMatchDetail(matchId) {
  pushNavState();
  switchSummaryMode('bouts', true);
  $('sumSearch').value = '';
  $('sumMonthFilter').value = 'ALL';
  $('sumStageFilter').value = 'ALL';
  $('sumResultFilter').value = 'ALL';
  if ($('sumPerfFilter')) $('sumPerfFilter').value = 'ALL';
  if ($('sumScoreSort')) $('sumScoreSort').value = 'date';
  expandedBoutIds.add(matchId);
  switchTab('summary', null, true);
  syncAllClearButtons();
  setTimeout(() => {
    const r = $('sumRow_' + matchId);
    if (r) {
      r.scrollIntoView({ behavior: 'smooth', block: 'center' });
      r.style.backgroundColor = '#fef3c7';
      setTimeout(() => { r.style.backgroundColor = ''; }, 1600);
    }
  }, 80);
}

function switchKid(id) {
  currentKidId = id;
  applyTheme(id);
  $('btnHailey').classList.toggle('active', id === 'hailey');
  $('btnHayden').classList.toggle('active', id === 'hayden');
  navHistory = [];
  updateBackBtn();
  selectedTag = '';
  expandedTourKeys.clear();
  expandedBoutIds.clear();
  expandedRemarkIds.clear();
  expandedTeamLogKeys.clear();
  oppBoutToggleState = {};
  if ($('statsHint')) $('statsHint').classList.add('hidden');
  refreshAll();
}

function jumpToOpponent(n) {
  pushNavState();
  selectedTag = '';
  if ($('tagFilterSelect')) $('tagFilterSelect').value = '';
  $('searchInput').value = n;
  switchTab('lookup', null, true);
}

function switchTab(tab, btn, skip) {
  if (tab === 'add') tab = 'summary';
  if (!skip && tab !== currentTab) pushNavState();
  currentTab = tab;
  ['summary', 'lookup', 'add', 'settings'].forEach(t0 => {
    $('tab-' + t0)?.classList.toggle('hidden', t0 !== tab);
  });
  $('appShell').classList.toggle('wide', tab === 'summary');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  (btn || document.querySelector(`.nav-btn[data-tab="${tab}"]`))?.classList.add('active');
  if (tab === 'summary') renderSummary();
  if (tab === 'lookup') renderLookup();
  if (tab === 'settings') renderSettings();
  syncAllClearButtons();
}

function refreshAll() {
  renderOfflinePanel();
  renderLatestUpdateBar();
  populateSummaryMonths();
  renderSummary();
  renderLookupDropdowns();
  renderLookup();
  renderSettings();
  syncAllClearButtons();
}

function toggleTeamLog(k) {
  if (expandedTeamLogKeys.has(k)) expandedTeamLogKeys.delete(k);
  else expandedTeamLogKeys.add(k);
  renderSummary();
  renderLookup();
}

function renderTeamLogWidget(tid, prefix) {
  const tl = db[currentKidId]?.team_logs?.[tid];
  if (!tl || !tl.bouts || !tl.bouts.length) return '';
  const key = `${prefix}_${tid}`;
  const isOpen = expandedTeamLogKeys.has(key);
  let tableHtml = '';
  if (isOpen) {
    const rows = [...tl.bouts].sort((a, b) => (Number(a.bout) || 0) - (Number(b.bout) || 0)).map(b => {
      const cls = (Number(b.our_leg) > Number(b.opp_leg)) ? 'W' : ((Number(b.our_leg) < Number(b.opp_leg)) ? 'L' : 'Team');
      return `<tr class="${b.is_kid ? 'team-log-row-kid' : ''}">
        <td style="width:36px">B${esc(b.bout)}</td>
        <td>${esc(b.opp_fencer)} <span style="color:var(--muted);font-weight:400">vs</span> ${esc(b.our_fencer)} ${b.youtube_url ? ytIconBtn(b.youtube_url, 'sm', 'Video') : ''}</td>
        <td style="width:52px;text-align:center"><span class="mini-score ${cls}" style="min-width:34px;padding:2px 5px;font-size:11px">${esc(b.opp_leg)}:${esc(b.our_leg)}</span></td>
        <td style="width:54px;text-align:right;color:var(--muted);font-size:11px">${esc(b.running_score || '-')}</td>
      </tr>`;
    }).join('');
    const h1 = lang === 'en' ? 'Leg' : '局';
    const h2 = lang === 'en' ? 'Opp (L) vs Ours (R)' : '敵方 (左) vs 我方 (右)';
    const h3 = lang === 'en' ? 'Leg' : '單局';
    const h4 = lang === 'en' ? 'Cum' : '累計';
    tableHtml = `<div class="team-log-box"><table class="team-log-table"><thead><tr><th>${h1}</th><th>${h2}</th><th style="text-align:center">${h3}</th><th style="text-align:right">${h4}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const lbl = lang === 'en'
    ? `${isOpen ? '▴ Hide' : '▾ Team Relay'}: ${esc(tl.label)} (${tl.bouts.length})`
    : `${isOpen ? '▴ 收合' : '▾ 展開'} 團體全隊賽序：${esc(tl.label)} (共${tl.bouts.length}棒)`;
  return `<div style="margin-top:6px"><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="event.stopPropagation();toggleTeamLog('${esc(key)}')">${lbl}</button>${tableHtml}</div>`;
}

function populateSummaryMonths() {
  const months = [...new Set((db[currentKidId]?.matches || []).map(m => safeStr(m.date).slice(0, 7)).filter(Boolean))].sort((a, b) => b.localeCompare(a));
  const sel = $('sumMonthFilter'), prev = sel.value;
  sel.innerHTML = `<option value="ALL">${esc(t('opt_all_month'))}</option>` + months.map(ym => `<option value="${esc(ym)}">${esc(ym)}</option>`).join('');
  if (months.includes(prev)) sel.value = prev;
}

function switchSummaryMode(mode, skip) {
  if (!skip && mode !== summaryMode) pushNavState();
  summaryMode = mode;
  $('sumBoutBtn').classList.toggle('active', mode === 'bouts');
  $('sumTourBtn').classList.toggle('active', mode === 'tournament');
  $('expandAllBtn').classList.toggle('hidden', mode !== 'tournament');
  renderSummary();
}

function toggleTourRow(i) {
  const g = currentSummaryGroups[i];
  if (!g) return;
  if (expandedTourKeys.has(g.key)) expandedTourKeys.delete(g.key);
  else expandedTourKeys.add(g.key);
  renderSummary();
}

function toggleAllTours() {
  if (expandedTourKeys.size >= currentSummaryGroups.length && currentSummaryGroups.length > 0) {
    expandedTourKeys.clear();
    $('expandAllBtn').textContent = t('exp_all');
  } else {
    currentSummaryGroups.forEach(g => expandedTourKeys.add(g.key));
    $('expandAllBtn').textContent = t('col_all');
  }
  renderSummary();
}

function toggleBoutRow(id) {
  if (expandedBoutIds.has(id)) expandedBoutIds.delete(id);
  else expandedBoutIds.add(id);
  renderSummary();
}

function toggleRemarkText(id) {
  if (expandedRemarkIds.has(id)) expandedRemarkIds.delete(id);
  else expandedRemarkIds.add(id);
  renderSummary();
}

function toggleSumFilters() {
  $('sumFilterDrawer')?.classList.toggle('hidden');
  renderSumFilterStatus();
}

function clearSingleSumFilter(id) {
  const el = $(id); if (!el) return;
  el.value = (id === 'sumScoreBasis') ? 'avg' : ((id === 'sumScoreSort') ? 'date' : 'ALL');
  renderSummary();
}

function resetSumFilters() {
  if ($('sumMonthFilter')) $('sumMonthFilter').value = 'ALL';
  if ($('sumStageFilter')) $('sumStageFilter').value = 'ALL';
  if ($('sumResultFilter')) $('sumResultFilter').value = 'ALL';
  if ($('sumScoreBasis')) $('sumScoreBasis').value = 'avg';
  if ($('sumScoreSort')) $('sumScoreSort').value = 'date';
  if ($('sumPerfFilter')) $('sumPerfFilter').value = 'ALL';
  renderSummary();
}

function renderSumFilterStatus() {
  const defs = [
    { id: 'sumMonthFilter', def: 'ALL' },
    { id: 'sumStageFilter', def: 'ALL' },
    { id: 'sumResultFilter', def: 'ALL' },
    { id: 'sumScoreBasis', def: 'avg' },
    { id: 'sumScoreSort', def: 'date' },
    { id: 'sumPerfFilter', def: 'ALL' }
  ];
  const active = [];
  defs.forEach(d => {
    const sel = $(d.id);
    if (sel && sel.value !== d.def) {
      const txt = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : sel.value;
      active.push({ id: d.id, label: txt });
    }
  });
  const drawerOpen = !$('sumFilterDrawer')?.classList.contains('hidden');
  const btn = $('sumFilterBtn');
  if (btn) {
    btn.classList.toggle('has-active', active.length > 0 || drawerOpen);
    btn.textContent = active.length > 0 ? `${t('btn_filter')} (${active.length})` : t('btn_filter');
  }
  const chips = $('sumActiveChips');
  if (chips) {
    if (!active.length) {
      chips.classList.add('hidden');
      chips.innerHTML = '';
    } else {
      chips.classList.remove('hidden');
      chips.innerHTML = active.map(a => `<button type="button" class="sum-chip-x" onclick="clearSingleSumFilter('${a.id}')">${esc(a.label)} ✕</button>`).join('') +
        `<button type="button" class="sum-chip-reset" onclick="resetSumFilters()">${esc(t('btn_reset_filter'))}</button>`;
    }
  }
}

function renderSummary() {
  const wrap = $('summaryTableWrap');
  try {
    const allMatches = db[currentKidId]?.matches || [];
    const latestTourKey = getLatestTourKey(allMatches);
    if ($('expandAllBtn')) {
      $('expandAllBtn').textContent = (expandedTourKeys.size >= currentSummaryGroups.length && currentSummaryGroups.length > 0) ? t('col_all') : t('exp_all');
    }
    const q = safeStr($('sumSearch')?.value).trim().toLowerCase();
    const mF = $('sumMonthFilter')?.value || 'ALL';
    const sF = $('sumStageFilter')?.value || 'ALL';
    const rF = $('sumResultFilter')?.value || 'ALL';
    const scBasis = $('sumScoreBasis')?.value || 'avg';
    const scSort = $('sumScoreSort')?.value || 'date';
    const perfF = $('sumPerfFilter')?.value || 'ALL';
    renderSumFilterStatus();

    const baseFiltered = allMatches.filter(m => {
      if (mF !== 'ALL' && !safeStr(m.date).startsWith(mF)) return false;
      if (sF !== 'ALL' && m.stage !== sF) return false;
      if (rF !== 'ALL' && getScoreColorClass(m) !== rF) return false;
      if (q) {
        const opp = getDisplayOpp(m);
        const inA = !opp.isRef && (opp.aliases || []).some(a => safeStr(a).toLowerCase().includes(q));
        const inPts = (m.remark_points || []).some(p => safeStr(p).toLowerCase().includes(q));
        if (!(safeStr(m.competition).toLowerCase().includes(q) || safeStr(m.category).toLowerCase().includes(q) || safeStr(m.remark).toLowerCase().includes(q) || inPts || safeStr(m.coach_note).toLowerCase().includes(q) || safeStr(m.opponent_team).toLowerCase().includes(q) || safeStr(opp.name).toLowerCase().includes(q) || inA)) return false;
      }
      return true;
    });

    const nonRef = baseFiltered.filter(m => !m.is_reference);
    const toursCount = getTournamentGroups(baseFiltered).length;
    const ind = nonRef.filter(m => m.result === 'W' || m.result === 'L');
    const wins = ind.filter(m => m.result === 'W').length;
    const pB = ind.filter(m => m.stage === 'Poule'), pW = pB.filter(m => m.result === 'W').length;
    const dB = ind.filter(m => m.stage === 'DE'), dW = dB.filter(m => m.result === 'W').length;
    const totPct = ind.length ? Math.round(wins / ind.length * 100) + '%' : '0%';
    const pPct = pB.length ? Math.round(pW / pB.length * 100) + '%' : '-';
    const dPct = dB.length ? Math.round(dW / dB.length * 100) + '%' : '-';

    const h1 = lang === 'en' ? `🏆 ${toursCount} tournaments` : `🏆 共參加 ${toursCount} 個賽事`;
    const h2 = lang === 'en' ? `⚔️ Individual ${wins}W-${ind.length - wins}L (${totPct}); Total ${nonRef.length} bouts` : `⚔️ 個人賽 ${wins}勝${ind.length - wins}負（勝率 ${totPct}）；連團體共 ${nonRef.length} 場`;
    const h3 = lang === 'en' ? `Poule win rate ${pPct} (${pW}W-${pB.length - pW}L)` : `P 小組賽勝率 ${pPct}（${pW}勝${pB.length - pW}負）`;
    const h4 = lang === 'en' ? `DE win rate ${dPct} (${dW}W-${dB.length - dW}L)` : `DE 淘汰賽勝率 ${dPct}（${dW}勝${dB.length - dW}負）`;

    $('summaryStats').innerHTML =
      `<span style="cursor:pointer" data-h="${esc(h1)}" onclick="showStatHint(this.dataset.h)">🏆<b>${toursCount}</b></span><span class="sep">|</span>` +
      `<span style="cursor:pointer" data-h="${esc(h2)}" onclick="showStatHint(this.dataset.h)">⚔️<b>${wins}W${ind.length - wins}L</b> (${totPct}/${nonRef.length})</span><span class="sep">|</span>` +
      `<span style="cursor:pointer" data-h="${esc(h3)}" onclick="showStatHint(this.dataset.h)">P <b>${pPct}</b></span><span class="sep">|</span>` +
      `<span style="cursor:pointer" data-h="${esc(h4)}" onclick="showStatHint(this.dataset.h)">DE <b>${dPct}</b></span>`;

    if (summaryMode === 'bouts') {
      const boutList = baseFiltered.filter(m => matchesPerfFilter(getBoutScores(m), scBasis, perfF));
      if (!boutList.length) {
        wrap.innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted)">${esc(t('no_data'))}</div>`;
        return;
      }

      const tourMaxDate = {};
      getTournamentGroups(boutList).forEach(g => { tourMaxDate[g.key] = g.maxDate || ''; });
      const sortedAll = [...boutList].sort((a, b) => {
        if (scSort === 'desc' || scSort === 'asc') {
          const va = getBasisScore(getBoutScores(a), scBasis), vb = getBasisScore(getBoutScores(b), scBasis);
          if (va === null && vb !== null) return 1;
          if (va !== null && vb === null) return -1;
          if (va !== null && vb !== null && va !== vb) return scSort === 'desc' ? (vb - va) : (va - vb);
        }
        const ka = getMatchTourKey(a), kb = getMatchTourKey(b);
        if (ka !== kb) return safeStr(tourMaxDate[kb]).localeCompare(safeStr(tourMaxDate[ka])) || safeStr(b.date).localeCompare(safeStr(a.date)) || safeStr(a.competition).localeCompare(safeStr(b.competition));
        return compareBoutsInTour(a, b);
      });

      const rowsHtml = sortedAll.map(m => {
        const opp = getDisplayOpp(m), isOpen = expandedBoutIds.has(m.match_id);
        const mSc = getBoutScores(m), scChips = renderScoreChipsHtml(mSc, { sm: true, right: false });
        const tsBtns = (m.timestamps || []).map(x => `<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url, x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
        const pts = (m.remark_points || []).map(x => safeStr(x).trim()).filter(Boolean);
        const rawRem = safeStr(m.remark).trim(), rawC = safeStr(m.coach_note).trim();
        const studentDisplay = pts.length ? (pts.map(p => '• ' + p).join('\n') + (rawRem ? `\n${t('lbl_orig')}${rawRem}` : '')) : rawRem;
        const isLong = (studentDisplay.length + (rawC ? rawC.length : 0)) > 26 || studentDisplay.includes('\n') || (rawC && rawC.includes('\n'));
        const isRO = expandedRemarkIds.has(m.match_id);

        let remHtml = '<span style="color:#cbd5e1">-</span>';
        if (studentDisplay || rawC) {
          const sNew = (studentDisplay && isWithin14Days(m.remark_at)) ? `<span class="new-badge nb-rem">${t('nb_rem')}</span> ` : '';
          const cNew = ((rawC || mSc.coach !== null) && isWithin14Days(m.coach_note_at)) ? `<span class="new-badge nb-cn">${t('nb_cn')}</span> ` : '';
          const sHtml = studentDisplay ? `<div class="${isLong && !isRO ? 'remark-clamp' : 'remark-full'}">${sNew}${esc(studentDisplay)}</div>` : '';
          const cHtml = rawC ? `<div class="inline-cn ${isLong && !isRO ? 'remark-clamp' : 'remark-full'}">${cNew}👨‍🏫 ${esc(rawC)}</div>` : '';
          remHtml = sHtml + cHtml + (isLong ? `<span class="remark-toggle" onclick="event.stopPropagation();toggleRemarkText('${esc(m.match_id)}')">${isRO ? t('collapse') : t('expand')}</span>` : '');
        }
        const teamW = m.team_match_id ? renderTeamLogWidget(m.team_match_id, `sum_${m.match_id}`) : '';
        const actionBtns = `${m.youtube_url ? `<a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>` : ''}${m.result_url ? `<a class="ext-link blue" style="margin:0 4px" href="${esc(m.result_url)}" target="_blank">${t('btn_res')}</a>` : ''}`;
        const handDesc = opp.handedness === 'Left' ? t('hand_l') : (opp.handedness === 'Right' ? t('hand_r') : t('hand_u'));

        const detailRow = isOpen ? `<tr class="detail-row"><td colspan="7"><div style="display:flex;flex-direction:column;gap:6px;font-size:12px">
          <div><b>${t('lbl_tour_full')}</b>${esc(m.date)} · ${esc(m.competition)} ${esc(m.category)} (${esc(m.round_label || m.stage)}) ${getNewBadgesHtml(m, latestTourKey, { match: true, rem: false, cn: false, vid: true })}</div>
          <div><b>${t('lbl_club')}</b>${esc(m.opponent_team || opp.club_school || '-')} (${handDesc})</div>
          ${renderScoreChipsHtml(mSc, {})}
          <div><b>${t('lbl_review')}</b>${renderStudentReviewHtml(m, { showEmpty: true })}</div>
          ${renderCoachNoteHtml(m)}
          <div>${(m.tags || []).map(x => `<span class="tag">${esc(x)}</span>`).join('')} ${tsBtns}</div>
          ${teamW}
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${actionBtns}</div>
        </div></td></tr>` : '';

        const scoreDisp = (m.result === 'Team' && Number(m.my_score) === 0 && Number(m.opp_score) === 0) ? t('team_lbl') : `${m.my_score}:${m.opp_score}`;
        const tmIcon = (m.team_match_id && db[currentKidId]?.team_logs?.[m.team_match_id]) ? '👥' : '';
        const matchNew = (getMatchTourKey(m) === latestTourKey) ? `<span class="new-badge nb-match">${t('nb_match')}</span>` : '';
        const vidNew = (m.youtube_url && isWithin14Days(m.video_at)) ? `<span class="new-badge nb-vid" style="display:block;margin:2px auto 0;width:fit-content">NEW</span>` : '';
        const oppHtml = opp.isRef
          ? `<span style="font-weight:700;font-size:11.5px;color:var(--muted)">${esc(opp.name)}</span>`
          : `<span class="bout-opp-link" data-opp="${esc(opp.name)}" onclick="event.stopPropagation();jumpToOpponent(this.dataset.opp)">${esc(opp.name)}</span>${opp.handedness === 'Left' ? ' ⚠️' : ''}`;

        return `<tr id="sumRow_${esc(m.match_id)}" class="clickable-row" onclick="toggleBoutRow('${esc(m.match_id)}')">
          <td class="col-date" style="line-height:1.2"><div style="font-weight:700;font-size:10px">${esc(abbrDate(m.date))}</div><div style="font-size:9px;color:var(--muted)">${esc(abbrStageRound(m))}</div>${matchNew}</td>
          <td class="col-comp"><div class="ellipsis-line" style="margin:0;color:var(--text);font-weight:600;font-size:10.5px">${esc(abbrComp(m.competition))}</div></td>
          <td class="col-opp">${oppHtml}${m.opponent_team ? `<div class="team-sub">(${esc(m.opponent_team)})</div>` : ''}</td>
          <td class="col-score"><span class="mini-score ${esc(getScoreColorClass(m))}">${scoreDisp}</span><div style="display:flex;justify-content:center">${scChips}</div></td>
          <td class="col-yt">${ytIconBtn(m.youtube_url, '', 'Video')}${vidNew}</td>
          <td class="col-rem" style="font-size:11px;color:#334155">${remHtml}</td>
          <td class="col-note" style="white-space:nowrap">${tmIcon}<span class="tour-arrow sm">${isOpen ? '▲' : '▼'}</span></td>
        </tr>${detailRow}`;
      }).join('');

      wrap.innerHTML = `<table class="master-table"><thead><tr><th class="col-date">${t('col_date')}</th><th class="col-comp">${t('col_comp')}</th><th class="col-opp">${t('col_opp')}</th><th class="col-score">${t('col_score')}</th><th class="col-yt">${t('col_yt')}</th><th class="col-rem">${t('col_rem')}</th><th class="col-note"></th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
    } else {
      let groups = getTournamentGroups(baseFiltered).filter(g => matchesPerfFilter(getTourScores(g), scBasis, perfF));
      if (scSort === 'desc' || scSort === 'asc') {
        groups.sort((a, b) => {
          const va = getBasisScore(getTourScores(a), scBasis), vb = getBasisScore(getTourScores(b), scBasis);
          if (va === null && vb !== null) return 1;
          if (va !== null && vb === null) return -1;
          if (va !== null && vb !== null && va !== vb) return scSort === 'desc' ? (vb - va) : (va - vb);
          return safeStr(b.maxDate).localeCompare(safeStr(a.maxDate));
        });
      }
      currentSummaryGroups = groups;
      if (!groups.length) {
        wrap.innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted)">${esc(t('no_data'))}</div>`;
        return;
      }

      const rowsHtml = currentSummaryGroups.map((g, idx) => {
        const sorted = sortBoutsInTour(g.matches);
        const gInd = sorted.filter(m => !m.is_reference && (m.result === 'W' || m.result === 'L'));
        const gW = gInd.filter(m => m.result === 'W').length;
        const ts = sorted.reduce((s, m) => s + (Number(m.my_score) || 0), 0);
        const tr = sorted.reduce((s, m) => s + (Number(m.opp_score) || 0), 0);
        const cats = [...new Set(sorted.map(m => m.category).filter(Boolean))].join(' / ');
        const dateLabel = fmtDateLabel(g.minDate, g.maxDate, false);
        const isOpen = expandedTourKeys.has(g.key);
        const tSc = getTourScores(g), tScChips = renderScoreChipsHtml(tSc, { sm: true, right: true });
        const tmIds = [...new Set(sorted.map(m => m.team_match_id).filter(Boolean))];
        const teamLogsHtml = tmIds.map(tid => renderTeamLogWidget(tid, `tour_${g.key}`)).join('');
        const tourPlUrl = (sorted.find(m => safeStr(m.playlist_url).includes('list='))?.playlist_url) || (sorted.find(m => safeStr(m.youtube_url).includes('list=')) || sorted.find(m => m.youtube_url))?.youtube_url || '';
        const tourYtIcon = ytIconBtn(tourPlUrl, 'lg', 'Playlist / Video');
        const tourIsNew = (g.key === latestTourKey);
        const hasNewSubRem = sorted.some(m => (safeStr(m.remark).trim() || (m.remark_points && m.remark_points.length) || sanitizeScoreVal(m.self_score) !== null) && isWithin14Days(m.remark_at));
        const hasNewSubCn = sorted.some(m => (safeStr(m.coach_note).trim() || sanitizeScoreVal(m.coach_score) !== null) && isWithin14Days(m.coach_note_at));
        const hasNewSubVid = sorted.some(m => safeStr(m.youtube_url).trim() && isWithin14Days(m.video_at));
        const tourBadges = `${tourIsNew ? `<span class="new-badge nb-match">${t('nb_match')}</span>` : ''}${hasNewSubRem ? `<span class="new-badge nb-rem">${t('nb_rem')}</span>` : ''}${hasNewSubCn ? `<span class="new-badge nb-cn">${t('nb_cn')}</span>` : ''}${hasNewSubVid ? `<span class="new-badge nb-vid">${t('nb_vid')}</span>` : ''}`;

        let detailRow = '';
        if (isOpen) {
          const subRows = sorted.map(m => {
            const opp = getDisplayOpp(m);
            const mSc = getBoutScores(m), subScChips = renderScoreChipsHtml(mSc, { sm: true });
            const tsBtns = (m.timestamps || []).map(x => `<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url, x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
            const subBtns = m.youtube_url ? ytIconBtn(m.youtube_url, '', 'Video') : '';
            const oppDisp = opp.isRef ? `<span style="font-weight:700;color:var(--muted)">${esc(opp.name)}</span>` : `<span class="bout-opp-link" data-opp="${esc(opp.name)}" onclick="jumpToOpponent(this.dataset.opp)">${esc(opp.name)}</span>${opp.handedness === 'Left' ? ' ⚠️' : ''}`;
            const subBdg = getNewBadgesHtml(m, '', { match: false, rem: true, cn: false, vid: true });
            const subRevHtml = renderStudentReviewHtml(m, { showEmpty: false });
            return `<tr><td>
              <div style="font-size:11px;color:var(--muted);font-weight:700">${esc(abbrStageRound(m))} ${subBdg}</div>
              <div style="margin-top:2px">${oppDisp}${m.opponent_team ? ` <span class="team-sub">(${esc(m.opponent_team)})</span>` : ''}</div>
              ${subScChips}
              ${subRevHtml ? `<div style="margin-top:3px">${subRevHtml}</div>` : ''}
              ${(m.tags && m.tags.length) ? `<div style="margin-top:2px">${m.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
              ${renderCoachNoteHtml(m)}<div>${tsBtns}</div>
            </td><td style="width:110px;text-align:right;vertical-align:top">
              <div><span class="mini-score ${esc(getScoreColorClass(m))}">${m.my_score}:${m.opp_score}</span></div>
              <div style="margin-top:4px">${subBtns}</div>
            </td></tr>`;
          }).join('');
          const resUrl = (sorted.find(m => m.result_url) || {}).result_url || '';
          const hdrBtns = resUrl ? `<div style="margin-bottom:6px"><a class="ext-link blue" style="margin:0" href="${esc(resUrl)}" target="_blank">${t('btn_res_full')}</a></div>` : '';
          detailRow = `<tr class="detail-row"><td colspan="3" style="padding:8px">${hdrBtns}<table class="sub-table"><tbody>${subRows}</tbody></table>${teamLogsHtml}</td></tr>`;
        }
        const onlyRef = sorted.every(m => m.is_reference);
        const statDisp = onlyRef ? t('ref_opp') : (gInd.length ? (lang === 'en' ? `${gW}W ${gInd.length - gW}L` : `${gW}勝 ${gInd.length - gW}負`) : `${t('team_lbl')} ${sorted.length}`);
        return `<tr class="clickable-row" onclick="toggleTourRow(${idx})">
          <td><div style="font-weight:800;font-size:13px">${esc(g.competition)}${tourYtIcon}${tourBadges}</div><div class="ellipsis-line">${esc(dateLabel)}${cats ? ' · ' + esc(cats) : ''}</div></td>
          <td style="width:128px;text-align:right;white-space:nowrap"><div style="font-weight:800;font-size:13px">${statDisp} <span style="font-size:11px;font-weight:600;color:var(--muted)">(${ts}:${tr})</span></div>${tScChips}</td>
          <td style="width:36px;text-align:right"><span class="tour-arrow">${isOpen ? '▲' : '▼'}</span></td>
        </tr>${detailRow}`;
      }).join('');
      wrap.innerHTML = `<table class="master-table"><thead><tr><th>${t('th_tour')}</th><th style="width:128px;text-align:right">${t('th_stat')}</th><th style="width:36px"></th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
    }
    syncAllClearButtons();
  } catch (err) {
    console.error('renderSummary:', err);
    if (wrap) wrap.innerHTML = `<div style="padding:16px;color:#b91c1c;background:#fef2f2;border-radius:8px;font-size:13px">⚠️ ${esc(err.message)}</div>`;
  }
}

function renderLookupDropdowns() {
  const matches = db[currentKidId]?.matches || [], qSel = $('quickPickSelect'), tSel = $('tagFilterSelect');
  if (qSel) {
    const ids = [...new Set(matches.filter(m => !m.is_reference && m.opponent_id !== '__REF__').map(m => m.opponent_id))];
    const sorted = sortOpponentsList(ids.map(id => db.opponents.find(o => o.opponent_id === id)).filter(Boolean), matches);
    qSel.innerHTML = `<option value="">👤 ${lang === 'en' ? 'Quick Pick Opponent' : '快速選擇對手'} (${sorted.length})...</option>` + sorted.map(o => {
      const cnt = getOppSortMeta(o.opponent_id, matches).count;
      return `<option value="${esc(o.name)}">${o.handedness === 'Left' ? '⚠️ ' : ''}${esc(o.name)}${cnt > 1 ? ` (${cnt})` : ''}</option>`;
    }).join('');
  }
  if (tSel) {
    const tagMap = {};
    matches.forEach(m => { (m.tags || []).forEach(r => { const x = safeStr(r).trim(); if (x) tagMap[x] = (tagMap[x] || 0) + 1; }); });
    const tags = Object.entries(tagMap).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    tSel.innerHTML = `<option value="">🏷️ ${lang === 'en' ? 'Filter by Tag' : '檢討標籤篩選'} (${tags.length})...</option>` + tags.map(([x, c]) => `<option value="${esc(x)}">${esc(x)} (${c})</option>`).join('');
    if (selectedTag && tagMap[selectedTag]) tSel.value = selectedTag;
    else if (selectedTag && !tagMap[selectedTag]) { selectedTag = ''; tSel.value = ''; }
  }
}
function onQuickPickChange() { const v = $('quickPickSelect').value; if (!v) return; selectedTag = ''; if ($('tagFilterSelect')) $('tagFilterSelect').value = ''; $('searchInput').value = v; renderLookup(); $('quickPickSelect').value = ''; }
function onTagFilterChange() { selectedTag = $('tagFilterSelect').value || ''; renderLookup(); }
function clearTagFilter() { selectedTag = ''; if ($('tagFilterSelect')) $('tagFilterSelect').value = ''; renderLookup(); }

function renderLookup() {
  const bar = $('activeTagBar');
  if (selectedTag) { renderTagLookup(); syncAllClearButtons(); return; }
  if (bar) bar.classList.add('hidden');
  renderOpponentLookup();
  syncAllClearButtons();
}

function renderTagLookup() {
  const q = safeStr($('searchInput').value).trim().toLowerCase(), matches = db[currentKidId]?.matches || [], c = $('lookupResults'), bar = $('activeTagBar');
  const latestTourKey = getLatestTourKey(matches);
  const list = matches.filter(m => {
    if (!(m.tags || []).some(x => safeStr(x).trim() === selectedTag)) return false;
    if (!q) return true;
    const o = getDisplayOpp(m), inPts = (m.remark_points || []).some(p => safeStr(p).toLowerCase().includes(q));
    return safeStr(m.competition).toLowerCase().includes(q) || safeStr(m.remark).toLowerCase().includes(q) || inPts || safeStr(m.coach_note).toLowerCase().includes(q) || safeStr(o.name).toLowerCase().includes(q);
  }).sort((a, b) => safeStr(b.date).localeCompare(safeStr(a.date)));

  if (bar) {
    bar.classList.remove('hidden');
    bar.innerHTML = `<span>🏷️ ${esc(selectedTag)} (${list.length})</span><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:2px 8px" onclick="clearTagFilter()">✕</button>`;
  }
  if (!list.length) { c.innerHTML = `<div class="card" style="text-align:center;color:var(--muted)">${esc(t('no_data'))}</div>`; return; }
  c.innerHTML = list.map(m => {
    const opp = getDisplayOpp(m);
    const tsBtns = (m.timestamps || []).map(x => `<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url, x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
    const oppH = opp.isRef ? esc(opp.name) : `vs <span class="bout-opp-link" data-opp="${esc(opp.name)}" onclick="jumpToOpponent(this.dataset.opp)">${esc(opp.name)}</span>${opp.handedness === 'Left' ? ' ⚠️' : ''}`;
    const scoreP = m.stage === 'Team' ? `${t('team_lbl')} ${m.my_score}:${m.opp_score}` : `${m.result === 'W' ? t('bout_w') : t('bout_l')} ${m.my_score}:${m.opp_score}`;
    const scChips = renderScoreChipsHtml(getBoutScores(m), { right: true });
    const revHtml = renderStudentReviewHtml(m, { showEmpty: false });
    return `<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
        <div><div style="font-size:11px;color:var(--muted)">${esc(m.date)} · ${esc(m.competition)} (${esc(abbrStageRound(m))}) ${getNewBadgesHtml(m, latestTourKey)}</div><div style="font-weight:800;font-size:15px">${oppH}</div></div>
        <div style="text-align:right"><div class="score-pill ${esc(getScoreColorClass(m))}">${scoreP}</div>${scChips}</div>
      </div>
      ${revHtml ? `<div style="margin-top:5px"><b>${t('lbl_review')}</b>${revHtml}</div>` : ''}
      ${renderCoachNoteHtml(m)}
      <div>${(m.tags || []).map(x => `<span class="tag" style="cursor:pointer" data-t="${esc(x)}" onclick="selectedTag=this.dataset.t;$('tagFilterSelect').value=selectedTag;renderLookup()">${esc(x)}</span>`).join('')}</div>
      <div>${tsBtns}</div>
      <div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap;align-items:center">${m.youtube_url ? `<a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>` : ''}<button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="jumpToMatchDetail('${esc(m.match_id)}')">${t('btn_jump_sum')}</button></div>
    </div>`;
  }).join('');
}

function toggleOppBout(id, def) {
  const cur = (oppBoutToggleState[id] !== undefined) ? oppBoutToggleState[id] : def;
  oppBoutToggleState[id] = !cur;
  renderOpponentLookup();
}
function focusOppBout(oid, mid) {
  oppBoutToggleState[mid] = true;
  renderOpponentLookup();
  setTimeout(() => {
    const el = $('oppBout_' + oid + '_' + mid);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.boxShadow = '0 0 0 2px var(--primary)'; setTimeout(() => { el.style.boxShadow = ''; }, 1400); }
  }, 40);
}

function renderOpponentLookup() {
  const q = safeStr($('searchInput').value).trim().toLowerCase(), matches = db[currentKidId]?.matches || [], c = $('lookupResults');
  const latestTourKey = getLatestTourKey(matches);
  const opps = sortOpponentsList(db.opponents.filter(o => matches.some(m => !m.is_reference && m.opponent_id === o.opponent_id) && (!q || safeStr(o.name).toLowerCase().includes(q) || safeStr(o.club_school).toLowerCase().includes(q) || (o.aliases || []).some(a => safeStr(a).toLowerCase().includes(q)))), matches);
  if (!opps.length) { c.innerHTML = `<div class="card" style="text-align:center;color:var(--muted)">${matches.length ? `${esc(t('not_found'))} "${esc(q)}"` : esc(t('no_opp'))}</div>`; return; }
  c.innerHTML = opps.map(opp => {
    const h2hAsc = matches.filter(m => m.opponent_id === opp.opponent_id).sort((a, b) => safeStr(a.date).localeCompare(safeStr(b.date)) || compareBoutsInTour(a, b));
    const h2hDesc = [...h2hAsc].reverse();
    const ind = h2hAsc.filter(m => m.result === 'W' || m.result === 'L'), wins = ind.filter(m => m.result === 'W').length;
    const hc = opp.handedness === 'Left' ? 'hand-left' : (opp.handedness === 'Right' ? 'hand-right' : 'hand-unknown');
    const ht = opp.handedness === 'Left' ? t('hand_l') : (opp.handedness === 'Right' ? t('hand_r') : t('hand_u'));
    const handEl = `<span class="hand-badge ro ${hc}">${ht}</span>`;
    const trend = h2hAsc.map(m => `<div class="trend-item ${esc(getScoreColorClass(m))}" onclick="focusOppBout('${esc(opp.opponent_id)}','${esc(m.match_id)}')"><div style="font-size:10px">${esc(abbrDate(m.date))}</div><div class="trend-score">${m.result === 'Team' && Number(m.my_score) === 0 && Number(m.opp_score) === 0 ? t('team_lbl') : `${m.my_score}:${m.opp_score}`}</div><div style="font-size:10px">${esc(abbrStageRound(m))}</div></div>`).join('');

    const boutsHtml = h2hDesc.map((m, idx) => {
      const isLatest = (idx === 0), isOpen = (oppBoutToggleState[m.match_id] !== undefined) ? oppBoutToggleState[m.match_id] : isLatest;
      const tsBtns = (m.timestamps || []).map(x => `<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url, x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
      const scoreTxt = (m.result === 'Team' && Number(m.my_score) === 0 && Number(m.opp_score) === 0) ? t('team_lbl') : `${m.stage === 'Team' ? t('team_lbl') + ' ' : ''}${m.my_score}:${m.opp_score}`;
      const mSc = getBoutScores(m), scChips = renderScoreChipsHtml(mSc, { sm: true });
      const hasRem = !!(safeStr(m.remark).trim() || (m.remark_points && m.remark_points.length)), hasCn = !!safeStr(m.coach_note).trim();
      const miniBadges = `${ytIconBtn(m.youtube_url, 'sm', 'Video')}${hasCn ? ' 👨‍🏫' : ''}${(!isOpen && hasRem) ? ' 📝' : ''}`;
      const bBadges = getNewBadgesHtml(m, latestTourKey);
      const bodyHtml = isOpen ? `<div class="opp-bout-body">
        <div style="font-size:11.5px;font-weight:700;color:var(--muted);margin-bottom:3px">${t('lbl_review')}</div>
        ${renderStudentReviewHtml(m, { showEmpty: true })}
        ${renderCoachNoteHtml(m)}
        <div>${(m.tags || []).map(x => `<span class="tag" style="cursor:pointer" data-t="${esc(x)}" onclick="selectedTag=this.dataset.t;$('tagFilterSelect').value=selectedTag;renderLookup()">${esc(x)}</span>`).join('')}</div>
        <div>${tsBtns}</div>
        ${m.team_match_id ? renderTeamLogWidget(m.team_match_id, `opp_${m.match_id}`) : ''}
        <div>${m.youtube_url ? `<a class="ext-link" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>` : ''}${m.result_url ? `<a class="ext-link blue" href="${esc(m.result_url)}" target="_blank">${t('btn_res_full')}</a>` : ''}</div>
        <div style="margin-top:6px"><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="jumpToMatchDetail('${esc(m.match_id)}')">${t('btn_jump_sum')}</button></div>
      </div>` : '';
      return `<div id="oppBout_${esc(opp.opponent_id)}_${esc(m.match_id)}" class="opp-bout-item ${isLatest ? 'latest' : ''}">
        <div class="opp-bout-hdr" onclick="toggleOppBout('${esc(m.match_id)}',${isLatest})">
          <div style="min-width:0"><div class="opp-bout-title">${isLatest ? `<span style="color:var(--primary)">${t('latest_tag')}</span> ` : ''}${esc(m.date)} · ${esc(m.competition)} ${bBadges}</div><div class="opp-bout-sub">${esc(abbrStageRound(m))}${m.opponent_team ? ' · ' + esc(m.opponent_team) : ''} ${miniBadges}</div>${scChips}</div>
          <div class="opp-bout-right"><span class="mini-score ${esc(getScoreColorClass(m))}">${scoreTxt}</span><span class="opp-arrow">${isOpen ? '▲' : '▼'}</span></div>
        </div>${bodyHtml}
      </div>`;
    }).join('');

    const metaTxt = lang === 'en' ? `${esc(opp.club_school || '-')} · ${h2hAsc.length} bouts (<b>${wins}W ${ind.length - wins}L</b>)` : `${esc(opp.club_school || '未填屬會')} · 交手 ${h2hAsc.length} 次 (<b>${wins}勝 ${ind.length - wins}負</b>)`;
    return `<div class="card"><div class="h2h-header"><div style="min-width:0;flex:1"><div class="opp-name">${esc(opp.name)}</div><div class="opp-meta">${metaTxt}</div>${(opp.aliases && opp.aliases.length) ? `<div class="small-note">${lang === 'en' ? 'Aliases: ' : '別名：'}${esc(opp.aliases.join(', '))}</div>` : ''}</div><div style="flex-shrink:0">${handEl}</div></div><div class="trend-bar">${trend}</div><div class="opp-bout-list">${boutsHtml}</div></div>`;
  }).join('');
}

function renderSettings() {
  renderOfflinePanel();
}

function init() {
  setupClearButtons();
  applyTheme(currentKidId);
  if ($('oppSortSelect')) $('oppSortSelect').value = oppSort;
  $('sumBoutBtn').classList.toggle('active', summaryMode === 'bouts');
  $('sumTourBtn').classList.toggle('active', summaryMode === 'tournament');
  $('expandAllBtn').classList.toggle('hidden', summaryMode !== 'tournament');
  applyStaticI18n();
  loadOfflineDbFromStorage();
  refreshAll();
  if (location.protocol.startsWith('http')) {
    const mf = document.createElement('link');
    mf.rel = 'manifest'; mf.href = './manifest.json';
    document.head.appendChild(mf);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
