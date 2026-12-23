```javascript
function renderShareView(){
  const wrap=$('tab-share'); if(!wrap)return;
  if(db.shareError){
    wrap.innerHTML=`<div class="card" style="text-align:center;padding:28px 14px"><div style="font-size:32px;margin-bottom:8px">🔒</div><div style="font-weight:800;font-size:16px;color:var(--loss)">${esc(db.shareError)}</div><div class="small-note" style="margin-top:6px">${lang==='en'?'This link may have expired or been revoked by the owner.':'請向分享者確認最新連結。'}</div></div>`;
    return;
  }
  const meta=db.shareMeta||{}, matches=sortBoutsInTour(db[currentKidId]?.matches||[]);
  if(!matches.length){ wrap.innerHTML=`<div class="card" style="text-align:center;padding:24px;color:var(--muted)">${esc(t('no_data'))}</div>`; return; }

  const dates=matches.map(m=>safeStr(m.date)).filter(Boolean).sort();
  const dateLabel=fmtDateLabel(dates[0]||'',dates[dates.length-1]||'',true);
  const cats=[...new Set(matches.map(m=>m.category).filter(Boolean))].join(' / ');
  const compTitle=meta.competition||matches[0]?.competition||'Fencing Event';
  const resUrl=(matches.find(m=>m.result_url)||{}).result_url||'';
  const plUrl=(matches.find(m=>safeStr(m.playlist_url).includes('list='))?.playlist_url)||'';
  const showFullTeamCards=(meta.show_teammates!==false)&&Object.keys(db[currentKidId]?.team_logs||{}).length>0;
  const shownTeamIds=new Set();
  let teamCardsHtml='', teamBoutCnt=0, teamOurPts=0, teamOppPts=0;

  if(showFullTeamCards){
    const seenTm=new Set(), orderedTids=[];
    matches.forEach(m=>{ if(m.team_match_id&&!seenTm.has(m.team_match_id)){ seenTm.add(m.team_match_id); orderedTids.push(m.team_match_id); } });
    Object.keys(db[currentKidId].team_logs).forEach(tid=>{ if(!seenTm.has(tid)){ seenTm.add(tid); orderedTids.push(tid); } });

    teamCardsHtml=orderedTids.map(tid=>{
      const tl=db[currentKidId].team_logs[tid]; if(!tl||!tl.bouts||!tl.bouts.length)return '';
      shownTeamIds.add(tid);
      const sortedB=[...tl.bouts].sort((a,b)=>(Number(a.bout)||0)-(Number(b.bout)||0));
      teamBoutCnt+=sortedB.length;
      const sumOur=sortedB.reduce((s,b)=>s+(Number(b.our_leg)||0),0), sumOpp=sortedB.reduce((s,b)=>s+(Number(b.opp_leg)||0),0);
      const lastB=sortedB[sortedB.length-1], rm=lastB?safeStr(lastB.running_score).match(/^(\d+)\s*[:：\-]\s*(\d+)$/):null;
      if(rm&&(Number(rm[2])>=sumOur&&Number(rm[1])>=sumOpp)&&(Number(rm[2])>0||Number(rm[1])>0)){ teamOppPts+=Number(rm[1]); teamOurPts+=Number(rm[2]); }
      else{ teamOppPts+=sumOpp; teamOurPts+=sumOur; }

      const linkedKidMatches=matches.filter(m=>m.team_match_id===tid&&!m.is_reference);
      const h1=lang==='en'?'Leg':'局',h2=lang==='en'?'Opp (L) vs Ours (R)':'敵方 (左) vs 我方 (右)',h3=lang==='en'?'Leg':'單局',h4=lang==='en'?'Cum':'累計',h5=lang==='en'?'Vid':'片';
      const rows=sortedB.map(b=>{
        const cls=(Number(b.our_leg)>Number(b.opp_leg))?'W':((Number(b.our_leg)<Number(b.opp_leg))?'L':'Team');
        const mm=b.is_kid?(linkedKidMatches.find(m=>{ const num=safeStr(m.round_label).match(/\d+/); return num&&Number(num[0])===Number(b.bout); })||(linkedKidMatches.length===1?linkedKidMatches[0]:null)):null;
        let legYt=safeStr(b.youtube_url).trim(); if(!legYt&&mm&&mm.youtube_url) legYt=mm.youtube_url;
        const vidCell=legYt?ytIconBtn(legYt,'','Video'):'<span style="color:#cbd5e1">-</span>';
        let extraRow='';
        if(mm){
          const tsBtns=(mm.timestamps||[]).map(x=>`<a class="ts-btn" href="${esc(ytJumpUrl(mm.youtube_url,x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
          const revHtml=meta.show_remark?renderStudentReviewHtml(mm,{showEmpty:false}):'';
          const tagHtml=(meta.show_remark&&mm.tags&&mm.tags.length)?`<div style="margin-bottom:3px">${mm.tags.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div>`:'';
          const cnHtml=(meta.show_coach_note&&safeStr(mm.coach_note).trim())?renderCoachNoteHtml(mm):'';
          if(revHtml||tagHtml||cnHtml||tsBtns) extraRow=`<tr><td colspan="5" style="background:var(--thead);padding:6px 8px">${revHtml}${tagHtml}${cnHtml}<div>${tsBtns}</div></td></tr>`;
        }
        return `<tr class="${b.is_kid?'team-log-row-kid':''}"><td style="width:36px">B${esc(b.bout)}</td><td>${esc(b.opp_fencer)} <span style="color:var(--muted);font-weight:400">vs</span> ${b.is_kid?'⭐ ':''}${esc(b.our_fencer)}</td><td style="width:52px;text-align:center"><span class="mini-score ${cls}" style="min-width:34px;padding:2px 5px;font-size:11px">${esc(b.opp_leg)}:${esc(b.our_leg)}</span></td><td style="width:52px;text-align:right;color:var(--muted);font-size:11px">${esc(b.running_score||'-')}</td><td style="width:42px;text-align:center">${vidCell}</td></tr>${extraRow}`;
      }).join('');
      return `<div class="card"><div style="font-size:12px;font-weight:800;color:var(--primary);margin-bottom:4px">${esc(t('sh_tm_card_title'))}</div><div style="font-size:14px;font-weight:800;margin-bottom:6px">${esc(tl.label||'團體賽全隊賽序')}</div><div class="team-log-box" style="margin-top:0"><table class="team-log-table"><thead><tr><th>${h1}</th><th>${h2}</th><th style="text-align:center">${h3}</th><th style="text-align:right">${h4}</th><th style="text-align:center">${h5}</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    }).join('');
  }

  const otherMatches=matches.filter(m=>!(showFullTeamCards&&m.team_match_id&&shownTeamIds.has(m.team_match_id)));
  const otherNonRef=otherMatches.filter(m=>!m.is_reference), ind=otherNonRef.filter(m=>m.result==='W'||m.result==='L'), wins=ind.filter(m=>m.result==='W').length;
  const totScored=teamOurPts+otherNonRef.reduce((s,m)=>s+(Number(m.my_score)||0),0), totRec=teamOppPts+otherNonRef.reduce((s,m)=>s+(Number(m.opp_score)||0),0), totalBoutCount=teamBoutCnt+otherNonRef.length;
  const scopeTag=meta.scope==='bout'?(lang==='en'?'⚔️ Shared Bout':'⚔️ 單場分享'):(lang==='en'?'🏆 Shared Event':'🏆 賽事分享');
  let statHtml='';
  if(meta.scope==='tournament'||showFullTeamCards){
    statHtml=`<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--primary)">${ind.length?`<span>⚔️ ${wins}W ${ind.length-wins}L (${Math.round(wins/ind.length*100)}%)</span>`:''}<span>📊 ${lang==='en'?'Score':'得分'} ${totScored}:${totRec}</span><span>📋 ${totalBoutCount} ${lang==='en'?'bouts':'場'}</span></div>`;
  }
  const plBtn=plUrl?`<a class="ts-btn" style="margin:0;padding:6px 12px;font-size:13.5px;font-weight:800;background:#fff1f2;border:1.5px solid #fecaca;border-radius:8px;color:#b91c1c;white-space:nowrap;gap:6px" href="${esc(plUrl)}" target="_blank"><span style="font-size:16px;line-height:1">▶</span><span>${lang==='en'?'Play All Clips ↗':'播放全部片段 ↗'}</span></a>`:'';
  const docUrl=safeStr(meta.doc_url).trim(), docTxt=safeStr(meta.doc_label).trim()||(lang==='en'?'Shared File ↗':'分享文件 ↗');
  const docBtn=docUrl?`<a class="ts-btn" style="margin:0;padding:6px 12px;font-size:13.5px;font-weight:800;background:#e0f2fe;border:1.5px solid #7dd3fc;border-radius:8px;color:#0369a1;white-space:nowrap;gap:6px" href="${esc(docUrl)}" target="_blank"><span style="font-size:18px;line-height:1">📂</span><span>${esc(docTxt)}${docTxt.includes('↗')?'':' ↗'}</span></a>`:'';
  const resBtn=resUrl?`<a class="ext-link blue" style="margin:0;display:inline-flex;align-items:center" href="${esc(resUrl)}" target="_blank">${t('btn_res_full')}</a>`:'';
  const heroLinks=(plBtn||docBtn||resBtn)?`<div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">${plBtn}${docBtn}${resBtn}</div>`:'';
  const hero=`<div class="share-hero"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="tag" style="margin:0;font-size:12px;font-weight:800">🤺 ${esc(meta.kid_name||currentKidId)}</span><span style="font-size:11px;font-weight:700;color:var(--muted)">${scopeTag}</span></div><div style="font-size:18px;font-weight:800;color:var(--text);margin-top:6px">${esc(compTitle)}</div><div class="small-note" style="font-size:12px;margin-top:2px">📅 ${esc(dateLabel)}${cats?' · '+esc(cats):''}</div>${statHtml}${heroLinks}</div>`;

  const cards=otherMatches.map(m=>{
    const opp=getDisplayOpp(m), hc=opp.handedness==='Left'?'hand-left':(opp.handedness==='Right'?'hand-right':'hand-unknown');
    const ht=opp.handedness==='Left'?t('hand_l'):(opp.handedness==='Right'?t('hand_r'):'');
    const handBadge=ht?`<span class="hand-badge ro ${hc}" style="padding:2px 7px;font-size:10.5px">${ht}</span>`:'';
    const scoreDisp=(m.result==='Team'&&Number(m.my_score)===0&&Number(m.opp_score)===0)?t('team_lbl'):`${m.stage==='Team'?t('team_lbl')+' ':''}${m.my_score}:${m.opp_score}`;
    const tsBtns=(m.timestamps||[]).map(x=>`<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url,x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
    const clubTxt=m.opponent_team||opp.club_school||'';
    const remHtml=meta.show_remark?renderStudentReviewHtml(m,{showEmpty:false}):'';
    const tagHtml=(meta.show_remark&&m.tags&&m.tags.length)?`<div style="margin-top:4px">${m.tags.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div>`:'';
    const cnHtml=(meta.show_coach_note&&safeStr(m.coach_note).trim())?renderCoachNoteHtml(m):'';
    const teamW=(!showFullTeamCards&&m.team_match_id)?renderTeamLogWidget(m.team_match_id,'share_'+m.match_id):'';
    return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div style="font-size:11.5px;font-weight:700;color:var(--muted)">${esc(m.date)} · ${esc(abbrStageRound(m))}${m.category?' · '+esc(m.category):''}</div><div style="font-weight:800;font-size:16px;margin-top:2px;display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span>${opp.isRef?esc(opp.name):'vs '+esc(opp.name)}</span>${handBadge}</div>${clubTxt?`<div class="small-note">${esc(clubTxt)}</div>`:''}</div><span class="score-pill ${esc(getScoreColorClass(m))}">${esc(scoreDisp)}</span></div>${remHtml}${tagHtml}${cnHtml}<div>${tsBtns}</div>${teamW}${m.youtube_url?`<div style="margin-top:6px"><a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a></div>`:''}</div>`;
  }).join('');
  const secHdr=(teamCardsHtml.trim()&&cards.trim())?`<div style="font-size:12px;font-weight:800;color:var(--primary);margin:4px 2px 6px">${esc(t('sh_kid_bouts_title'))}</div>`:'';
  wrap.innerHTML=hero+teamCardsHtml+secHdr+cards;
}

function updateShareTeammatesOption(){
  const sc=$('shScopeWrap').classList.contains('hidden')?'tournament':$('shScope').value;
  const hasLog=(sc==='bout')?shState.hasTeamLogBout:shState.hasTeamLogTour, hasStage=(sc==='bout')?shState.hasTeamStageBout:shState.hasTeamStageTour;
  const wrap=$('shTeammatesWrap'), hint=$('shNoTeamLogHint');
  if(wrap) wrap.classList.toggle('hidden',!hasLog);
  if(hasLog&&$('shShowTeammates')) $('shShowTeammates').checked=true;
  if(hint){
    if(!hasLog&&hasStage){ hint.textContent=lang==='en'?'💡 No full Team Relay Log saved yet.':'💡 此團體賽尚未建立全隊賽序。'; hint.classList.remove('hidden'); }
    else hint.classList.add('hidden');
  }
}
function openShareModal(defaultScope,ym,comp,matchId){
  if(guardParentOnly())return;
  const kidName=currentKidId==='hailey'?'Hailey':'Hayden', matches=db[currentKidId]?.matches||[], logs=db[currentKidId]?.team_logs||{};
  if(defaultScope==='bout'&&matchId){
    const m=matches.find(x=>x.match_id===matchId); if(!m)return;
    const opp=getDisplayOpp(m), resolvedYm=safeStr(m.date).slice(0,7), resolvedComp=safeStr(m.competition||'常規賽事').trim();
    const tourMatches=matches.filter(x=>safeStr(x.date).slice(0,7)===resolvedYm&&safeStr(x.competition||'常規賽事').trim()===resolvedComp);
    shState={kid_id:currentKidId,scope:'bout',ym:resolvedYm,comp:resolvedComp,matchId,label:`${kidName} · ${m.date} ${resolvedComp} (${opp.isRef?opp.name:'vs '+opp.name})`,hasTeamLogBout:!!(m.team_match_id&&logs[m.team_match_id]),hasTeamLogTour:tourMatches.some(x=>x.team_match_id&&logs[x.team_match_id]),hasTeamStageBout:m.stage==='Team',hasTeamStageTour:tourMatches.some(x=>x.stage==='Team')};
    $('shScopeWrap').classList.remove('hidden'); $('shScope').value='bout';
  } else {
    const tourMatches=matches.filter(x=>safeStr(x.date).slice(0,7)===(ym||'')&&safeStr(x.competition||'常規賽事').trim()===(comp||''));
    shState={kid_id:currentKidId,scope:'tournament',ym:ym||'',comp:comp||'',matchId:'',label:`${kidName} · ${ym||''} ${comp||''}`,hasTeamLogBout:false,hasTeamLogTour:tourMatches.some(x=>x.team_match_id&&logs[x.team_match_id]),hasTeamStageBout:false,hasTeamStageTour:tourMatches.some(x=>x.stage==='Team')};
    $('shScopeWrap').classList.add('hidden'); $('shScope').value='tournament';
  }
  $('shTargetBanner').textContent=shState.label; $('shShowRemark').checked=true; $('shShowCoach').checked=false; $('shLang').value=lang;
  $('shResultBox').classList.add('hidden'); $('shResultUrl').value='';
  const prevDoc=(db.shares||[]).find(s=>s.kid_id===currentKidId&&s.ym===shState.ym&&s.competition===shState.comp&&s.doc_url);
  $('shDocUrl').value=prevDoc?prevDoc.doc_url:''; $('shDocLabel').value=prevDoc?(prevDoc.doc_label||''):'';
  updateShareTeammatesOption(); syncAllClearButtons(); $('shareModal').classList.remove('hidden');
}
function closeShareModal(){ $('shareModal').classList.add('hidden'); }
function onShareScopeChange(){
  const sc=$('shScope').value; shState.scope=sc;
  const kidName=shState.kid_id==='hailey'?'Hailey':'Hayden';
  $('shTargetBanner').textContent=(sc==='tournament')?`${kidName} · ${shState.ym} ${shState.comp}`:shState.label;
  updateShareTeammatesOption(); $('shResultBox').classList.add('hidden');
}
function generateShareLink(){
  if(guardParentOnly())return;
  const sc=$('shScopeWrap').classList.contains('hidden')?'tournament':$('shScope').value, kidName=shState.kid_id==='hailey'?'Hailey':'Hayden';
  const lbl=sc==='tournament'?`${kidName} · ${shState.ym} ${shState.comp}`:shState.label, hasTmOpt=!$('shTeammatesWrap').classList.contains('hidden');
  const cfg={kid_id:shState.kid_id,scope:sc,ym:shState.ym,competition:shState.comp,match_id:sc==='bout'?shState.matchId:'',show_remark:$('shShowRemark').checked,show_coach_note:$('shShowCoach').checked,show_teammates:hasTmOpt?$('shShowTeammates').checked:false,doc_url:$('shDocUrl').value.trim(),doc_label:$('shDocLabel').value.trim(),default_lang:$('shLang').value,label:lbl};
  showLoading('Creating link...');
  google.script.run.withSuccessHandler(res=>{
    hideLoading(); db=res.data||db; $('shResultUrl').value=res.url||''; $('shResultBox').classList.remove('hidden'); renderSettings();
    if(res.url&&navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(res.url).then(()=>{ const b=$('shCopyResultBtn'); if(b){ const old=b.textContent; b.textContent=t('copied'); setTimeout(()=>b.textContent=old,1600); } }).catch(()=>{});
  }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).createShareLink(cfg);
}
function revokeShareLink(shareId){
  if(guardParentOnly())return;
  if(!confirm(lang==='en'?'Revoke this share link?':'確定撤銷此分享連結？'))return;
  showLoading('Revoking...');
  google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).deleteShareLink(shareId);
}

function openEditTeamLogModal(tid,linkMatchIds,defaultLabel){
  if(guardParentOnly())return;
  const kidMatches=db[currentKidId]?.matches||[], kidName=currentKidId==='hailey'?'Hailey':'Hayden';
  if(tid&&db[currentKidId]?.team_logs?.[tid]){
    const tl=db[currentKidId].team_logs[tid], linkedMatches=kidMatches.filter(m=>m.team_match_id===tid&&!m.is_reference);
    const bouts=[...(tl.bouts||[])].sort((a,b)=>(Number(a.bout)||0)-(Number(b.bout)||0)).map(b=>{
      let yt=safeStr(b.youtube_url).trim();
      if(b.is_kid&&!yt){ const mm=linkedMatches.find(m=>{ const num=safeStr(m.round_label).match(/\d+/); return num&&Number(num[0])===Number(b.bout); })||(linkedMatches.length===1?linkedMatches[0]:null); if(mm&&mm.youtube_url) yt=mm.youtube_url; }
      return {bout:Number(b.bout)||1,opp_fencer:safeStr(b.opp_fencer),our_fencer:safeStr(b.our_fencer),opp_leg:Number(b.opp_leg)||0,our_leg:Number(b.our_leg)||0,running_score:safeStr(b.running_score),is_kid:!!b.is_kid,youtube_url:yt};
    });
    tlState={team_match_id:tid,link_match_ids:[],label:safeStr(tl.label),bouts};
  } else {
    const ids=Array.isArray(linkMatchIds)?linkMatchIds:[], matched=kidMatches.filter(m=>ids.includes(m.match_id));
    const bouts=matched.map((m,idx)=>{ const opp=getDisplayOpp(m), num=safeStr(m.round_label).match(/\d+/); return {bout:num?Number(num[0]):(idx+1),opp_fencer:opp.isRef?'':safeStr(opp.name),our_fencer:kidName,opp_leg:Number(m.opp_score)||0,our_leg:Number(m.my_score)||0,running_score:'',is_kid:!m.is_reference,youtube_url:safeStr(m.youtube_url)}; }).sort((a,b)=>a.bout-b.bout);
    if(!bouts.length) bouts.push({bout:1,opp_fencer:'',our_fencer:'',opp_leg:0,our_leg:0,running_score:'',is_kid:false,youtube_url:''});
    tlState={team_match_id:'',link_match_ids:ids,label:defaultLabel||'團體賽全隊賽序',bouts};
  }
  $('tlContextBanner').textContent=`🤺 ${kidName} · ${tlState.team_match_id?'ID: '+tlState.team_match_id:(lang==='en'?'New Team Relay Log':'建立新團體全隊賽序')}`;
  $('tlLabelInput').value=tlState.label; $('tlSyncMatches').checked=true; renderTeamLogEditorBouts(); $('editTeamLogModal').classList.remove('hidden');
}
function openCreateTeamLogFromBe(){
  if(guardParentOnly())return;
  const teamBouts=beState.bouts.filter(b=>b.stage==='Team'&&!b.team_match_id&&b.match_id), ids=teamBouts.map(b=>b.match_id);
  const comp=$('beCompName').value.trim()||beState.origComp||'團體賽', club=teamBouts.find(b=>b.opponent_club)?.opponent_club||'';
  openEditTeamLogModal('',ids,club?`${comp} (${club})`:comp);
}
function closeEditTeamLogModal(){ tlState={team_match_id:'',link_match_ids:[],label:'',bouts:[]}; $('editTeamLogModal').classList.add('hidden'); }
function addTeamLogBout(){ const maxB=tlState.bouts.reduce((mx,b)=>Math.max(mx,Number(b.bout)||0),0); tlState.bouts.push({bout:maxB+1,opp_fencer:'',our_fencer:'',opp_leg:0,our_leg:0,running_score:'',is_kid:false,youtube_url:''}); renderTeamLogEditorBouts(); }
function fillTeamLogTo9(){ const ex=new Set(tlState.bouts.map(b=>Number(b.bout))); for(let n=1;n<=9;n++) if(!ex.has(n)) tlState.bouts.push({bout:n,opp_fencer:'',our_fencer:'',opp_leg:0,our_leg:0,running_score:'',is_kid:false,youtube_url:''}); tlState.bouts.sort((a,b)=>(Number(a.bout)||0)-(Number(b.bout)||0)); renderTeamLogEditorBouts(); }
function removeTeamLogBout(i){ tlState.bouts.splice(i,1); renderTeamLogEditorBouts(); }
function moveTeamLogBout(i,dir){ const j=i+dir; if(j<0||j>=tlState.bouts.length)return; const tmp=tlState.bouts[i]; tlState.bouts[i]=tlState.bouts[j]; tlState.bouts[j]=tmp; renderTeamLogEditorBouts(); }
function swapTeamLogFencers(i){ const b=tlState.bouts[i]; if(!b)return; const tmp=b.opp_fencer; b.opp_fencer=b.our_fencer; b.our_fencer=tmp; renderTeamLogEditorBouts(); }
function swapTeamLogScores(i){ const b=tlState.bouts[i]; if(!b)return; const tmp=b.opp_leg; b.opp_leg=b.our_leg; b.our_leg=tmp; const rm=safeStr(b.running_score).match(/^(\d+)\s*[:：\-]\s*(\d+)$/); if(rm) b.running_score=`${rm[2]}:${rm[1]}`; renderTeamLogEditorBouts(); }
function swapAllTeamLogSides(){ tlState.bouts.forEach(b=>{ const tf=b.opp_fencer; b.opp_fencer=b.our_fencer; b.our_fencer=tf; const ts=b.opp_leg; b.opp_leg=b.our_leg; b.our_leg=ts; const rm=safeStr(b.running_score).match(/^(\d+)\s*[:：\-]\s*(\d+)$/); if(rm) b.running_score=`${rm[2]}:${rm[1]}`; }); renderTeamLogEditorBouts(); }
function recalcTeamLogRunning(){ let cOpp=0,cOur=0; tlState.bouts.sort((a,b)=>(Number(a.bout)||0)-(Number(b.bout)||0)).forEach(b=>{ cOpp+=Number(b.opp_leg)||0; cOur+=Number(b.our_leg)||0; b.running_score=`${cOpp}:${cOur}`; }); renderTeamLogEditorBouts(); }
function recalcTeamLogLegsFromRunning(){ let pOpp=0,pOur=0,upd=0; tlState.bouts.sort((a,b)=>(Number(a.bout)||0)-(Number(b.bout)||0)).forEach(b=>{ const rm=safeStr(b.running_score).match(/^(\d+)\s*[:：\-]\s*(\d+)$/); if(!rm)return; const cOpp=Number(rm[1]),cOur=Number(rm[2]); b.opp_leg=Math.max(0,cOpp-pOpp); b.our_leg=Math.max(0,cOur-pOur); pOpp=cOpp; pOur=cOur; upd++; }); renderTeamLogEditorBouts(); if(!upd) alert(lang==='en'?'Enter Cumulative scores first!':'請先輸入累計比數！'); }
function renderTeamLogEditorBouts(){
  const list=$('tlBoutsList'); if(!list)return;
  const fillBtn=tlState.bouts.length<9?`<div style="margin-bottom:8px;display:flex;justify-content:flex-end"><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="fillTeamLogTo9()">${lang==='en'?'➕ Fill B1~B9':'➕ 補齊 B1~B9 局'}</button></div>`:'';
  if(!tlState.bouts.length){ list.innerHTML=fillBtn+'<div class="small-note" style="text-align:center;padding:12px">No bouts.</div>'; return; }
  const kidLabel=currentKidId==='hailey'?'Hailey':'Hayden';
  list.innerHTML=fillBtn+tlState.bouts.map((b,i)=>`<div class="be-box ${b.is_kid?'tl-kid':''}"><div class="be-box-head"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span style="font-size:12px;font-weight:800;color:var(--primary)">Bout</span><input type="number" min="1" max="20" value="${b.bout}" style="width:52px;padding:3px 6px;font-size:12px;font-weight:800" oninput="tlState.bouts[${i}].bout=Number(this.value)||1" /><label style="display:inline-flex;align-items:center;gap:4px;margin:0;cursor:pointer;color:var(--text);font-size:11.5px"><input type="checkbox" style="width:auto" ${b.is_kid?'checked':''} onchange="tlState.bouts[${i}].is_kid=this.checked;renderTeamLogEditorBouts()" /><span>⭐ ${kidLabel}</span></label></div><div style="display:flex;gap:4px;align-items:center"><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:2px 7px" ${i===0?'disabled':''} onclick="moveTeamLogBout(${i},-1)">⬆️</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:2px 7px" ${i===tlState.bouts.length-1?'disabled':''} onclick="moveTeamLogBout(${i},1)">⬇️</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;color:var(--loss);border-color:#fca5a5" onclick="removeTeamLogBout(${i})">🗑️</button></div></div><div style="display:grid;grid-template-columns:1fr auto 1fr;gap:5px;align-items:end"><div><span class="be-lbl">${lang==='en'?'Opponent (Left)':'敵方劍手 (左)'}</span><input type="text" value="${esc(b.opp_fencer)}" oninput="tlState.bouts[${i}].opp_fencer=this.value" /></div><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:5px 7px;height:28px" onclick="swapTeamLogFencers(${i})">⇄</button><div><span class="be-lbl">${lang==='en'?'Our Fencer (Right)':'我方劍手 (右)'}</span><input type="text" value="${esc(b.our_fencer)}" oninput="tlState.bouts[${i}].our_fencer=this.value" /></div></div><div style="display:grid;grid-template-columns:1fr auto 1fr 1.1fr;gap:5px;align-items:end;margin-top:6px"><div><span class="be-lbl">${lang==='en'?'Opp Leg':'敵單局'}</span><input type="number" min="0" max="99" value="${b.opp_leg}" oninput="tlState.bouts[${i}].opp_leg=Number(this.value)||0" /></div><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:5px 7px;height:28px" onclick="swapTeamLogScores(${i})">⇄</button><div><span class="be-lbl">${lang==='en'?'Our Leg':'我單局'}</span><input type="number" min="0" max="99" value="${b.our_leg}" oninput="tlState.bouts[${i}].our_leg=Number(this.value)||0" /></div><div><span class="be-lbl">${lang==='en'?'Cumulative':'累計 (敵:我)'}</span><input type="text" placeholder="13:10" value="${esc(b.running_score)}" oninput="tlState.bouts[${i}].running_score=this.value" /></div></div><div style="margin-top:6px"><span class="be-lbl">YouTube URL ${b.youtube_url?`<a href="${esc(b.youtube_url)}" target="_blank" style="color:#dc2626;margin-left:4px">▶ Test ↗</a>`:''}</span><input type="url" value="${esc(b.youtube_url)}" oninput="tlState.bouts[${i}].youtube_url=this.value" /></div></div>`).join('');
  setupClearButtons(list); syncAllClearButtons();
}
function saveTeamLogModal(){
  if(guardParentOnly())return;
  const label=$('tlLabelInput').value.trim()||'團體賽全隊賽序', sync=$('tlSyncMatches').checked, payload={label,bouts:tlState.bouts,link_match_ids:tlState.link_match_ids};
  showLoading('Saving...');
  google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closeEditTeamLogModal(); refreshAll(); if($('beEditorArea')&&!$('beEditorArea').classList.contains('hidden')&&$('beTourSelect').value) loadTournamentForBatchEdit(); alert('✅ Saved!'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).updateTeamLog(currentKidId,tlState.team_match_id,payload,sync);
}

function openReviewModal(matchId){
  if(coachMode||IS_SHARE_MODE||IS_OFFLINE){ alert((IS_OFFLINE?'📴 ':'🔒 ')+(IS_OFFLINE?t('lock_offline'):(IS_SHARE_MODE?t('lock_share'):t('lock_coach')))); return; }
  const m=(db[currentKidId]?.matches||[]).find(x=>x.match_id===matchId); if(!m)return;
  const opp=getDisplayOpp(m); reviewMatchId=matchId;
  const scoreTxt=(m.result==='Team'&&Number(m.my_score)===0&&Number(m.opp_score)===0)?t('team_lbl'):`${m.stage==='Team'?t('team_lbl')+' ':''}${m.my_score}:${m.opp_score}`;
  $('rvContext').textContent=`📅 ${m.date} · ${m.competition}${m.category?' ('+m.category+')':''} · ${m.round_label||m.stage} ｜ ${opp.isRef?opp.name:'vs '+opp.name} (${scoreTxt})`;
  const cn=safeStr(m.coach_note).trim(),cnBox=$('rvCoachReadOnly');
  if(cn){ cnBox.classList.remove('hidden'); cnBox.innerHTML=`<div class="coach-box" style="margin:0 0 8px"><div class="coach-box-title"><span>${t('coach_tip_ref')}</span></div><div class="coach-box-text">${esc(cn)}</div></div>`; }
  else { cnBox.classList.add('hidden'); cnBox.innerHTML=''; }
  $('rvRemark').value=safeStr(m.remark); $('rvPoints').value=(m.remark_points||[]).join('\n'); $('rvTags').value=(m.tags||[]).join(' ');
  $('rvTimestamps').value=(m.timestamps||[]).map(x=>`${x.time} ${x.note}`).join('\n'); $('rvVoiceStatus').classList.add('hidden');
  const yt=$('rvYtLink'); if(m.youtube_url){ yt.href=m.youtube_url; yt.classList.remove('hidden'); } else yt.classList.add('hidden');
  const allTags=[...new Set((db[currentKidId]?.matches||[]).flatMap(x=>x.tags||[]).map(x=>safeStr(x).trim()).filter(Boolean))];
  $('rvQuickTags').innerHTML=allTags.slice(0,12).map(x=>`<span class="tag-pick" data-t="${esc(x)}" onclick="appendReviewTag(this.dataset.t)">＋ ${esc(x)}</span>`).join('');
  $('reviewModal').classList.remove('hidden'); syncAllClearButtons();
}
function closeReviewModal(){ reviewMatchId=''; $('reviewModal').classList.add('hidden'); }
function appendReviewTag(tag){ const inp=$('rvTags'),cur=inp.value.trim().split(/[,，\s]+/).filter(Boolean).map(x=>x.startsWith('#')?x:'#'+x); if(!cur.includes(tag))cur.push(tag); inp.value=cur.join(' '); syncAllClearButtons(); }
function cleanReviewWithAI(){
  if(coachMode||IS_SHARE_MODE||IS_OFFLINE)return; const raw=$('rvRemark').value.trim(); if(!raw)return alert(lang==='en'?'Please enter your review first!':'請先輸入或講出檢討原文！');
  showLoading('AI...');
  google.script.run.withSuccessHandler(res=>{
    hideLoading();
    const pts=(res.points&&res.points.length)?res.points:(res.cleaned?[res.cleaned]:[]); if(pts.length)$('rvPoints').value=pts.join('\n');
    const curTags=$('rvTags').value.trim().split(/[,，\s]+/).filter(Boolean).map(x=>x.startsWith('#')?x:'#'+x);
    (res.tags||[]).forEach(x=>{ const nt=x.startsWith('#')?x:'#'+x; if(nt&&!curTags.includes(nt))curTags.push(nt); }); if(curTags.length)$('rvTags').value=curTags.join(' ');
    const curTs=$('rvTimestamps').value.trim().split('\n').filter(Boolean),seen=new Set(curTs.map(l=>(l.match(/^(\d{1,2}:\d{2}(?::\d{2})?)/)||[])[1]).filter(Boolean));
    (res.timestamps||[]).forEach(x=>{ if(x&&x.time&&!seen.has(x.time)){ curTs.push(`${x.time} ${x.note||'Note'}`); seen.add(x.time); } }); if(curTs.length)$('rvTimestamps').value=curTs.join('\n');
    const st=$('rvVoiceStatus'); st.textContent=t('rv_ai_done'); st.classList.remove('hidden'); syncAllClearButtons();
  }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).cleanVoiceTextWithAI(raw);
}
function saveReviewModal(){
  if(coachMode||IS_SHARE_MODE||IS_OFFLINE||!reviewMatchId)return;
  const remark=$('rvRemark').value.trim(), remark_points=$('rvPoints').value.split('\n').map(l=>l.replace(/^[•\-\*\d\.\s]+/,'').trim()).filter(Boolean);
  const tags=$('rvTags').value.trim().split(/[,，\s]+/).filter(Boolean).map(x=>x.startsWith('#')?x:'#'+x);
  const timestamps=$('rvTimestamps').value.trim().split('\n').map(l=>{ const m=l.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*(.*)$/); if(!m)return null; const p=m[1].split(':').map(Number); return {time:m[1],sec:p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1],note:m[2]||'Clip'}; }).filter(Boolean);
  showLoading('Saving...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closeReviewModal(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).updateMatchDetails(currentKidId,reviewMatchId,{remark,remark_points,tags,timestamps});
}

function openEditOppModal(oppId){
  if(guardParentOnly())return;
  const opp=db.opponents.find(o=>o.opponent_id===oppId); if(!opp)return; editingOppId=oppId;
  $('eoName').value=safeStr(opp.name); $('eoAliases').value=(opp.aliases||[]).join(', '); $('eoClub').value=safeStr(opp.club_school); $('eoHand').value=opp.handedness||'Unknown';
  $('editOppModal').classList.remove('hidden'); syncAllClearButtons();
}
function closeEditOppModal(){ editingOppId=''; $('editOppModal').classList.add('hidden'); }
function openEditOppFromSettings(){ if(guardParentOnly())return; const id=$('settingsEditOppSelect')?.value; if(!id)return alert(lang==='en'?'Select an opponent!':'請先選擇對手！'); openEditOppModal(id); }
function saveEditedOpponent(){
  if(guardParentOnly()||!editingOppId)return; const name=$('eoName').value.trim(); if(!name)return alert(lang==='en'?'Name required!':'請輸入對手姓名！');
  const aliases=$('eoAliases').value.split(/[,，\n]+/).map(s=>s.trim()).filter(Boolean), club_school=$('eoClub').value.trim(), handedness=$('eoHand').value;
  showLoading('Saving...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closeEditOppModal(); if(currentTab==='lookup')$('searchInput').value=name; refreshAll(); alert('✅ Saved!'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).updateOpponentProfile(editingOppId,{name,aliases,club_school,handedness});
}

function getOppStatLabel(opp){
  const h1=(db.hailey?.matches||[]).filter(m=>m.opponent_id===opp.opponent_id).length, h2=(db.hayden?.matches||[]).filter(m=>m.opponent_id===opp.opponent_id).length;
  const p=[]; if(h1>0)p.push(`Hailey ${h1}`); if(h2>0)p.push(`Hayden ${h2}`); if(!p.length)p.push('0'); if(opp.club_school)p.push(opp.club_school);
  return `${opp.name} (${p.join(' · ')})`;
}
function smartCombineNames(a0,b0){ const a=safeStr(a0).trim(),b=safeStr(b0).trim(); if(!a)return b; if(!b)return a; if(norm(a)===norm(b))return a; const za=/[\u4e00-\u9fff]/.test(a),zb=/[\u4e00-\u9fff]/.test(b); return (za&&!zb)?`${b} ${a}`:(!za&&zb)?`${a} ${b}`:a; }
function buildNameQuickBtns(cid,iid,tgt,src){
  const zhT=/[\u4e00-\u9fff]/.test(tgt.name),zhS=/[\u4e00-\u9fff]/.test(src.name), bi=(zhT&&!zhS)?`${src.name} ${tgt.name}`:`${tgt.name} ${src.name}`;
  $(cid).innerHTML=`<button type="button" class="btn btn-outline btn-sm" style="margin:0" data-v="${esc(tgt.name)}" onclick="$('${iid}').value=this.dataset.v;syncAllClearButtons()">${esc(tgt.name)}</button><button type="button" class="btn btn-outline btn-sm" style="margin:0" data-v="${esc(src.name)}" onclick="$('${iid}').value=this.dataset.v;syncAllClearButtons()">${esc(src.name)}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" data-v="${esc(bi)}" onclick="$('${iid}').value=this.dataset.v;syncAllClearButtons()">🔗 ${esc(bi)}</button>`;
}
function openMergeOppModal(id){ if(guardParentOnly())return; const tgt=db.opponents.find(o=>o.opponent_id===id); if(!tgt)return; mergeModalTargetId=id; $('mmTargetBanner').textContent=getOppStatLabel(tgt); $('mmSearch').value=''; renderMergeModalOptions(); $('mergeOppModal').classList.remove('hidden'); syncAllClearButtons(); }
function closeMergeOppModal(){ mergeModalTargetId=''; $('mergeOppModal').classList.add('hidden'); }
function renderMergeModalOptions(){
  const q=safeStr($('mmSearch')?.value).trim().toLowerCase(),sel=$('mmSourceSelect'),prev=sel.value;
  const others=[...db.opponents].filter(o=>o.opponent_id!==mergeModalTargetId).filter(o=>!q||safeStr(o.name).toLowerCase().includes(q)||safeStr(o.club_school).toLowerCase().includes(q)||(o.aliases||[]).some(a=>safeStr(a).toLowerCase().includes(q))).sort((a,b)=>safeStr(a.name).localeCompare(safeStr(b.name)));
  if(!others.length){ sel.innerHTML='<option value="">--</option>'; $('mmCustomName').value=''; $('mmNameQuickBtns').innerHTML=''; syncAllClearButtons(); return; }
  sel.innerHTML=others.map(o=>`<option value="${esc(o.opponent_id)}">${esc(getOppStatLabel(o))}</option>`).join('');
  if(others.some(o=>o.opponent_id===prev))sel.value=prev; updateMergeModalNameSuggestion();
}
function updateMergeModalNameSuggestion(){ const tgt=db.opponents.find(o=>o.opponent_id===mergeModalTargetId),src=db.opponents.find(o=>o.opponent_id===$('mmSourceSelect').value); if(!tgt||!src){ $('mmCustomName').value=tgt?tgt.name:''; $('mmNameQuickBtns').innerHTML=''; syncAllClearButtons(); return; } $('mmCustomName').value=smartCombineNames(tgt.name,src.name); buildNameQuickBtns('mmNameQuickBtns','mmCustomName',tgt,src); syncAllClearButtons(); }
function executeModalMerge(){
  if(guardParentOnly())return; const sId=$('mmSourceSelect').value,tId=mergeModalTargetId,cn=$('mmCustomName').value.trim();
  if(!sId||!tId||sId===tId||!cn)return alert(lang==='en'?'Select opponent & name!':'請選擇對手並輸入名稱！');
  if(!confirm(`${lang==='en'?'Merge into':'確定合併顯示為'} "${cn}"?`))return;
  showLoading('Merging...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closeMergeOppModal(); if(currentTab==='lookup')$('searchInput').value=cn; refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).mergeOpponents(sId,tId,cn);
}

function updateBackBtn(){ $('backBtn')?.classList.toggle('hidden',navHistory.length===0||IS_SHARE_MODE); }
function pushNavState(){
  if(IS_SHARE_MODE)return;
  navHistory.push({tab:currentTab,addSubTab,summaryMode,selectedTag,searchInput:$('searchInput')?.value||'',sumSearch:$('sumSearch')?.value||'',sumMonth:$('sumMonthFilter')?.value||'ALL',sumStage:$('sumStageFilter')?.value||'ALL',sumResult:$('sumResultFilter')?.value||'ALL',scrollY:window.scrollY||0});
  if(navHistory.length>25)navHistory.shift(); updateBackBtn();
}
function goBack(){
  if(!navHistory.length)return; const p=navHistory.pop(); updateBackBtn(); selectedTag=p.selectedTag||'';
  if(p.addSubTab&&p.addSubTab!==addSubTab)switchAddSubTab(p.addSubTab);
  if(p.summaryMode&&p.summaryMode!==summaryMode)switchSummaryMode(p.summaryMode,true);
  $('searchInput').value=p.searchInput||''; $('sumSearch').value=p.sumSearch||''; $('sumMonthFilter').value=p.sumMonth||'ALL';
  $('sumStageFilter').value=p.sumStage||'ALL'; $('sumResultFilter').value=p.sumResult||'ALL';
  if($('tagFilterSelect'))$('tagFilterSelect').value=selectedTag;
  switchTab(p.tab,null,true); syncAllClearButtons(); setTimeout(()=>window.scrollTo({top:p.scrollY||0,behavior:'auto'}),50);
}
function jumpToMatchDetail(matchId){
  pushNavState(); switchSummaryMode('bouts',true);
  $('sumSearch').value=''; $('sumMonthFilter').value='ALL'; $('sumStageFilter').value='ALL'; $('sumResultFilter').value='ALL';
  expandedBoutIds.add(matchId); switchTab('summary',null,true); syncAllClearButtons();
  setTimeout(()=>{ const r=$('sumRow_'+matchId); if(r){ r.scrollIntoView({behavior:'smooth',block:'center'}); r.style.backgroundColor='#fef3c7'; setTimeout(()=>r.style.backgroundColor='',1600); } },80);
}
function switchAddSubTab(sub){
  addSubTab=sub;
  $('addSubAiBtn')?.classList.toggle('active',sub==='ai'); $('addSubManualBtn')?.classList.toggle('active',sub==='manual'); $('addSubToolsBtn')?.classList.toggle('active',sub==='tools');
  $('add-sub-ai')?.classList.toggle('hidden',sub!=='ai'); $('add-sub-manual')?.classList.toggle('hidden',sub!=='manual'); $('add-sub-tools')?.classList.toggle('hidden',sub!=='tools');
  syncAllClearButtons();
}

function populateBatchEditTours(){
  const sel=$('beTourSelect'); if(!sel)return;
  const groups=getTournamentGroups(db[currentKidId]?.matches||[]),prev=sel.value;
  sel.innerHTML=`<option value="">-- ${lang==='en'?'Select Tournament':'請選擇賽事'} --</option>`+groups.map(g=>`<option value="${esc(safeStr(g.minDate).slice(0,7)+'||'+g.competition)}">${esc(g.minDate||'-')} · ${esc(g.competition)} (${g.matches.length})</option>`).join('');
  if(prev&&[...sel.options].some(o=>o.value===prev))sel.value=prev; else { beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false}; $('beEditorArea').classList.add('hidden'); }
}
function jumpToBatchEditTournament(ym,comp){
  if(guardParentOnly())return; pushNavState(); switchTab('add',null,true); switchAddSubTab('manual');
  const sel=$('beTourSelect'),tv=`${ym}||${comp}`;
  if([...sel.options].some(o=>o.value===tv)){ sel.value=tv; loadTournamentForBatchEdit(); setTimeout(()=>$('batchEditCard').scrollIntoView({behavior:'smooth',block:'start'}),100); }
}
function renderBatchTeamLogsArea(){
  const area=$('beTeamLogsArea'); if(!area)return;
  const logsMap=db[currentKidId]?.team_logs||{}, tids=[...new Set(beState.bouts.map(b=>b.team_match_id).filter(Boolean))].filter(tid=>!!logsMap[tid]);
  const hasUnlinkedTeam=beState.bouts.some(b=>b.stage==='Team'&&!b.team_match_id&&b.match_id);
  if(!tids.length&&!hasUnlinkedTeam){ area.classList.add('hidden'); area.innerHTML=''; return; }
  const itemsHtml=tids.map(tid=>{ const tl=logsMap[tid]; return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid rgba(15,23,42,.06)"><div style="font-size:12px;font-weight:700">🛡️ ${esc(tl.label||'團體賽全隊賽序')} <span style="color:var(--muted)">(${(tl.bouts||[]).length}${lang==='en'?' legs':'局'})</span></div><button type="button" class="btn btn-primary btn-sm" style="margin:0" onclick="openEditTeamLogModal('${esc(tid)}')">${t('btn_edit_tl')}</button></div>`; }).join('');
  const createHtml=hasUnlinkedTeam?`<div style="padding-top:6px"><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="openCreateTeamLogFromBe()">${t('btn_create_tl')}</button></div>`:'';
  area.classList.remove('hidden'); area.innerHTML=`<div class="bulk-box" style="margin:0;background:#fff"><div style="font-size:12px;font-weight:800;color:var(--primary);margin-bottom:4px">🛡️ ${lang==='en'?'Team Relay Logs':'團體賽全隊賽序'}</div>${itemsHtml}${createHtml}</div>`;
}
function loadTournamentForBatchEdit(){
  if(guardParentOnly())return;
  const val=$('beTourSelect').value,area=$('beEditorArea'); if(!val){ beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false}; area.classList.add('hidden'); return; }
  const sep=val.indexOf('||'),ym=val.slice(0,sep),comp=val.slice(sep+2);
  const tourBouts=sortBoutsInTour((db[currentKidId]?.matches||[]).filter(m=>safeStr(m.date).slice(0,7)===ym&&safeStr(m.competition||'常規賽事').trim()===comp));
  if(!tourBouts.length){ area.classList.add('hidden'); return; }
  beState.origYm=ym; beState.origComp=comp; beState.origMatchIds=tourBouts.map(m=>m.match_id);
  beState.manualOrder=tourBouts.some(m=>m.sort_order!==undefined&&m.sort_order!==null&&m.sort_order!=='');
  $('beDeleteTourBtn')?.classList.remove('hidden');
  beState.bouts=tourBouts.map(m=>{ const opp=getDisplayOpp(m); return {match_id:m.match_id,is_reference:!!m.is_reference,team_match_id:safeStr(m.team_match_id),sort_order:m.sort_order??null,date:safeStr(m.date),competition:m.competition||comp,category:safeStr(m.category),stage:m.stage||'Poule',round_label:safeStr(m.round_label),opponent_name:safeStr(opp.name),opponent_club:(m.stage==='Team'&&m.opponent_team)?m.opponent_team:safeStr(opp.club_school),opponent_hand:opp.handedness||'Unknown',my_score:Number(m.my_score)||0,opp_score:Number(m.opp_score)||0,result:m.result||'W',youtube_url:safeStr(m.youtube_url),playlist_url:safeStr(m.playlist_url),result_url:safeStr(m.result_url),remark:safeStr(m.remark),coach_note:safeStr(m.coach_note)}; });
  $('beCompName').value=comp; $('beResUrl').value=beState.bouts.find(b=>b.result_url)?.result_url||''; $('bePlaylistUrl').value=beState.bouts.find(b=>b.playlist_url)?.playlist_url||'';
  $('beBulkDate').value=beState.bouts[0]?.date||''; $('beBulkCat').value=beState.bouts[0]?.category||'';
  area.classList.remove('hidden'); renderBatchTeamLogsArea(); renderBatchEditBouts();
}
function applyBulkDate(){ const d=$('beBulkDate').value; if(!d)return; beState.bouts.forEach(b=>b.date=d); renderBatchEditBouts(); }
function applyBulkCat(){ const c=$('beBulkCat').value.trim(); beState.bouts.forEach(b=>b.category=c); renderBatchEditBouts(); }
function autoSyncBeResult(i){ const b=beState.bouts[i]; if(!b)return; b.result=b.stage==='Team'?'Team':(Number(b.my_score)>=Number(b.opp_score)?'W':'L'); const s=$('beRes_'+i); if(s)s.value=b.result; }
function moveBeBout(idx,dir){ const target=idx+dir; if(target<0||target>=beState.bouts.length)return; const tmp=beState.bouts[idx]; beState.bouts[idx]=beState.bouts[target]; beState.bouts[target]=tmp; beState.manualOrder=true; renderBatchEditBouts(); }
function autoSortBeBouts(){ beState.manualOrder=false; beState.bouts.forEach(b=>{ b.sort_order=null; }); beState.bouts=sortBoutsInTour(beState.bouts); renderBatchEditBouts(); }
function addBeBout(){ const last=beState.bouts[beState.bouts.length-1]; beState.bouts.push({match_id:'',is_reference:false,team_match_id:'',sort_order:null,date:$('beBulkDate').value||(last?last.date:new Date().toISOString().slice(0,10)),competition:$('beCompName').value.trim(),category:$('beBulkCat').value.trim()||(last?last.category:''),stage:last?last.stage:'Poule',round_label:'',opponent_name:'',opponent_club:'',opponent_hand:'Unknown',my_score:0,opp_score:0,result:(last&&last.stage==='Team')?'Team':'W',youtube_url:'',playlist_url:$('bePlaylistUrl').value.trim(),result_url:$('beResUrl').value.trim(),remark:'',coach_note:''}); renderBatchEditBouts(); }
function removeBeBout(i){ beState.bouts.splice(i,1); renderBatchEditBouts(); }
function renderBatchEditBouts(){
  if(!beState.bouts.length){ $('beBoutsList').innerHTML='<div class="small-note" style="text-align:center;padding:12px">No bouts.</div>'; syncAllClearButtons(); return; }
  const autoBtnLbl=lang==='en'?'🔢 Auto-Sort by Round':'🔢 按賽制/輪次自動排序';
  const orderNote=beState.manualOrder?(lang==='en'?'📌 Custom order active':'📌 目前為手動自訂次序'):(lang==='en'?'✨ Auto order by round':'✨ 目前為輪次自動排序');
  const bar=`<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap"><span class="small-note" style="margin:0;font-weight:700;color:var(--primary)">${orderNote}</span><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="autoSortBeBouts()">${autoBtnLbl}</button></div>`;
  $('beBoutsList').innerHTML=bar+beState.bouts.map((b,i)=>`<div class="be-box"><div class="be-box-head"><b style="font-size:12px;color:var(--primary)">#${i+1} ${b.match_id?(b.is_reference?t('ref_opp'):''):'🆕'}</b><div style="display:flex;gap:4px;align-items:center"><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:2px 7px" ${i===0?'disabled':''} onclick="moveBeBout(${i},-1)">⬆️</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:2px 7px" ${i===beState.bouts.length-1?'disabled':''} onclick="moveBeBout(${i},1)">⬇️</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;color:var(--loss);border-color:#fca5a5" onclick="removeBeBout(${i})">🗑️</button></div></div><div class="be-grid"><div><span class="be-lbl">${t('em_date')}</span><input type="date" value="${esc(b.date)}" oninput="beState.bouts[${i}].date=this.value" /></div><div><span class="be-lbl">${t('em_cat')}</span><input type="text" value="${esc(b.category)}" oninput="beState.bouts[${i}].category=this.value" /></div><div><span class="be-lbl">${t('em_stage')}</span><select onchange="beState.bouts[${i}].stage=this.value;autoSyncBeResult(${i})"><option value="Poule" ${b.stage==='Poule'?'selected':''}>Poule</option><option value="DE" ${b.stage==='DE'?'selected':''}>DE</option><option value="Team" ${b.stage==='Team'?'selected':''}>Team</option></select></div><div><span class="be-lbl">${t('em_round')}</span><input type="text" value="${esc(b.round_label)}" oninput="beState.bouts[${i}].round_label=this.value" /></div></div><div class="be-grid" style="margin-top:6px"><div style="grid-column:span 2"><span class="be-lbl">${t('em_opp')}</span><input type="text" ${b.is_reference?'readonly style="background:#f8fafc"':''} value="${esc(b.opponent_name)}" oninput="beState.bouts[${i}].opponent_name=this.value" /></div><div><span class="be-lbl">${t('em_club')}</span><input type="text" value="${esc(b.opponent_club)}" oninput="beState.bouts[${i}].opponent_club=this.value" /></div><div><span class="be-lbl">${t('em_hand')}</span><select onchange="beState.bouts[${i}].opponent_hand=this.value"><option value="Unknown" ${b.opponent_hand==='Unknown'?'selected':''}>${t('hand_unknown_opt')}</option><option value="Right" ${b.opponent_hand==='Right'?'selected':''}>${t('hand_right_opt')}</option><option value="Left" ${b.opponent_hand==='Left'?'selected':''}>${t('hand_left_opt')}</option></select></div></div><div class="be-grid" style="margin-top:6px"><div><span class="be-lbl">${t('em_ms')}</span><input type="number" min="0" max="99" value="${b.my_score}" oninput="beState.bouts[${i}].my_score=this.value;autoSyncBeResult(${i})" /></div><div><span class="be-lbl">${t('em_os')}</span><input type="number" min="0" max="99" value="${b.opp_score}" oninput="beState.bouts[${i}].opp_score=this.value;autoSyncBeResult(${i})" /></div><div><span class="be-lbl">${t('em_res')}</span><select id="beRes_${i}" onchange="beState.bouts[${i}].result=this.value"><option value="W" ${b.result==='W'?'selected':''}>W</option><option value="L" ${b.result==='L'?'selected':''}>L</option><option value="Team" ${b.result==='Team'?'selected':''}>Team</option></select></div><div><span class="be-lbl">YouTube URL</span><input type="url" value="${esc(b.youtube_url)}" oninput="beState.bouts[${i}].youtube_url=this.value" /></div></div><div class="be-grid-2"><div><span class="be-lbl">${t('em_rem')}</span><input type="text" value="${esc(b.remark)}" oninput="beState.bouts[${i}].remark=this.value" /></div><div><span class="be-lbl">${t('em_cn')}</span><input type="text" value="${esc(b.coach_note)}" oninput="beState.bouts[${i}].coach_note=this.value" /></div></div></div>`).join('');
  setupClearButtons($('beBoutsList')); syncAllClearButtons();
}
function saveBatchTournamentEdits(){
  if(guardParentOnly())return;
  const compName=$('beCompName').value.trim(),resUrl=$('beResUrl').value.trim(),plUrl=$('bePlaylistUrl').value.trim();
  if(beState.bouts.length>0&&!compName)return alert(lang==='en'?'Event name required!':'請填寫賽事名稱！');
  if(beState.bouts.some(b=>!b.is_reference&&!safeStr(b.opponent_name).trim()))return alert(lang==='en'?'Opponent name required!':'每一場都必須有對手姓名！');
  if(!beState.bouts.length&&!confirm(lang==='en'?'Delete entire tournament?':'確定刪除整場賽事？'))return;
  const payload=beState.bouts.map((b,i)=>({...b,competition:compName,result_url:resUrl,playlist_url:plUrl,sort_order:beState.manualOrder?(i+1):null}));
  showLoading('Saving...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); $('beTourSelect').value=''; $('beEditorArea').classList.add('hidden'); beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false}; refreshAll(); alert('✅ Saved!'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).saveTournamentBatchEdits(currentKidId,beState.origMatchIds,payload);
}
function deleteTournamentFromBatchEdit(){
  if(guardParentOnly()||!beState.origMatchIds||!beState.origMatchIds.length)return;
  const comp=beState.origComp||$('beCompName').value.trim(),ym=beState.origYm,cnt=beState.origMatchIds.length;
  if(!confirm(lang==='en'?`Delete "${comp}" (${cnt} bouts)?`:`確定要刪除整場「${comp}」（共 ${cnt} 場比賽）嗎？`))return;
  if(!confirm(lang==='en'?`⚠️ Second Confirmation: Permanently delete "${comp}"?`:`⚠️ 再次確認：刪除後無法復原，真的要永久刪除「${comp}」嗎？`))return;
  showLoading('Deleting...'); google.script.run.withSuccessHandler(res=>{ db=res; expandedTourKeys.clear(); expandedTeamLogKeys.clear(); $('beTourSelect').value=''; $('beEditorArea').classList.add('hidden'); beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false}; hideLoading(); refreshAll(); alert('✅ Deleted!'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).deleteTournament(currentKidId,ym,comp);
}

function openEditMatchModal(matchId){
  if(guardParentOnly())return;
  const m=(db[currentKidId]?.matches||[]).find(x=>x.match_id===matchId); if(!m)return;
  const opp=getDisplayOpp(m); editingMatchId=matchId;
  $('emKid').value=currentKidId; $('emDate').value=safeStr(m.date); $('emComp').value=safeStr(m.competition); $('emCat').value=safeStr(m.category);
  $('emStage').value=m.stage||'Poule'; $('emRound').value=safeStr(m.round_label); $('emOppName').value=safeStr(opp.name); $('emOppHand').value=opp.handedness||'Unknown';
  $('emOppName').readOnly=!!opp.isRef; $('emOppClub').value=(m.stage==='Team'&&m.opponent_team)?m.opponent_team:safeStr(opp.club_school);
  $('emMyScore').value=m.my_score??0; $('emOppScore').value=m.opp_score??0; $('emResult').value=m.result||'W';
  $('emYtUrl').value=safeStr(m.youtube_url); $('emResUrl').value=safeStr(m.result_url); $('emRemark').value=safeStr(m.remark);
  $('emRemarkPoints').value=(m.remark_points||[]).join('\n'); $('emCoachNote').value=safeStr(m.coach_note);
  $('emTimestamps').value=(m.timestamps||[]).map(x=>`${x.time} ${x.note}`).join('\n'); $('emTags').value=(m.tags||[]).join(', ');
  $('editMatchModal').classList.remove('hidden'); syncAllClearButtons();
}
function closeEditMatchModal(){ editingMatchId=''; $('editMatchModal').classList.add('hidden'); }
function autoSyncEditResult(){ if($('emStage').value==='Team'){ $('emResult').value='Team'; return; } const ms=parseInt($('emMyScore').value,10),os=parseInt($('emOppScore').value,10); if(!isNaN(ms)&&!isNaN(os)) $('emResult').value=ms>=os?'W':'L'; }
function saveEditedMatch(){
  if(guardParentOnly()||!editingMatchId)return; const oppName=$('emOppName').value.trim(); if(!oppName)return alert('Opponent name required');
  const stage=$('emStage').value,clubVal=$('emOppClub').value.trim();
  const timestamps=$('emTimestamps').value.trim().split('\n').map(l=>{ const m=l.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*(.*)$/); if(!m)return null; const p=m[1].split(':').map(Number); return {time:m[1],sec:p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1],note:m[2]||'Clip'}; }).filter(Boolean);
  const tags=$('emTags').value.trim().split(/[,，\s]+/).filter(Boolean).map(x=>x.startsWith('#')?x:'#'+x);
  const remark_points=$('emRemarkPoints').value.split('\n').map(l=>l.replace(/^[•\-\*\d\.\s]+/,'').trim()).filter(Boolean);
  const updates={new_kid_id:$('emKid').value,date:$('emDate').value,competition:$('emComp').value.trim(),category:$('emCat').value.trim(),stage,round_label:$('emRound').value.trim(),opponent_name:oppName,opponent_hand:$('emOppHand').value,opponent_club:clubVal,opponent_team:stage==='Team'?clubVal:'',my_score:Number($('emMyScore').value)||0,opp_score:Number($('emOppScore').value)||0,result:$('emResult').value,youtube_url:$('emYtUrl').value.trim(),result_url:$('emResUrl').value.trim(),remark:$('emRemark').value.trim(),remark_points,coach_note:$('emCoachNote').value.trim(),timestamps,tags};
  showLoading('Saving...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closeEditMatchModal(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).updateMatchDetails(currentKidId,editingMatchId,updates);
}
function deleteFromEditModal(){ if(guardParentOnly()||!editingMatchId||!confirm(lang==='en'?'Delete this bout?':'確定刪除此場比賽？'))return; const id=editingMatchId; showLoading('Deleting...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closeEditMatchModal(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).deleteMatch(currentKidId,id); }

function toggleTeamLog(k){ if(expandedTeamLogKeys.has(k))expandedTeamLogKeys.delete(k); else expandedTeamLogKeys.add(k); if(IS_SHARE_MODE){ renderShareView(); return; } renderSummary(); renderLookup(); }
function renderTeamLogWidget(tid,prefix){
  const tl=db[currentKidId]?.team_logs?.[tid]; if(!tl||!tl.bouts||!tl.bouts.length)return '';
  const key=`${prefix}_${tid}`,isOpen=expandedTeamLogKeys.has(key); let tableHtml='';
  if(isOpen){
    const rows=[...tl.bouts].sort((a,b)=>(Number(a.bout)||0)-(Number(b.bout)||0)).map(b=>{
      const cls=(Number(b.our_leg)>Number(b.opp_leg))?'W':((Number(b.our_leg)<Number(b.opp_leg))?'L':'Team');
      return `<tr class="${b.is_kid?'team-log-row-kid':''}"><td style="width:36px">B${esc(b.bout)}</td><td>${esc(b.opp_fencer)} <span style="color:var(--muted);font-weight:400">vs</span> ${esc(b.our_fencer)} ${b.youtube_url?ytIconBtn(b.youtube_url,'sm','Video'):''}</td><td style="width:52px;text-align:center"><span class="mini-score ${cls}" style="min-width:34px;padding:2px 5px;font-size:11px">${esc(b.opp_leg)}:${esc(b.our_leg)}</span></td><td style="width:54px;text-align:right;color:var(--muted);font-size:11px">${esc(b.running_score||'-')}</td></tr>`;
    }).join('');
    const h1=lang==='en'?'Leg':'局',h2=lang==='en'?'Opp (L) vs Ours (R)':'敵方 (左) vs 我方 (右)',h3=lang==='en'?'Leg':'單局',h4=lang==='en'?'Cum':'累計';
    tableHtml=`<div class="team-log-box"><table class="team-log-table"><thead><tr><th>${h1}</th><th>${h2}</th><th style="text-align:center">${h3}</th><th style="text-align:right">${h4}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const lbl=lang==='en'?`${isOpen?'▴ Hide':'▾ Team Relay'}: ${esc(tl.label)} (${tl.bouts.length})`:`${isOpen?'▴ 收合':'▾ 展開'} 團體全隊賽序：${esc(tl.label)} (共${tl.bouts.length}棒)`;
  const editBtn=(!isRestrictedView()&&isOpen)?`<button type="button" class="btn btn-outline btn-sm" style="margin:0 0 0 6px" onclick="event.stopPropagation();openEditTeamLogModal('${esc(tid)}')">${t('btn_edit_tl')}</button>`:'';
  return `<div style="margin-top:6px"><div style="display:flex;align-items:center;flex-wrap:wrap;gap:4px"><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="event.stopPropagation();toggleTeamLog('${esc(key)}')">${lbl}</button>${editBtn}</div>${tableHtml}</div>`;
}

function getTourExistingPlaylistUrl(ym,comp){ const list=(db[currentKidId]?.matches||[]).filter(m=>safeStr(m.date).slice(0,7)===ym&&safeStr(m.competition||'常規賽事').trim()===comp); const byPl=list.find(m=>safeStr(m.playlist_url).includes('list=')); if(byPl)return byPl.playlist_url; const byYt=list.find(m=>safeStr(m.youtube_url).includes('list=')); return byYt?byYt.youtube_url:''; }
function populateAddPlaylistTours(){ const sel=$('addPlTourSelect'); if(!sel)return; const groups=getTournamentGroups(db[currentKidId]?.matches||[]); if(!groups.length){ sel.innerHTML='<option value="">--</option>'; $('addPlUrlInput').value=''; return; } const prev=sel.value; sel.innerHTML=groups.map(g=>`<option value="${esc(safeStr(g.minDate).slice(0,7)+'||'+g.competition)}">${esc(g.minDate||'-')} · ${esc(g.competition)} (${g.matches.length})</option>`).join(''); if([...sel.options].some(o=>o.value===prev))sel.value=prev; onAddPlTourChange(); }
function onAddPlTourChange(){ const val=$('addPlTourSelect')?.value||'',inp=$('addPlUrlInput'); if(!val||!inp)return; const sep=val.indexOf('||'); inp.value=getTourExistingPlaylistUrl(val.slice(0,sep),val.slice(sep+2)); syncAllClearButtons(); }
function runPlaylistFromAddTab(){ if(guardParentOnly())return; const val=$('addPlTourSelect').value,url=$('addPlUrlInput').value.trim(); if(!val||!url||!url.includes('list='))return alert('Playlist URL with list=... required!'); const sep=val.indexOf('||'); openPlaylistModal(val.slice(0,sep),val.slice(sep+2)); $('plUrlInput').value=url; syncAllClearButtons(); runPlaylistMatch(); }
function openPlaylistModal(ym,comp){ if(guardParentOnly())return; const exUrl=getTourExistingPlaylistUrl(ym,comp); plState={ym,comp,url:exUrl,videos:[],bouts:[],map:{}}; $('plTourTitle').textContent=`🏆 ${comp} (${ym})`; $('plPairingsArea').classList.add('hidden'); $('plSyncComments').checked=false; $('plUrlInput').value=exUrl; $('plModal').classList.remove('hidden'); syncAllClearButtons(); }
function closePlaylistModal(){ $('plModal').classList.add('hidden'); }
function runPlaylistMatch(){ const url=$('plUrlInput').value.trim(); if(!url||!url.includes('list='))return alert('Playlist URL with list=... required!'); plState.url=url; showLoading('AI Matching...'); google.script.run.withSuccessHandler(res=>{ hideLoading(); plState.videos=res.videos||[]; plState.bouts=res.bouts||[]; plState.map={}; (res.pairings||[]).forEach(p=>{ if(p.match_id&&p.videoId)plState.map[p.match_id]=p.videoId; }); renderPlaylistPairings(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).matchPlaylistToTournament(currentKidId,plState.ym,plState.comp,url); }
function renderPlaylistPairings(){ $('plPairingsArea').classList.remove('hidden'); const cnt=Object.values(plState.map).filter(Boolean).length; $('plStatsMsg').textContent=`✅ ${plState.videos.length} videos, AI matched ${cnt}/${plState.bouts.length}:`; const opts=sel=>'<option value="">--</option>'+plState.videos.map(v=>`<option value="${esc(v.videoId)}" ${v.videoId===sel?'selected':''}>#${v.index} ${esc(v.title)}</option>`).join(''); $('plPairingsList').innerHTML=plState.bouts.map(b=>`<div class="pl-row"><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:4px"><span>${esc(b.round_label||b.stage)} vs ${esc(b.opponent_name)}</span><span style="color:${b.result==='W'?'var(--win)':'var(--loss)'}">${esc(b.result)} ${esc(b.score)}</span></div><select style="padding:6px 8px;font-size:12px" onchange="plState.map['${b.match_id}']=this.value">${opts(plState.map[b.match_id]||'')}</select></div>`).join(''); }
function savePlaylistPairings(){ if(guardParentOnly())return; const pairings=plState.bouts.map(b=>({match_id:b.match_id,youtube_url:plState.map[b.match_id]?'https://youtu.be/'+plState.map[b.match_id]:''})).filter(p=>p.youtube_url), playlistUrl=$('plUrlInput').value.trim()||plState.url; if(!pairings.length&&!playlistUrl)return alert('No pairings selected!'); showLoading('Saving...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); closePlaylistModal(); refreshAll(); alert(`✅ Saved ${pairings.length} videos!`); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).applyPlaylistMatches(currentKidId,pairings,$('plSyncComments').checked,playlistUrl,plState.ym,plState.comp); }

document.addEventListener('paste',e=>{ if(IS_SHARE_MODE||IS_OFFLINE||$('tab-add').classList.contains('hidden')||addSubTab!=='ai')return; if(guardParentOnly()){ e.preventDefault(); return; } const items=e.clipboardData&&e.clipboardData.items; if(!items)return; const imgs=[]; for(let i=0;i<items.length;i++) if(items[i].type&&items[i].type.startsWith('image/')){ const f=items[i].getAsFile(); if(f)imgs.push(f); } if(imgs.length){ e.preventDefault(); handleImageFiles(imgs); } });
function handleImageFiles(list){ for(const f of Array.from(list||[])){ if(pendingImages.length>=5){ alert('Max 5 images!'); break; } const r=new FileReader(); r.onload=ev=>{ const im=new Image(); im.onload=()=>{ const max=1600; let w=im.width,h=im.height; if(w>max||h>max){ if(w>h){h=Math.round(h*max/w);w=max;}else{w=Math.round(w*max/h);h=max;} } const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.drawImage(im,0,0,w,h); const d=c.toDataURL('image/jpeg',.85); if(pendingImages.length<5){ pendingImages.push({mimeType:'image/jpeg',base64:d.split(',')[1],previewUrl:d}); renderPendingImages(); } }; im.src=ev.target.result; }; r.readAsDataURL(f); } if($('imgUploadInput'))$('imgUploadInput').value=''; }
function renderPendingImages(){ $('imgThumbs').innerHTML=pendingImages.map((im,i)=>`<div class="thumb-wrap"><img src="${im.previewUrl}" /><button type="button" class="thumb-del" onclick="pendingImages.splice(${i},1);renderPendingImages()">×</button></div>`).join(''); }

function init(){
  attachReadOnlyGuards();
  setupClearButtons();

  if(!IS_OFFLINE){
    const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.async=true;
    s.onload=()=>{ if(currentTab==='settings')renderSettingsQr(); };
    document.head.appendChild(s);
  }

  if(IS_OFFLINE){
    applyTheme(currentKidId);
    if($('oppSortSelect'))$('oppSortSelect').value=oppSort;
    $('sumBoutBtn').classList.toggle('active',summaryMode==='bouts');
    $('sumTourBtn').classList.toggle('active',summaryMode==='tournament');
    $('expandAllBtn').classList.toggle('hidden',summaryMode!=='tournament');
    const b=$('coachToggle');
    if(b){ b.classList.add('offline-active'); b.onclick=null; b.style.cursor='default'; }
    applyStaticI18n();
    applyModeUi();
    loadOfflineDbFromStorage();
    refreshAll();
    if(location.protocol.startsWith('http')){
      const mf=document.createElement('link');
      mf.rel='manifest'; mf.href='./manifest.json';
      document.head.appendChild(mf);
      if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
    }
    return;
  }

  if(IS_SHARE_MODE){
    $('folderTabsRow')?.classList.add('hidden'); $('bottomNav')?.classList.add('hidden'); $('backBtn')?.classList.add('hidden');
    $('tab-summary')?.classList.add('hidden'); $('tab-lookup')?.classList.add('hidden'); $('tab-add')?.classList.add('hidden'); $('tab-settings')?.classList.add('hidden');
    $('tab-share')?.classList.remove('hidden'); $('appShell')?.classList.add('share-shell'); $('folderBody')?.classList.add('share-body');
    const b=$('coachToggle'); if(b){ b.classList.add('share-active'); b.onclick=null; }
    applyStaticI18n(); showLoading('Loading...');
    google.script.run.withSuccessHandler(data=>{
      db=data; hideLoading();
      if(db.shareMeta&&db.shareMeta.kid_id){
        currentKidId=db.shareMeta.kid_id; applyTheme(currentKidId);
        try{ const savedShareLang=localStorage.getItem('fencing_lang_share_'+INITIAL_SHARE_ID); if(!savedShareLang&&db.shareMeta.default_lang) lang=db.shareMeta.default_lang; }catch(e){}
        if(db.shareMeta.scope==='bout') (db[currentKidId]?.matches||[]).forEach(m=>{ if(m.team_match_id)expandedTeamLogKeys.add('share_'+m.match_id+'_'+m.team_match_id); });
      }
      applyStaticI18n(); renderShareView();
    }).withFailureHandler(err=>{ hideLoading(); db={isShare:true,shareError:err.message}; renderShareView(); }).getInitialData(INITIAL_SHARE_ID);
    return;
  }

  applyTheme(currentKidId);
  if($('oppSortSelect'))$('oppSortSelect').value=oppSort;
  $('sumBoutBtn').classList.toggle('active',summaryMode==='bouts');
  $('sumTourBtn').classList.toggle('active',summaryMode==='tournament');
  $('expandAllBtn').classList.toggle('hidden',summaryMode!=='tournament');

  if(IS_LOCKED_COACH){ coachMode=true; fencerMode=false; const b=$('coachToggle'); b.classList.add('active'); b.onclick=null; b.style.cursor='default'; }
  else if(IS_LOCKED_FENCER){ fencerMode=true; coachMode=false; const b=$('coachToggle'); b.classList.add('fencer-active'); b.onclick=null; b.style.cursor='default'; }
  else if(coachMode){ $('coachToggle').classList.add('active'); }

  applyStaticI18n(); applyModeUi(); showLoading('Loading...');
  google.script.run.withSuccessHandler(data=>{
    db=data; hideLoading();
    if(IS_LOCKED_COACH){
      const latestKid=(getKidLatestUpdateMs('hayden')>getKidLatestUpdateMs('hailey'))?'hayden':'hailey';
      currentKidId=latestKid; applyTheme(currentKidId);
      $('btnHailey')?.classList.toggle('active',currentKidId==='hailey'); $('btnHayden')?.classList.toggle('active',currentKidId==='hayden');
      const latestTourKey=getLatestTourKey(db[currentKidId]?.matches||[]); if(latestTourKey)expandedTourKeys.add(latestTourKey);
    }
    applyModeUi(); refreshAll();
  }).withFailureHandler(err=>{ hideLoading(); alert('Load failed: '+err.message); }).getInitialData();
}
function switchKid(id){
  if(IS_SHARE_MODE)return;
  currentKidId=id; applyTheme(id); $('btnHailey').classList.toggle('active',id==='hailey'); $('btnHayden').classList.toggle('active',id==='hayden');
  navHistory=[]; updateBackBtn(); selectedTag=''; expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState={};
  if($('statsHint'))$('statsHint').classList.add('hidden');
  beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false}; if($('beTourSelect'))$('beTourSelect').value='';
  refreshAll();
}
function jumpToOpponent(n){ if(IS_SHARE_MODE)return; pushNavState(); selectedTag=''; if($('tagFilterSelect'))$('tagFilterSelect').value=''; $('searchInput').value=n; switchTab('lookup',null,true); }
function toggleCoachMode(){ if(IS_LOCKED_COACH||IS_LOCKED_FENCER||IS_SHARE_MODE||IS_OFFLINE)return; coachMode=!coachMode; $('coachToggle').classList.toggle('active',coachMode); applyStaticI18n(); applyModeUi(); renderSummary(); renderLookup(); renderSettings(); }
function switchTab(tab,btn,skip){
  if(IS_SHARE_MODE)return;
  if(fencerMode&&(tab==='add'||tab==='settings'))tab='summary';
  if(IS_OFFLINE&&tab==='add')tab='summary';
  if(!skip&&tab!==currentTab)pushNavState();
  currentTab=tab; ['summary','lookup','add','settings'].forEach(t0=>$('tab-'+t0).classList.toggle('hidden',t0!==tab));
  $('appShell').classList.toggle('wide',tab==='summary'||tab==='add');
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  (btn||document.querySelector(`.nav-btn[data-tab="${tab}"]`))?.classList.add('active');
  if(tab==='summary')renderSummary(); if(tab==='lookup')renderLookup(); if(tab==='settings')renderSettings();
  syncAllClearButtons();
}
function refreshAll(){
  if(IS_SHARE_MODE){ renderShareView(); return; }
  if(IS_OFFLINE) renderOfflinePanel();
  renderLatestUpdateBar();
  if(!IS_OFFLINE){ populateBatchEditTours(); populateAddPlaylistTours(); }
  populateSummaryMonths(); renderSummary(); renderLookupDropdowns(); renderLookup(); renderSettings(); syncAllClearButtons();
}

function populateSummaryMonths(){
  const months=[...new Set((db[currentKidId]?.matches||[]).map(m=>safeStr(m.date).slice(0,7)).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
  const sel=$('sumMonthFilter'),prev=sel.value;
  sel.innerHTML=`<option value="ALL">${esc(t('opt_all_month'))}</option>`+months.map(ym=>`<option value="${esc(ym)}">${esc(ym)}</option>`).join('');
  if(months.includes(prev))sel.value=prev;
}
function switchSummaryMode(mode,skip){ if(!skip&&mode!==summaryMode)pushNavState(); summaryMode=mode; $('sumBoutBtn').classList.toggle('active',mode==='bouts'); $('sumTourBtn').classList.toggle('active',mode==='tournament'); $('expandAllBtn').classList.toggle('hidden',mode!=='tournament'); renderSummary(); }
function toggleTourRow(i){ const g=currentSummaryGroups[i]; if(!g)return; if(expandedTourKeys.has(g.key))expandedTourKeys.delete(g.key); else expandedTourKeys.add(g.key); renderSummary(); }
function toggleAllTours(){ if(expandedTourKeys.size>=currentSummaryGroups.length&&currentSummaryGroups.length>0){ expandedTourKeys.clear(); $('expandAllBtn').textContent=t('exp_all'); } else { currentSummaryGroups.forEach(g=>expandedTourKeys.add(g.key)); $('expandAllBtn').textContent=t('col_all'); } renderSummary(); }
function toggleBoutRow(id){ if(expandedBoutIds.has(id))expandedBoutIds.delete(id); else expandedBoutIds.add(id); renderSummary(); }
function toggleRemarkText(id){ if(expandedRemarkIds.has(id))expandedRemarkIds.delete(id); else expandedRemarkIds.add(id); renderSummary(); }

function renderSummary(){
  if(IS_SHARE_MODE)return;
  const wrap=$('summaryTableWrap');
  try{
    const allMatches=db[currentKidId]?.matches||[], latestTourKey=getLatestTourKey(allMatches);
    if($('expandAllBtn')) $('expandAllBtn').textContent=(expandedTourKeys.size>=currentSummaryGroups.length&&currentSummaryGroups.length>0)?t('col_all'):t('exp_all');
    const q=safeStr($('sumSearch')?.value).trim().toLowerCase(),mF=$('sumMonthFilter')?.value||'ALL',sF=$('sumStageFilter')?.value||'ALL',rF=$('sumResultFilter')?.value||'ALL';
    const filtered=allMatches.filter(m=>{
      if(mF!=='ALL'&&!safeStr(m.date).startsWith(mF))return false;
      if(sF!=='ALL'&&m.stage!==sF)return false;
      if(rF!=='ALL'&&getScoreColorClass(m)!==rF)return false;
      if(q){
        const opp=getDisplayOpp(m), inA=!opp.isRef&&(opp.aliases||[]).some(a=>safeStr(a).toLowerCase().includes(q)), inPts=(m.remark_points||[]).some(p=>safeStr(p).toLowerCase().includes(q));
        if(!(safeStr(m.competition).toLowerCase().includes(q)||safeStr(m.category).toLowerCase().includes(q)||safeStr(m.remark).toLowerCase().includes(q)||inPts||safeStr(m.coach_note).toLowerCase().includes(q)||safeStr(m.opponent_team).toLowerCase().includes(q)||safeStr(opp.name).toLowerCase().includes(q)||inA))return false;
      }
      return true;
    });
    const nonRef=filtered.filter(m=>!m.is_reference), toursCount=getTournamentGroups(filtered).length, ind=nonRef.filter(m=>m.result==='W'||m.result==='L'), wins=ind.filter(m=>m.result==='W').length;
    const pB=ind.filter(m=>m.stage==='Poule'),pW=pB.filter(m=>m.result==='W').length, dB=ind.filter(m=>m.stage==='DE'),dW=dB.filter(m=>m.result==='W').length;
    const totPct=ind.length?Math.round(wins/ind.length*100)+'%':'0%', pPct=pB.length?Math.round(pW/pB.length*100)+'%':'-', dPct=dB.length?Math.round(dW/dB.length*100)+'%':'-';
    const h1=lang==='en'?`🏆 ${toursCount} tournaments`:`🏆 共參加 ${toursCount} 個賽事`, h2=lang==='en'?`⚔️ Individual ${wins}W-${ind.length-wins}L (${totPct}); Total ${nonRef.length} bouts`:`⚔️ 個人賽 ${wins}勝${ind.length-wins}負（勝率 ${totPct}）；連團體共 ${nonRef.length} 場`;
    const h3=lang==='en'?`Poule win rate ${pPct} (${pW}W-${pB.length-pW}L)`:`P 小組賽勝率 ${pPct}（${pW}勝${pB.length-pW}負）`, h4=lang==='en'?`DE win rate ${dPct} (${dW}W-${dB.length-dW}L)`:`DE 淘汰賽勝率 ${dPct}（${dW}勝${dB.length-dW}負）`;
    $('summaryStats').innerHTML=`<span style="cursor:pointer" data-h="${esc(h1)}" onclick="showStatHint(this.dataset.h)">🏆<b>${toursCount}</b></span><span class="sep">|</span><span style="cursor:pointer" data-h="${esc(h2)}" onclick="showStatHint(this.dataset.h)">⚔️<b>${wins}W${ind.length-wins}L</b> (${totPct}/${nonRef.length})</span><span class="sep">|</span><span style="cursor:pointer" data-h="${esc(h3)}" onclick="showStatHint(this.dataset.h)">P <b>${pPct}</b></span><span class="sep">|</span><span style="cursor:pointer" data-h="${esc(h4)}" onclick="showStatHint(this.dataset.h)">DE <b>${dPct}</b></span>`;
    if(!filtered.length){ wrap.innerHTML=`<div style="padding:20px;text-align:center;color:var(--muted)">${esc(t('no_data'))}</div>`; return; }

    if(summaryMode==='bouts'){
      const tourMaxDate={}; getTournamentGroups(filtered).forEach(g=>{ tourMaxDate[g.key]=g.maxDate||''; });
      const sortedAll=[...filtered].sort((a,b)=>{ const ka=getMatchTourKey(a),kb=getMatchTourKey(b); if(ka!==kb) return safeStr(tourMaxDate[kb]).localeCompare(safeStr(tourMaxDate[ka]))||safeStr(b.date).localeCompare(safeStr(a.date))||safeStr(a.competition).localeCompare(safeStr(b.competition)); return compareBoutsInTour(a,b); });
      const rowsHtml=sortedAll.map(m=>{
        const opp=getDisplayOpp(m),isOpen=expandedBoutIds.has(m.match_id), tsBtns=(m.timestamps||[]).map(x=>`<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url,x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
        const pts=(m.remark_points||[]).map(x=>safeStr(x).trim()).filter(Boolean), rawRem=safeStr(m.remark).trim(), rawC=safeStr(m.coach_note).trim();
        const studentDisplay=pts.length?(pts.map(p=>'• '+p).join('\n')+(rawRem?`\n${t('lbl_orig')}${rawRem}`:'')):rawRem;
        const isLong=(studentDisplay.length+(rawC?rawC.length:0))>26||studentDisplay.includes('\n')||(rawC&&rawC.includes('\n')),isRO=expandedRemarkIds.has(m.match_id);
        let remHtml='<span style="color:#cbd5e1">-</span>';
        if(studentDisplay||rawC){
          const sNew=(studentDisplay&&isWithin14Days(m.remark_at))?`<span class="new-badge nb-rem">${t('nb_rem')}</span> `:'';
          const cNew=(rawC&&isWithin14Days(m.coach_note_at))?`<span class="new-badge nb-cn">${t('nb_cn')}</span> `:'';
          const studentHtml=studentDisplay?`<div class="${isLong&&!isRO?'remark-clamp':'remark-full'}">${sNew}${esc(studentDisplay)}</div>`:'';
          const coachHtml=rawC?`<div class="inline-cn ${isLong&&!isRO?'remark-clamp':'remark-full'}">${cNew}👨‍🏫 ${esc(rawC)}</div>`:'';
          remHtml=studentHtml+coachHtml+(isLong?`<span class="remark-toggle" onclick="event.stopPropagation();toggleRemarkText('${esc(m.match_id)}')">${isRO?t('collapse'):t('expand')}</span>`:'');
        }
        const teamW=m.team_match_id?renderTeamLogWidget(m.team_match_id,`sum_${m.match_id}`):'';
        const ymVal=safeStr(m.date).slice(0,7),compVal=safeStr(m.competition||'常規賽事').trim();
        let actionBtns='';
        if(coachMode||IS_OFFLINE) actionBtns=`${m.youtube_url?`<a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>`:''}${m.result_url?`<a class="ext-link blue" style="margin:0 4px" href="${esc(m.result_url)}" target="_blank">${t('btn_res')}</a>`:''}`;
        else if(fencerMode) actionBtns=`${m.youtube_url?`<a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>`:''}${m.result_url?`<a class="ext-link blue" style="margin:0 4px" href="${esc(m.result_url)}" target="_blank">${t('btn_res')}</a>`:''}<button type="button" class="btn btn-primary btn-sm" style="margin:0" onclick="openReviewModal('${esc(m.match_id)}')">${t('btn_rev_full')}</button>`;
        else actionBtns=`${m.youtube_url?`<a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>`:''}${m.result_url?`<a class="ext-link blue" style="margin:0 4px" href="${esc(m.result_url)}" target="_blank">${t('btn_res')}</a>`:''}<button type="button" class="btn btn-primary btn-sm" style="margin:0" data-ym="${esc(ymVal)}" data-comp="${esc(compVal)}" onclick="jumpToBatchEditTournament(this.dataset.ym,this.dataset.comp)">${t('btn_batch')}</button><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="openEditMatchModal('${esc(m.match_id)}')">${t('btn_edit1')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="openReviewModal('${esc(m.match_id)}')">${t('btn_rev')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="oneClickSyncYt('${esc(m.match_id)}')">${t('btn_yt_sync')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="openShareModal('bout','','','${esc(m.match_id)}')">${t('btn_share_bout')}</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;color:var(--loss);border-color:#fca5a5" onclick="removeMatch('${esc(m.match_id)}')">🗑️</button>`;
        const handDesc=opp.handedness==='Left'?t('hand_l'):(opp.handedness==='Right'?t('hand_r'):t('hand_u'));
        const detailRow=isOpen?`<tr class="detail-row"><td colspan="8"><div style="display:flex;flex-direction:column;gap:6px;font-size:12px"><div><b>${t('lbl_tour_full')}</b>${esc(m.date)} · ${esc(m.competition)} ${esc(m.category)} (${esc(m.round_label||m.stage)}) ${getNewBadgesHtml(m,latestTourKey,{match:true,rem:false,cn:false,vid:true})}</div><div><b>${t('lbl_club')}</b>${esc(m.opponent_team||opp.club_school||'-')} (${handDesc})</div><div><b>${t('lbl_review')}</b>${renderStudentReviewHtml(m,{showEmpty:true})}</div>${renderCoachNoteHtml(m)}<div>${(m.tags||[]).map(x=>`<span class="tag">${esc(x)}</span>`).join('')} ${tsBtns}</div>${teamW}<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${actionBtns}</div></div></td></tr>`:'';
        const scoreDisp=(m.result==='Team'&&Number(m.my_score)===0&&Number(m.opp_score)===0)?t('team_lbl'):`${m.my_score}:${m.opp_score}`, tmIcon=(m.team_match_id&&db[currentKidId]?.team_logs?.[m.team_match_id])?'👥':'', hasAnyRev=!!(rawRem||pts.length);
        const cnBtn=fencerMode?`<span class="cn-btn ${hasAnyRev?'rev-has':''}" onclick="event.stopPropagation();openReviewModal('${esc(m.match_id)}')">${hasAnyRev?'📝':'✏️'}</span>`:(IS_OFFLINE?`<span class="cn-btn ${rawC?'has':''}" style="cursor:default">${rawC?'👨‍🏫':'-'}</span>`:`<span class="cn-btn ${rawC?'has':''}" onclick="event.stopPropagation();editField('${esc(m.match_id)}','coach_note','Coach Note')">${rawC?'👨‍🏫':'✍️'}</span>`);
        const matchNew=(getMatchTourKey(m)===latestTourKey)?`<span class="new-badge nb-match">${t('nb_match')}</span>`:'', vidNew=(m.youtube_url&&isWithin14Days(m.video_at))?`<span class="new-badge nb-vid" style="display:block;margin:2px auto 0;width:fit-content">NEW</span>`:'';
        const oppHtml=opp.isRef?`<span style="font-weight:700;font-size:11.5px;color:var(--muted)">${esc(opp.name)}</span>`:`<span class="bout-opp-link" data-opp="${esc(opp.name)}" onclick="event.stopPropagation();jumpToOpponent(this.dataset.opp)">${esc(opp.name)}</span>${opp.handedness==='Left'?' ⚠️':''}`;
        return `<tr id="sumRow_${esc(m.match_id)}" class="clickable-row" onclick="toggleBoutRow('${esc(m.match_id)}')"><td class="col-date" style="line-height:1.2"><div style="font-weight:700;font-size:10px">${esc(abbrDate(m.date))}</div><div style="font-size:9px;color:var(--muted)">${esc(abbrStageRound(m))}</div>${matchNew}</td><td class="col-comp"><div class="ellipsis-line" style="margin:0;color:var(--text);font-weight:600;font-size:10.5px">${esc(abbrComp(m.competition))}</div></td><td class="col-opp">${oppHtml}${m.opponent_team?`<div class="team-sub">(${esc(m.opponent_team)})</div>`:''}</td><td class="col-score"><span class="mini-score ${esc(getScoreColorClass(m))}">${scoreDisp}</span></td><td class="col-yt">${ytIconBtn(m.youtube_url,'','Video')}${vidNew}</td><td class="col-cn">${cnBtn}</td><td class="col-rem" style="font-size:11px;color:#334155">${remHtml}</td><td class="col-note" style="white-space:nowrap">${tmIcon}<span class="tour-arrow sm">${isOpen?'▲':'▼'}</span></td></tr>${detailRow}`;
      }).join('');
      wrap.innerHTML=`<table class="master-table"><thead><tr><th class="col-date">${t('col_date')}</th><th class="col-comp">${t('col_comp')}</th><th class="col-opp">${t('col_opp')}</th><th class="col-score">${t('col_score')}</th><th class="col-yt">${t('col_yt')}</th><th class="col-cn">${fencerMode?t('col_cn_f'):t('col_cn')}</th><th class="col-rem">${t('col_rem')}</th><th class="col-note"></th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
    } else {
      currentSummaryGroups=getTournamentGroups(filtered);
      const rowsHtml=currentSummaryGroups.map((g,idx)=>{
        const sorted=sortBoutsInTour(g.matches),gInd=sorted.filter(m=>!m.is_reference&&(m.result==='W'||m.result==='L')),gW=gInd.filter(m=>m.result==='W').length;
        const ts=sorted.reduce((s,m)=>s+(Number(m.my_score)||0),0),tr=sorted.reduce((s,m)=>s+(Number(m.opp_score)||0),0), cats=[...new Set(sorted.map(m=>m.category).filter(Boolean))].join(' / ');
        const dateLabel=fmtDateLabel(g.minDate,g.maxDate,false),isOpen=expandedTourKeys.has(g.key), tmIds=[...new Set(sorted.map(m=>m.team_match_id).filter(Boolean))],teamLogsHtml=tmIds.map(tid=>renderTeamLogWidget(tid,`tour_${g.key}`)).join('');
        const tourPlUrl=(sorted.find(m=>safeStr(m.playlist_url).includes('list='))?.playlist_url)||(sorted.find(m=>safeStr(m.youtube_url).includes('list='))||sorted.find(m=>m.youtube_url))?.youtube_url||'', tourYtIcon=ytIconBtn(tourPlUrl,'lg','Playlist / Video');
        const tourIsNew=(g.key===latestTourKey), hasNewSubRem=sorted.some(m=>(safeStr(m.remark).trim()||(m.remark_points&&m.remark_points.length))&&isWithin14Days(m.remark_at)), hasNewSubCn=sorted.some(m=>safeStr(m.coach_note).trim()&&isWithin14Days(m.coach_note_at)), hasNewSubVid=sorted.some(m=>safeStr(m.youtube_url).trim()&&isWithin14Days(m.video_at));
        const tourBadges=`${tourIsNew?`<span class="new-badge nb-match">${t('nb_match')}</span>`:''}${hasNewSubRem?`<span class="new-badge nb-rem">${t('nb_rem')}</span>`:''}${hasNewSubCn?`<span class="new-badge nb-cn">${t('nb_cn')}</span>`:''}${hasNewSubVid?`<span class="new-badge nb-vid">${t('nb_vid')}</span>`:''}`;
        let detailRow='';
        if(isOpen){
          const subRows=sorted.map(m=>{
            const opp=getDisplayOpp(m),tsBtns=(m.timestamps||[]).map(x=>`<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url,x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
            let subBtns='';
            if(coachMode||IS_OFFLINE) subBtns=m.youtube_url?ytIconBtn(m.youtube_url,'','Video'):'';
            else if(fencerMode) subBtns=`${m.youtube_url?ytIconBtn(m.youtube_url,'','Video'):''}<button type="button" class="btn btn-primary btn-sm" style="margin:0;padding:3px 7px" onclick="openReviewModal('${esc(m.match_id)}')">✏️</button>`;
            else subBtns=`${m.youtube_url?ytIconBtn(m.youtube_url,'','Video'):''}<button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:3px 6px" onclick="oneClickSyncYt('${esc(m.match_id)}')">✨</button><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:3px 6px" title="${esc(t('btn_share_bout'))}" onclick="openShareModal('bout','','','${esc(m.match_id)}')">📤</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:3px 6px" onclick="openEditMatchModal('${esc(m.match_id)}')">✏️</button>`;
            const oppDisp=opp.isRef?`<span style="font-weight:700;color:var(--muted)">${esc(opp.name)}</span>`:`<span class="bout-opp-link" data-opp="${esc(opp.name)}" onclick="jumpToOpponent(this.dataset.opp)">${esc(opp.name)}</span>${opp.handedness==='Left'?' ⚠️':''}`;
            const subBdg=getNewBadgesHtml(m,'',{match:false,rem:true,cn:false,vid:true}), subRevHtml=renderStudentReviewHtml(m,{showEmpty:false});
            return `<tr><td><div style="font-size:11px;color:var(--muted);font-weight:700">${esc(abbrStageRound(m))} ${subBdg}</div><div style="margin-top:2px">${oppDisp}${m.opponent_team?` <span class="team-sub">(${esc(m.opponent_team)})</span>`:''}</div>${subRevHtml?`<div style="margin-top:3px">${subRevHtml}</div>`:''}${(m.tags&&m.tags.length)?`<div style="margin-top:2px">${m.tags.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div>`:''}${renderCoachNoteHtml(m)}<div>${tsBtns}</div></td><td style="width:110px;text-align:right;vertical-align:top"><div><span class="mini-score ${esc(getScoreColorClass(m))}">${m.my_score}:${m.opp_score}</span></div><div style="margin-top:4px;display:flex;gap:3px;justify-content:flex-end;flex-wrap:wrap;align-items:center">${subBtns}</div></td></tr>`;
          }).join('');
          const ymVal=safeStr(g.minDate).slice(0,7),resUrl=(sorted.find(m=>m.result_url)||{}).result_url||'', resLinkHtml=resUrl?`<a class="ext-link blue" style="margin:0 6px 0 0" href="${esc(resUrl)}" target="_blank">${t('btn_res_full')}</a>`:'';
          const hdrBtns=isRestrictedView()?(resUrl?`<div style="margin-bottom:6px">${resLinkHtml}</div>`:''):`<div style="margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">${resLinkHtml}<button type="button" class="btn btn-primary btn-sm" style="margin:0" data-ym="${esc(ymVal)}" data-comp="${esc(g.competition)}" onclick="jumpToBatchEditTournament(this.dataset.ym,this.dataset.comp)">${t('btn_batch')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" data-ym="${esc(ymVal)}" data-comp="${esc(g.competition)}" onclick="openPlaylistModal(this.dataset.ym,this.dataset.comp)">${t('btn_pl')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" data-ym="${esc(ymVal)}" data-comp="${esc(g.competition)}" onclick="openShareModal('tournament',this.dataset.ym,this.dataset.comp,'')">${t('btn_share')}</button></div><button type="button" class="btn btn-outline btn-sm" style="margin:0;color:var(--loss);border-color:#fca5a5" data-ym="${esc(ymVal)}" data-comp="${esc(g.competition)}" data-cnt="${sorted.length}" onclick="removeTournament(this.dataset.ym,this.dataset.comp,this.dataset.cnt)">${t('btn_del_tour')}</button></div>`;
          detailRow=`<tr class="detail-row"><td colspan="3" style="padding:8px">${hdrBtns}<table class="sub-table"><tbody>${subRows}</tbody></table>${teamLogsHtml}</td></tr>`;
        }
        const onlyRef=sorted.every(m=>m.is_reference), statDisp=onlyRef?t('ref_opp'):(gInd.length?(lang==='en'?`${gW}W ${gInd.length-gW}L`:`${gW}勝 ${gInd.length-gW}負`):`${t('team_lbl')} ${sorted.length}`);
        return `<tr class="clickable-row" onclick="toggleTourRow(${idx})"><td><div style="font-weight:800;font-size:13px">${esc(g.competition)}${tourYtIcon}${tourBadges}</div><div class="ellipsis-line">${esc(dateLabel)}${cats?' · '+esc(cats):''}</div></td><td style="width:94px;text-align:right;white-space:nowrap"><div style="font-weight:800;font-size:13px">${statDisp}</div><div style="font-size:11px;color:var(--muted)">${ts}:${tr}</div></td><td style="width:36px;text-align:right"><span class="tour-arrow">${isOpen?'▲':'▼'}</span></td></tr>${detailRow}`;
      }).join('');
      wrap.innerHTML=`<table class="master-table"><thead><tr><th>${t('th_tour')}</th><th style="width:94px;text-align:right">${t('th_stat')}</th><th style="width:36px"></th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
    }
    syncAllClearButtons();
  }catch(err){ console.error('renderSummary:',err); if(wrap)wrap.innerHTML=`<div style="padding:16px;color:#b91c1c;background:#fef2f2;border-radius:8px;font-size:13px">⚠️ ${esc(err.message)}</div>`; }
}

function doExportSheets(){ if(guardParentOnly())return; showLoading('Exporting...'); google.script.run.withSuccessHandler(res=>{ hideLoading(); db.sheetUrl=res.url; const link=$('openSheetLink'); if(link){ link.href=res.url; link.classList.remove('hidden'); } if(confirm(`✅ Exported (${res.name||'Sheets'})! Open now?`))window.open(res.url,'_blank'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).exportToGoogleSheets(); }

function renderLookupDropdowns(){
  const matches=db[currentKidId]?.matches||[],qSel=$('quickPickSelect'),tSel=$('tagFilterSelect');
  if(qSel){
    const ids=[...new Set(matches.filter(m=>!m.is_reference&&m.opponent_id!=='__REF__').map(m=>m.opponent_id))], sorted=sortOpponentsList(ids.map(id=>db.opponents.find(o=>o.opponent_id===id)).filter(Boolean),matches);
    qSel.innerHTML=`<option value="">👤 ${lang==='en'?'Quick Pick Opponent':'快速選擇對手'} (${sorted.length})...</option>`+sorted.map(o=>{ const cnt=getOppSortMeta(o.opponent_id,matches).count; return `<option value="${esc(o.name)}">${o.handedness==='Left'?'⚠️ ':''}${esc(o.name)}${cnt>1?` (${cnt})`:''}</option>`; }).join('');
  }
  if(tSel){
    const tagMap={}; matches.forEach(m=>{ (m.tags||[]).forEach(r=>{ const x=safeStr(r).trim(); if(x)tagMap[x]=(tagMap[x]||0)+1; }); });
    const tags=Object.entries(tagMap).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    tSel.innerHTML=`<option value="">🏷️ ${lang==='en'?'Filter by Tag':'檢討標籤篩選'} (${tags.length})...</option>`+tags.map(([x,c])=>`<option value="${esc(x)}">${esc(x)} (${c})</option>`).join('');
    if(selectedTag&&tagMap[selectedTag])tSel.value=selectedTag; else if(selectedTag&&!tagMap[selectedTag]){ selectedTag=''; tSel.value=''; }
  }
}
function onQuickPickChange(){ const v=$('quickPickSelect').value; if(!v)return; selectedTag=''; if($('tagFilterSelect'))$('tagFilterSelect').value=''; $('searchInput').value=v; renderLookup(); $('quickPickSelect').value=''; }
function onTagFilterChange(){ selectedTag=$('tagFilterSelect').value||''; renderLookup(); }
function clearTagFilter(){ selectedTag=''; if($('tagFilterSelect'))$('tagFilterSelect').value=''; renderLookup(); }
function renderLookup(){ if(IS_SHARE_MODE)return; const bar=$('activeTagBar'); if(selectedTag){ renderTagLookup(); syncAllClearButtons(); return; } if(bar)bar.classList.add('hidden'); renderOpponentLookup(); syncAllClearButtons(); }

function renderTagLookup(){
  const q=safeStr($('searchInput').value).trim().toLowerCase(),matches=db[currentKidId]?.matches||[],c=$('lookupResults'),bar=$('activeTagBar'), latestTourKey=getLatestTourKey(matches);
  const list=matches.filter(m=>{ if(!(m.tags||[]).some(x=>safeStr(x).trim()===selectedTag))return false; if(!q)return true; const o=getDisplayOpp(m), inPts=(m.remark_points||[]).some(p=>safeStr(p).toLowerCase().includes(q)); return safeStr(m.competition).toLowerCase().includes(q)||safeStr(m.remark).toLowerCase().includes(q)||inPts||safeStr(m.coach_note).toLowerCase().includes(q)||safeStr(o.name).toLowerCase().includes(q); }).sort((a,b)=>safeStr(b.date).localeCompare(safeStr(a.date)));
  if(bar){ bar.classList.remove('hidden'); bar.innerHTML=`<span>🏷️ ${esc(selectedTag)} (${list.length})</span><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:2px 8px" onclick="clearTagFilter()">✕</button>`; }
  if(!list.length){ c.innerHTML=`<div class="card" style="text-align:center;color:var(--muted)">${esc(t('no_data'))}</div>`; return; }
  c.innerHTML=list.map(m=>{
    const opp=getDisplayOpp(m),tsBtns=(m.timestamps||[]).map(x=>`<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url,x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
    const revBtn=(coachMode||IS_OFFLINE)?'':`<button type="button" class="btn btn-primary btn-sm" style="margin:0" onclick="openReviewModal('${esc(m.match_id)}')">${t('btn_rev')}</button>`;
    const oppH=opp.isRef?esc(opp.name):`vs <span class="bout-opp-link" data-opp="${esc(opp.name)}" onclick="jumpToOpponent(this.dataset.opp)">${esc(opp.name)}</span>${opp.handedness==='Left'?' ⚠️':''}`;
    const scoreP=m.stage==='Team'?`${t('team_lbl')} ${m.my_score}:${m.opp_score}`:`${m.result==='W'?t('bout_w'):t('bout_l')} ${m.my_score}:${m.opp_score}`, revHtml=renderStudentReviewHtml(m,{showEmpty:false});
    return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div style="font-size:11px;color:var(--muted)">${esc(m.date)} · ${esc(m.competition)} (${esc(abbrStageRound(m))}) ${getNewBadgesHtml(m,latestTourKey)}</div><div style="font-weight:800;font-size:15px">${oppH}</div></div><div class="score-pill ${esc(getScoreColorClass(m))}">${scoreP}</div></div>${revHtml?`<div style="margin-top:5px"><b>${t('lbl_review')}</b>${revHtml}</div>`:''}${renderCoachNoteHtml(m)}<div>${(m.tags||[]).map(x=>`<span class="tag" style="cursor:pointer" data-t="${esc(x)}" onclick="selectedTag=this.dataset.t;$('tagFilterSelect').value=selectedTag;renderLookup()">${esc(x)}</span>`).join('')}</div><div>${tsBtns}</div><div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap;align-items:center">${m.youtube_url?`<a class="ts-btn" style="background:#fff1f2;margin:0" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>`:''}${revBtn}<button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="jumpToMatchDetail('${esc(m.match_id)}')">${t('btn_jump_sum')}</button></div></div>`;
  }).join('');
}

function toggleOppBout(id,def){ const cur=(oppBoutToggleState[id]!==undefined)?oppBoutToggleState[id]:def; oppBoutToggleState[id]=!cur; renderOpponentLookup(); }
function focusOppBout(oid,mid){ oppBoutToggleState[mid]=true; renderOpponentLookup(); setTimeout(()=>{ const el=$('oppBout_'+oid+'_'+mid); if(el){ el.scrollIntoView({behavior:'smooth',block:'center'}); el.style.boxShadow='0 0 0 2px var(--primary)'; setTimeout(()=>el.style.boxShadow='',1400); } },40); }

function renderOpponentLookup(){
  const q=safeStr($('searchInput').value).trim().toLowerCase(),matches=db[currentKidId]?.matches||[],c=$('lookupResults'), latestTourKey=getLatestTourKey(matches);
  const opps=sortOpponentsList(db.opponents.filter(o=>matches.some(m=>!m.is_reference&&m.opponent_id===o.opponent_id)&&(!q||safeStr(o.name).toLowerCase().includes(q)||safeStr(o.club_school).toLowerCase().includes(q)||(o.aliases||[]).some(a=>safeStr(a).toLowerCase().includes(q)))),matches);
  if(!opps.length){ c.innerHTML=`<div class="card" style="text-align:center;color:var(--muted)">${matches.length?`${esc(t('not_found'))} "${esc(q)}"`:esc(t('no_opp'))}</div>`; return; }
  c.innerHTML=opps.map(opp=>{
    const h2hAsc=matches.filter(m=>m.opponent_id===opp.opponent_id).sort((a,b)=>safeStr(a.date).localeCompare(safeStr(b.date))||compareBoutsInTour(a,b)), h2hDesc=[...h2hAsc].reverse();
    const ind=h2hAsc.filter(m=>m.result==='W'||m.result==='L'),wins=ind.filter(m=>m.result==='W').length,latest=h2hDesc[0];
    const hc=opp.handedness==='Left'?'hand-left':(opp.handedness==='Right'?'hand-right':'hand-unknown'), ht=opp.handedness==='Left'?t('hand_l'):(opp.handedness==='Right'?t('hand_r'):(isRestrictedView()?t('hand_u'):t('hand_u_tap')));
    const handEl=isRestrictedView()?`<span class="hand-badge ro ${hc}">${ht}</span>`:`<span class="hand-badge ${hc}" onclick="cycleHandedness('${esc(latest.match_id)}','${opp.handedness}')">${ht}</span>`;
    const trend=h2hAsc.map(m=>`<div class="trend-item ${esc(getScoreColorClass(m))}" onclick="focusOppBout('${esc(opp.opponent_id)}','${esc(m.match_id)}')"><div style="font-size:10px">${esc(abbrDate(m.date))}</div><div class="trend-score">${m.result==='Team'&&Number(m.my_score)===0&&Number(m.opp_score)===0?t('team_lbl'):`${m.my_score}:${m.opp_score}`}</div><div style="font-size:10px">${esc(abbrStageRound(m))}</div></div>`).join('');

    const boutsHtml=h2hDesc.map((m,idx)=>{
      const isLatest=(idx===0),isOpen=(oppBoutToggleState[m.match_id]!==undefined)?oppBoutToggleState[m.match_id]:isLatest;
      const tsBtns=(m.timestamps||[]).map(x=>`<a class="ts-btn" href="${esc(ytJumpUrl(m.youtube_url,x.sec))}" target="_blank">▶ ${esc(x.time)} ${esc(x.note)}</a>`).join('');
      const scoreTxt=(m.result==='Team'&&Number(m.my_score)===0&&Number(m.opp_score)===0)?t('team_lbl'):`${m.stage==='Team'?t('team_lbl')+' ':''}${m.my_score}:${m.opp_score}`;
      const hasRem=!!(safeStr(m.remark).trim()||(m.remark_points&&m.remark_points.length)),hasCn=!!safeStr(m.coach_note).trim();
      const miniBadges=`${ytIconBtn(m.youtube_url,'sm','Video')}${hasCn?' 👨‍🏫':''}${(!isOpen&&hasRem)?' 📝':''}`, bBadges=getNewBadgesHtml(m,latestTourKey);
      let actRow='';
      if(fencerMode) actRow=`<div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap;align-items:center"><button type="button" class="btn btn-primary btn-sm" style="margin:0" onclick="openReviewModal('${esc(m.match_id)}')">${t('btn_rev_full')}</button><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="jumpToMatchDetail('${esc(m.match_id)}')">${t('btn_jump_sum')}</button></div>`;
      else if(IS_OFFLINE) actRow=`<div style="margin-top:6px"><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="jumpToMatchDetail('${esc(m.match_id)}')">${t('btn_jump_sum')}</button></div>`;
      else if(!coachMode) actRow=`<div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap;align-items:center"><button type="button" class="btn btn-primary btn-sm" style="margin:0" onclick="openEditMatchModal('${esc(m.match_id)}')">${t('btn_edit1')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="openReviewModal('${esc(m.match_id)}')">${t('btn_rev')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="oneClickSyncYt('${esc(m.match_id)}')">${t('btn_yt_sync')}</button><button type="button" class="btn btn-sync btn-sm" style="margin:0" onclick="openShareModal('bout','','','${esc(m.match_id)}')">${t('btn_share_bout')}</button><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="jumpToMatchDetail('${esc(m.match_id)}')">${t('btn_jump_sum')}</button></div>`;
      const remEditLink=(coachMode||IS_OFFLINE)?'':`<span style="cursor:pointer;text-decoration:underline;float:right" onclick="openReviewModal('${esc(m.match_id)}')">${t('btn_rev')}</span>`;
      const bodyHtml=isOpen?`<div class="opp-bout-body"><div style="font-size:11.5px;font-weight:700;color:var(--muted);margin-bottom:3px">${t('lbl_review')} ${remEditLink}</div>${renderStudentReviewHtml(m,{showEmpty:true})}${renderCoachNoteHtml(m)}<div>${(m.tags||[]).map(x=>`<span class="tag" style="cursor:pointer" data-t="${esc(x)}" onclick="selectedTag=this.dataset.t;$('tagFilterSelect').value=selectedTag;renderLookup()">${esc(x)}</span>`).join('')}</div><div>${tsBtns}</div>${m.team_match_id?renderTeamLogWidget(m.team_match_id,`opp_${m.match_id}`):''}<div>${m.youtube_url?`<a class="ext-link" href="${esc(m.youtube_url)}" target="_blank">${t('btn_watch')}</a>`:''}${m.result_url?`<a class="ext-link blue" href="${esc(m.result_url)}" target="_blank">${t('btn_res_full')}</a>`:''}</div>${actRow}</div>`:'';
      return `<div id="oppBout_${esc(opp.opponent_id)}_${esc(m.match_id)}" class="opp-bout-item ${isLatest?'latest':''}"><div class="opp-bout-hdr" onclick="toggleOppBout('${esc(m.match_id)}',${isLatest})"><div style="min-width:0"><div class="opp-bout-title">${isLatest?`<span style="color:var(--primary)">${t('latest_tag')}</span> `:''}${esc(m.date)} · ${esc(m.competition)} ${bBadges}</div><div class="opp-bout-sub">${esc(abbrStageRound(m))}${m.opponent_team?' · '+esc(m.opponent_team):''} ${miniBadges}</div></div><div class="opp-bout-right"><span class="mini-score ${esc(getScoreColorClass(m))}">${scoreTxt}</span><span class="opp-arrow">${isOpen?'▲':'▼'}</span></div></div>${bodyHtml}</div>`;
    }).join('');

    const oppBtns=isRestrictedView()?'':`<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:3px 8px;font-size:11px" onclick="openEditOppModal('${esc(opp.opponent_id)}')">${t('btn_edit_opp')}</button><button type="button" class="btn btn-outline btn-sm" style="margin:0;padding:3px 8px;font-size:11px" onclick="openMergeOppModal('${esc(opp.opponent_id)}')">${t('btn_merge_opp')}</button></div>`;
    const metaTxt=lang==='en'?`${esc(opp.club_school||'-')} · ${h2hAsc.length} bouts (<b>${wins}W ${ind.length-wins}L</b>)`:`${esc(opp.club_school||'未填屬會')} · 交手 ${h2hAsc.length} 次 (<b>${wins}勝 ${ind.length-wins}負</b>)`;
    return `<div class="card"><div class="h2h-header"><div style="min-width:0;flex:1"><div class="opp-name">${esc(opp.name)}</div><div class="opp-meta">${metaTxt}</div>${(opp.aliases&&opp.aliases.length)?`<div class="small-note">${lang==='en'?'Aliases: ':'別名：'}${esc(opp.aliases.join(', '))}</div>`:''}</div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex-shrink:0">${handEl}${oppBtns}</div></div><div class="trend-bar">${trend}</div><div class="opp-bout-list">${boutsHtml}</div></div>`;
  }).join('');
}

function oneClickSyncYt(id){ if(guardParentOnly())return; const m=db[currentKidId].matches.find(x=>x.match_id===id); if(!m)return; let u=safeStr(m.youtube_url); if(!extractYtId(u)){ const i=prompt('YouTube URL:',u); if(!i||!i.trim())return; u=i.trim(); } showLoading('Syncing...'); google.script.run.withSuccessHandler(r=>{ db=r.data; hideLoading(); refreshAll(); alert(r.status==='no_comment'?r.message:'✅ Done!'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).syncYtCommentToMatch(currentKidId,id,u); }
function cycleHandedness(id,cur){ if(guardParentOnly())return; const next=cur==='Unknown'?'Left':(cur==='Left'?'Right':'Unknown'); showLoading('Updating...'); google.script.run.withSuccessHandler(r=>{ db=r; hideLoading(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).updateMatchDetails(currentKidId,id,{opponent_hand:next}); }
function editField(id,field,label){ if(IS_OFFLINE){ alert('📴 '+t('lock_offline')); return; } if(IS_SHARE_MODE){ alert('🔒 '+t('lock_share')); return; } if(field==='coach_note'){ if(fencerMode){ alert('🔒 '+t('lock_fencer')); return; } } else if(field==='remark'){ if(coachMode){ alert('🔒 '+t('lock_coach')); return; } } else if(guardParentOnly())return; const m=db[currentKidId].matches.find(x=>x.match_id===id); if(!m)return; const v=prompt(`${label}:`,m[field]||''); if(v===null)return; showLoading('Saving...'); google.script.run.withSuccessHandler(r=>{ db=r; hideLoading(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).updateMatchDetails(currentKidId,id,{[field]:v.trim()}); }
function removeMatch(id){ if(guardParentOnly())return; if(!confirm(lang==='en'?'Delete this bout?':'確定刪除此場？'))return; showLoading('Deleting...'); google.script.run.withSuccessHandler(r=>{ db=r; hideLoading(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).deleteMatch(currentKidId,id); }
function removeTournament(ym,comp,cnt){ if(guardParentOnly())return; if(!confirm(`${lang==='en'?'Delete event':'確定刪除整場'} "${comp}" (${cnt})?`))return; showLoading('Deleting...'); google.script.run.withSuccessHandler(r=>{ db=r; expandedTourKeys.clear(); expandedTeamLogKeys.clear(); hideLoading(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).deleteTournament(currentKidId,ym,comp); }
function confirmClearData(mode){ if(guardParentOnly())return; const sc=mode==='CURRENT'?currentKidId:'ALL'; if(!confirm(`⚠️ Clear ${sc}?`))return; const chk=prompt('Type "DELETE" to confirm:'); if(!chk||chk.trim().toUpperCase()!=='DELETE')return; showLoading('Clearing...'); google.script.run.withSuccessHandler(r=>{ db=r; expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState={}; hideLoading(); refreshAll(); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).clearDatabase(sc); }

function parseWithAI(){
  if(guardParentOnly())return; const text=$('batchInput').value.trim(); if(!text&&!pendingImages.length)return alert('Input required!');
  showLoading('AI Parsing...');
  google.script.run.withSuccessHandler(res=>{
    hideLoading();
    parsedBatch=(res.matches||[]).map(m=>{ const oppName=safeStr(m.opponent_name).trim()||'未命名對手',nn=norm(oppName),o=db.opponents.find(x=>norm(x.name)===nn||(x.aliases||[]).some(a=>norm(a)===nn)); return {...m,opponent_name:oppName,team_owner:m.team_owner||currentKidId,our_fencer:safeStr(m.our_fencer),cum_my:(m.cum_my!==undefined&&m.cum_my!=='')?Number(m.cum_my):'',cum_opp:(m.cum_opp!==undefined&&m.cum_opp!=='')?Number(m.cum_opp):'',opponent_hand:m.opponent_hand||(o?o.handedness:'Unknown'),remark_points:m.remark_points||[],tags:m.tags||[],timestamps:m.timestamps||[]}; });
    parsedTeamLogs=res.team_logs||[]; if(!parsedBatch.length)return alert('No bouts found.');
    renderPreview(); $('previewCard').scrollIntoView({behavior:'smooth'});
  }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).parseBatchPostWithAI(text,currentKidId,pendingImages.map(i=>({mimeType:i.mimeType,base64:i.base64})));
}
function runExtractFromPlaylist(){
  if(guardParentOnly())return; const url=$('extPlUrl').value.trim(); if(!url||!url.includes('list='))return alert('Playlist URL with list=... required!');
  showLoading('AI Extracting...');
  google.script.run.withSuccessHandler(res=>{
    hideLoading();
    parsedBatch=(res.matches||[]).map(m=>{ const oppName=safeStr(m.opponent_name).trim()||'未命名對手',nn=norm(oppName),o=db.opponents.find(x=>norm(x.name)===nn||(x.aliases||[]).some(a=>norm(a)===nn)); return {...m,opponent_name:oppName,team_owner:m.team_owner||currentKidId,our_fencer:safeStr(m.our_fencer),cum_my:(m.cum_my!==undefined&&m.cum_my!=='')?Number(m.cum_my):'',cum_opp:(m.cum_opp!==undefined&&m.cum_opp!=='')?Number(m.cum_opp):'',opponent_hand:m.opponent_hand||(o?o.handedness:'Unknown'),remark_points:m.remark_points||[],tags:m.tags||[],timestamps:m.timestamps||[]}; });
    parsedTeamLogs=res.team_logs||[]; if(!parsedBatch.length)return alert('No bouts found.');
    renderPreview(); $('previewCard').scrollIntoView({behavior:'smooth'});
  }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).extractTournamentFromPlaylist(url,currentKidId,$('extPlSyncComm').checked);
}
function initManualTournament(count){
  if(guardParentOnly())return; switchAddSubTab('manual');
  const total=count||5,today=new Date().toISOString().slice(0,10); beState={origYm:'',origComp:'',origMatchIds:[],bouts:[],manualOrder:false};
  $('beDeleteTourBtn')?.classList.add('hidden'); $('beTeamLogsArea')?.classList.add('hidden');
  for(let i=1;i<=total;i++)beState.bouts.push({match_id:'',is_reference:false,team_match_id:'',sort_order:null,date:today,competition:'',category:'',stage:'Poule',round_label:total===1?'DE':'P'+i,opponent_name:'',opponent_club:'',opponent_hand:'Unknown',my_score:0,opp_score:0,result:'W',youtube_url:'',playlist_url:'',result_url:'',remark:'',coach_note:''});
  $('beTourSelect').value=''; $('beCompName').value=''; $('beResUrl').value=''; $('bePlaylistUrl').value=''; $('beBulkDate').value=today; $('beBulkCat').value='';
  $('beEditorArea').classList.remove('hidden'); renderBatchEditBouts(); $('batchEditCard').scrollIntoView({behavior:'smooth'});
}
function autoSyncPreviewResult(i){ const m=parsedBatch[i]; if(!m)return; m.result=m.stage==='Team'?'Team':(Number(m.my_score)>=Number(m.opp_score)?'W':'L'); const s=$('pvRes_'+i); if(s)s.value=m.result; }
function addPreviewBout(){ const last=parsedBatch[parsedBatch.length-1]; parsedBatch.push({kid_id:last?last.kid_id:currentKidId,team_owner:last?(last.team_owner||currentKidId):currentKidId,our_fencer:'',date:last?last.date:new Date().toISOString().slice(0,10),competition:last?last.competition:'常規賽事',category:last?last.category:'',stage:last?last.stage:'Poule',round_label:'',opponent_name:'',opponent_club:'',opponent_hand:'Unknown',my_score:0,opp_score:0,result:(last&&last.stage==='Team')?'Team':'W',youtube_url:'',playlist_url:last?safeStr(last.playlist_url):'',result_url:last?safeStr(last.result_url):'',remark_points:[],tags:[],timestamps:[],remark:''}); renderPreview(); }
function removePreviewBout(i){ parsedBatch.splice(i,1); if(!parsedBatch.length)clearPreview(); else renderPreview(); }
function clearPreview(){ parsedBatch=[]; parsedTeamLogs=[]; $('previewCard').classList.add('hidden'); }
function updatePreviewTags(i,v){ parsedBatch[i].tags=v.trim().split(/[,，\s]+/).filter(Boolean).map(x=>x.startsWith('#')?x:'#'+x); }
function updatePreviewTs(i,v){ parsedBatch[i].timestamps=v.trim().split('\n').map(l=>{ const m=l.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*(.*)$/); if(!m)return null; const p=m[1].split(':').map(Number); return {time:m[1],sec:p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1],note:m[2]||'Clip'}; }).filter(Boolean); }
function swapPreviewFencers(i){ const m=parsedBatch[i]; if(!m)return; const tmp=safeStr(m.our_fencer); m.our_fencer=safeStr(m.opponent_name); m.opponent_name=tmp; renderPreview(); }
function swapPreviewScores(i){ const m=parsedBatch[i]; if(!m)return; const tmp=m.my_score; m.my_score=m.opp_score; m.opp_score=tmp; const tc=m.cum_my; m.cum_my=m.cum_opp; m.cum_opp=tc; autoSyncPreviewResult(i); renderPreview(); }
function calcTeamLegScoresFromCum(){
  const groups={};
  parsedBatch.forEach((m,i)=>{ if(m.stage!=='Team'&&m.kid_id!=='teammate')return; const k=`${m.team_owner||currentKidId}||${safeStr(m.competition)}||${safeStr(m.category)}`; if(!groups[k])groups[k]=[]; const bm=safeStr(m.round_label).match(/\d+/); groups[k].push({m,i,bout:bm?Number(bm[0]):(i+1)}); });
  let updated=0,missingCnt=0;
  Object.values(groups).forEach(arr=>{
    arr.sort((a,b)=>a.bout-b.bout);
    const anyCum=arr.some(x=>x.m.cum_my!==''&&x.m.cum_my!==undefined&&x.m.cum_opp!==''&&x.m.cum_opp!==undefined);
    if(!anyCum) arr.forEach(x=>{ if(Number(x.m.my_score)>0||Number(x.m.opp_score)>0){ x.m.cum_my=Number(x.m.my_score)||0; x.m.cum_opp=Number(x.m.opp_score)||0; } });
    let prevBout=0,prevMy=0,prevOpp=0,hasPrev=true;
    arr.forEach(x=>{
      const m=x.m; m._missingPrevLeg=false;
      const hasC=(m.cum_my!==''&&m.cum_my!==undefined&&m.cum_opp!==''&&m.cum_opp!==undefined);
      if(!hasC){ hasPrev=false; prevBout=x.bout; return; }
      const cm=Number(m.cum_my)||0,co=Number(m.cum_opp)||0;
      if(x.bout===1||(hasPrev&&x.bout===prevBout+1)){ m.my_score=Math.max(0,cm-((x.bout===1)?0:prevMy)); m.opp_score=Math.max(0,co-((x.bout===1)?0:prevOpp)); updated++; }
      else{ m._missingPrevLeg=true; missingCnt++; }
      prevBout=x.bout; prevMy=cm; prevOpp=co; hasPrev=true;
    });
  });
  renderPreview();
  if(missingCnt>0) alert(lang==='en'?`Calculated ${updated} legs. ${missingCnt} skipped (missing previous bout).`:`已自動計算 ${updated} 局！另有 ${missingCnt} 局因缺少前一局累計分，請手動填寫。`);
}
function renderPreview(){
  $('previewCard').classList.remove('hidden'); $('previewTitle').textContent=`${parsedBatch.length} ${lang==='en'?'bouts parsed':'場已解析'}`;
  const tn=$('previewTeamNotice'), hasAnyTeam=parsedBatch.some(m=>m.stage==='Team'||m.kid_id==='teammate');
  if(hasAnyTeam){ tn.classList.remove('hidden'); tn.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap"><span>🛡️ ${parsedTeamLogs.length?`${parsedTeamLogs.length} Team relay logs.`:(lang==='en'?'Team bouts detected':'偵測到團體賽')}</span><button type="button" class="btn btn-ai btn-sm" style="margin:0" onclick="calcTeamLegScoresFromCum()">${lang==='en'?'🧮 Calc Leg Scores':'🧮 從累計分計算單局得分'}</button></div>`; }
  else if(parsedTeamLogs.length){ tn.classList.remove('hidden'); tn.textContent=`🛡️ ${parsedTeamLogs.length} Team relay logs detected.`; }
  else tn.classList.add('hidden');

  $('previewList').innerHTML=parsedBatch.map((m,i)=>{
    const isTm=(m.kid_id==='teammate'),isTeamRow=(m.stage==='Team'||isTm); let h2h='';
    if(isTm) h2h=`<div class="preview-h2h" style="background:#f1f5f9;color:#475569">🛡️ Teammate leg -> Team Relay Log</div>`;
    else { const nn=norm(m.opponent_name),opp=db.opponents.find(o=>norm(o.name)===nn||(o.aliases||[]).some(a=>norm(a)===nn)); if(opp){ const past=(db[m.kid_id]?.matches||[]).filter(pm=>pm.opponent_id===opp.opponent_id); if(past.length)h2h=`<div class="preview-h2h">⚡ H2H: ${esc(past.map(p=>`${p.my_score}:${p.opp_score}(${p.result})`).join(', '))}</div>`; } }
    const ownerSel=isTm?`<select style="width:auto;padding:3px 6px;font-size:11px;font-weight:700" onchange="parsedBatch[${i}].team_owner=this.value"><option value="hailey" ${(m.team_owner||currentKidId)==='hailey'?'selected':''}>Team: Hailey</option><option value="hayden" ${(m.team_owner||currentKidId)==='hayden'?'selected':''}>Team: Hayden</option></select>`:'';
    const tsStr=(m.timestamps||[]).map(x=>`${x.time} ${x.note}`).join('\n'),tagStr=(m.tags||[]).join(' ');
    return `<div class="be-box"><div class="be-box-head"><div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap"><select style="width:auto;padding:3px 6px;font-size:11px;font-weight:700" onchange="parsedBatch[${i}].kid_id=this.value;if(this.value==='teammate'&&!parsedBatch[${i}].team_owner)parsedBatch[${i}].team_owner=currentKidId;renderPreview()"><option value="hailey" ${m.kid_id==='hailey'?'selected':''}>Hailey</option><option value="hayden" ${m.kid_id==='hayden'?'selected':''}>Hayden</option><option value="teammate" ${isTm?'selected':''}>👥 ${lang==='en'?'Teammate':'團體隊員'}</option></select>${ownerSel}</div><button type="button" class="btn btn-outline btn-sm" style="margin:0;color:var(--loss);border-color:#fca5a5" onclick="removePreviewBout(${i})">🗑️</button></div><div class="be-grid"><div><span class="be-lbl">${t('em_date')}</span><input type="date" value="${esc(m.date)}" oninput="parsedBatch[${i}].date=this.value" /></div><div style="grid-column:span 2"><span class="be-lbl">${t('em_comp')}</span><input type="text" value="${esc(m.competition)}" oninput="parsedBatch[${i}].competition=this.value" /></div><div><span class="be-lbl">${t('em_cat')}</span><input type="text" value="${esc(m.category)}" oninput="parsedBatch[${i}].category=this.value" /></div></div><div class="be-grid" style="margin-top:6px"><div><span class="be-lbl">${t('em_stage')}</span><select onchange="parsedBatch[${i}].stage=this.value;autoSyncPreviewResult(${i});renderPreview()"><option value="Poule" ${m.stage==='Poule'?'selected':''}>Poule</option><option value="DE" ${m.stage==='DE'?'selected':''}>DE</option><option value="Team" ${m.stage==='Team'?'selected':''}>Team</option></select></div><div><span class="be-lbl">${t('em_round')}</span><input type="text" value="${esc(m.round_label)}" oninput="parsedBatch[${i}].round_label=this.value" /></div><div style="grid-column:span 2;display:grid;grid-template-columns:1fr auto 1fr;gap:4px;align-items:end"><div><span class="be-lbl">${t('em_ms')}</span><input type="number" min="0" max="99" value="${m.my_score}" oninput="parsedBatch[${i}].my_score=this.value;autoSyncPreviewResult(${i})" /></div><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:6px 7px;height:30px" onclick="swapPreviewScores(${i})">⇄</button><div><span class="be-lbl">${t('em_os')}</span><input type="number" min="0" max="99" value="${m.opp_score}" oninput="parsedBatch[${i}].opp_score=this.value;autoSyncPreviewResult(${i})" /></div></div></div>${isTeamRow?`<div class="be-grid-2" style="background:#fff;padding:6px 8px;border-radius:8px;border:1px dashed var(--border)"><div><span class="be-lbl">${lang==='en'?'Cumulative (Ours)':'我方累計總分'}</span><input type="number" min="0" max="99" value="${m.cum_my!==undefined&&m.cum_my!==''?m.cum_my:''}" oninput="parsedBatch[${i}].cum_my=this.value===''?'':Number(this.value)" /></div><div><span class="be-lbl">${lang==='en'?'Cumulative (Opp)':'對手累計總分'}</span><input type="number" min="0" max="99" value="${m.cum_opp!==undefined&&m.cum_opp!==''?m.cum_opp:''}" oninput="parsedBatch[${i}].cum_opp=this.value===''?'':Number(this.value)" /></div></div>`:''}<div class="be-grid" style="margin-top:6px">${isTeamRow?`<div style="grid-column:span 2;display:grid;grid-template-columns:1fr auto 1fr;gap:4px;align-items:end"><div><span class="be-lbl">${lang==='en'?'Our Fencer':'我方劍手'}</span><input type="text" value="${esc(m.our_fencer||'')}" oninput="parsedBatch[${i}].our_fencer=this.value" /></div><button type="button" class="btn btn-sync btn-sm" style="margin:0;padding:6px 7px;height:30px" onclick="swapPreviewFencers(${i})">⇄</button><div><span class="be-lbl">${t('em_opp')}</span><input type="text" value="${esc(m.opponent_name)}" oninput="parsedBatch[${i}].opponent_name=this.value" /></div></div>`:`<div style="grid-column:span 2"><span class="be-lbl">${t('em_opp')}</span><input type="text" value="${esc(m.opponent_name)}" oninput="parsedBatch[${i}].opponent_name=this.value" /></div>`}<div><span class="be-lbl">${t('em_club')}</span><input type="text" value="${esc(m.opponent_club)}" oninput="parsedBatch[${i}].opponent_club=this.value" /></div><div><span class="be-lbl">${t('em_res')}</span><select id="pvRes_${i}" onchange="parsedBatch[${i}].result=this.value"><option value="W" ${m.result==='W'?'selected':''}>W</option><option value="L" ${m.result==='L'?'selected':''}>L</option><option value="Team" ${m.result==='Team'?'selected':''}>Team</option></select></div></div><div class="be-grid" style="margin-top:6px"><div><span class="be-lbl">${t('em_hand')}</span><select onchange="parsedBatch[${i}].opponent_hand=this.value"><option value="Unknown" ${!m.opponent_hand||m.opponent_hand==='Unknown'?'selected':''}>${t('hand_unknown_opt')}</option><option value="Right" ${m.opponent_hand==='Right'?'selected':''}>${t('hand_right_opt')}</option><option value="Left" ${m.opponent_hand==='Left'?'selected':''}>${t('hand_left_opt')}</option></select></div><div style="grid-column:span 3"><span class="be-lbl">YouTube URL <a id="pvYtA_${i}" href="${esc(m.youtube_url||'#')}" target="_blank" class="${m.youtube_url?'':'hidden'}" style="color:#dc2626;margin-left:6px">▶ Test ↗</a></span><input type="url" value="${esc(m.youtube_url)}" oninput="parsedBatch[${i}].youtube_url=this.value;const a=$('pvYtA_${i}');if(a){a.href=this.value||'#';a.classList.toggle('hidden',!this.value);}" /></div></div><div class="be-grid-2"><div><span class="be-lbl">${t('em_resurl')}</span><input type="url" value="${esc(m.result_url)}" oninput="parsedBatch[${i}].result_url=this.value" /></div><div><span class="be-lbl">Playlist URL</span><input type="url" value="${esc(m.playlist_url)}" oninput="parsedBatch[${i}].playlist_url=this.value" /></div></div><div class="be-grid-2"><div><span class="be-lbl">${t('em_rem')}</span><input type="text" value="${esc(m.remark)}" oninput="parsedBatch[${i}].remark=this.value" /></div><div><span class="be-lbl">${t('em_tags')}</span><input type="text" value="${esc(tagStr)}" oninput="updatePreviewTags(${i},this.value)" /></div></div>${(tsStr||!isTm)?`<div style="margin-top:6px"><span class="be-lbl">${t('em_ts')}</span><textarea style="min-height:44px;font-size:12px;padding:6px 8px" oninput="updatePreviewTs(${i},this.value)">${esc(tsStr)}</textarea></div>`:''}${h2h}</div>`;
  }).join('');
  setupClearButtons($('previewList')); syncAllClearButtons();
}
function confirmSaveBatch(){
  if(guardParentOnly()||!parsedBatch.length)return;
  parsedBatch.forEach(m=>{ if(!safeStr(m.opponent_name).trim())m.opponent_name='未命名對手'; if(!m.team_owner)m.team_owner=currentKidId; });
  showLoading('Saving...'); google.script.run.withSuccessHandler(res=>{ db=res; hideLoading(); $('batchInput').value=''; $('extPlUrl').value=''; pendingImages=[]; renderPendingImages(); clearPreview(); refreshAll(); alert('✅ Saved!'); switchTab('summary'); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).saveBatchMatches(parsedBatch,parsedTeamLogs);
}

function cleanDraftWithAI(){
  if(guardParentOnly())return; const raw=$('voiceDraft').value.trim(); if(!raw)return alert('Input required!');
  showLoading('AI...'); google.script.run.withSuccessHandler(res=>{ hideLoading(); lastCleanedVoice=res.cleaned||''; const b=$('voiceResultBox'); b.classList.remove('hidden'); const ts=(res.timestamps||[]).map(x=>`${x.time} ${x.note}`).join(' | '); const pts=(res.points||[]).length?`<ul class="rev-points" style="margin:6px 0">${res.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''; b.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b>✅ Result:</b><button type="button" class="btn btn-outline btn-sm" style="margin:0" onclick="copyCleanedVoice()">📋 Copy</button></div>${pts}<div class="rev-orig-box" style="margin:5px 0;user-select:all">${esc(res.cleaned)}</div>${ts?`<div class="small-note">⏱️ ${esc(ts)}</div>`:''}${(res.tags&&res.tags.length)?`<div class="small-note">🏷️ ${esc(res.tags.join(' '))}</div>`:''}`; }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).cleanVoiceTextWithAI(raw);
}
function copyCleanedVoice(){ if(lastCleanedVoice&&navigator.clipboard)navigator.clipboard.writeText(lastCleanedVoice).then(()=>alert('✅ Copied!')); }

function renderActiveShares(){
  const sec=$('activeSharesSection'); if(!sec)return;
  const shares=db.shares||[], base=db.webAppUrl||'', sep=base.includes('?')?'&':'?', emptyMsg=coachMode?t('st_no_shares_coach'):t('st_no_shares');
  let listHtml=`<div class="small-note">${esc(emptyMsg)}</div>`;
  if(shares.length){
    listHtml=shares.map((s,idx)=>{
      const fullUrl=base?(base+sep+'share='+s.share_id):('?share='+s.share_id), scTag=s.scope==='bout'?(lang==='en'?'⚔️ Bout':'⚔️ 單場'):(lang==='en'?'🏆 Event':'🏆 賽事');
      const inpId='activeShUrl_'+idx, btnId='activeShBtn_'+idx, revokeHtml=isRestrictedView()?'':`<button type="button" class="btn btn-outline btn-sm" style="margin:0;color:var(--loss);border-color:#fca5a5" onclick="revokeShareLink('${esc(s.share_id)}')">${t('sh_revoke')}</button>`;
      return `<div class="share-row"><div style="flex:1;min-width:180px"><div style="font-size:12px;font-weight:800;color:var(--text)">${esc(scTag)} ${esc(s.label)} ${s.show_remark?'📝':''}${s.show_coach_note?'👨‍🏫':''}${s.show_teammates?'🛡️':''}${s.doc_url?'📂':''}</div><input type="text" id="${inpId}" data-coach-allow="1" readonly value="${esc(fullUrl)}" style="font-size:11px;padding:4px 7px;margin-top:4px;background:#fff" /></div><div style="display:flex;gap:5px;flex-shrink:0"><button type="button" id="${btnId}" data-coach-allow="1" class="btn btn-primary btn-sm" style="margin:0" onclick="copyUrlField('${inpId}','${btnId}')">${t('btn_copy')}</button><button type="button" data-coach-allow="1" class="btn btn-sync btn-sm" style="margin:0" onclick="openQrModal('${esc(fullUrl)}','${esc(s.label)}')">📱 QR</button>${revokeHtml}</div></div>`;
    }).join('');
  }
  sec.innerHTML=`<div style="font-size:12px;font-weight:800;color:var(--primary);margin-bottom:6px">${esc(t('st_active_shares'))} (${shares.length})</div>${listHtml}`;
}
function renderSettings(){
  if(IS_SHARE_MODE)return;
  applyModeUi();
  if(IS_OFFLINE){ renderOfflinePanel(); return; }
  switchSettingsQrMode(coachMode?'coach':settingsQrMode); renderActiveShares();
  if(isRestrictedView())return;
  $('apiKeyStatus').textContent=db.hasApiKey?(lang==='en'?'Status: ✅ Gemini API Key set':'狀態：✅ 已設定 Gemini API Key'):(lang==='en'?'Status: ⚠️ API Key not set':'狀態：⚠️ 尚未設定 API Key');
  if(db.folderUrl)$('driveFolderLink').href=db.folderUrl;
  if(db.sheetUrl&&$('openSheetLink')){ $('openSheetLink').href=db.sheetUrl; $('openSheetLink').classList.remove('hidden'); }
  renderSettingsEditOppSelect(); renderMergeSelect('source'); renderMergeSelect('target');
}
function renderSettingsEditOppSelect(){ const sel=$('settingsEditOppSelect'); if(!sel)return; const q=safeStr($('settingsEditOppSearch')?.value).trim().toLowerCase(),prev=sel.value; const list=[...db.opponents].filter(o=>!q||safeStr(o.name).toLowerCase().includes(q)||safeStr(o.club_school).toLowerCase().includes(q)||(o.aliases||[]).some(a=>safeStr(a).toLowerCase().includes(q))).sort((a,b)=>safeStr(a.name).localeCompare(safeStr(b.name))); sel.innerHTML=list.length?list.map(o=>`<option value="${esc(o.opponent_id)}">${esc(getOppStatLabel(o))}</option>`).join(''):'<option value="">--</option>'; if(list.some(o=>o.opponent_id===prev))sel.value=prev; }
function copyUrlField(iid,bid){ if(fencerMode||IS_SHARE_MODE||IS_OFFLINE)return; const inp=$(iid),url=inp?inp.value.trim():''; if(!url)return alert('Deploy Web App first!'); const done=()=>{ const btn=$(bid); if(btn){ const old=btn.textContent; btn.textContent=t('copied'); setTimeout(()=>btn.textContent=old,1600); } }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(()=>{ inp.select(); document.execCommand('copy'); done(); }); else { inp.select(); document.execCommand('copy'); done(); } }
function renderMergeSelect(which){ const isS=which==='source',q=safeStr($(isS?'mergeSrcSearch':'mergeTgtSearch')?.value).trim().toLowerCase(),sel=$(isS?'mergeSource':'mergeTarget'); if(!sel)return; const prev=sel.value,list=[...db.opponents].filter(o=>!q||safeStr(o.name).toLowerCase().includes(q)||safeStr(o.club_school).toLowerCase().includes(q)||(o.aliases||[]).some(a=>safeStr(a).toLowerCase().includes(q))).sort((a,b)=>safeStr(a.name).localeCompare(safeStr(b.name))); sel.innerHTML=list.length?list.map(o=>`<option value="${esc(o.opponent_id)}">${esc(getOppStatLabel(o))}</option>`).join(''):'<option value="">--</option>'; if(list.some(o=>o.opponent_id===prev))sel.value=prev; syncSettingsMergeName(); }
function syncSettingsMergeName(){ const sId=$('mergeSource')?.value,tId=$('mergeTarget')?.value,src=db.opponents.find(o=>o.opponent_id===sId),tgt=db.opponents.find(o=>o.opponent_id===tId); if(!$('mergeCustomName'))return; if(!src||!tgt||sId===tId){ $('mergeCustomName').value=tgt?tgt.name:''; $('settingsMergeQuickBtns').innerHTML=''; syncAllClearButtons(); return; } $('mergeCustomName').value=smartCombineNames(tgt.name,src.name); buildNameQuickBtns('settingsMergeQuickBtns','mergeCustomName',tgt,src); syncAllClearButtons(); }
function saveKey(){ if(guardParentOnly())return; const k=$('apiKeyInput').value.trim(); if(!k)return; showLoading('Saving...'); google.script.run.withSuccessHandler(()=>{ db.hasApiKey=true; $('apiKeyInput').value=''; hideLoading(); renderSettings(); syncAllClearButtons(); alert('✅ API Key Saved!'); }).saveApiKey(k); }
function doMergeOpponents(){ if(guardParentOnly())return; const sId=$('mergeSource').value,tId=$('mergeTarget').value,cn=$('mergeCustomName').value.trim(); if(!sId||!tId||sId===tId||!cn)return alert('Select 2 different opponents!'); if(!confirm(`Merge into "${cn}"?`))return; showLoading('Merging...'); google.script.run.withSuccessHandler(r=>{ db=r; $('mergeSrcSearch').value=''; $('mergeTgtSearch').value=''; hideLoading(); refreshAll(); alert(`✅ Merged into "${cn}"!`); }).withFailureHandler(e=>{ hideLoading(); alert(e.message); }).mergeOpponents(sId,tId,cn); }

function exportJsonBackup(){ if(guardParentOnly())return; const today=new Date().toISOString().slice(0,10); const payload={exported_at:new Date().toISOString(),version:1,hailey:db.hailey||{},hayden:db.hayden||{},opponents:db.opponents||[],shares:db.shares||[]}; const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a'); a.href=url; a.download=`fencing_backup_${today}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000); }
function triggerJsonRestore(){ if(guardParentOnly())return; const inp=$('restoreJsonInput'); if(inp){ inp.value=''; inp.click(); } }
function handleRestoreJsonFile(inp){
  if(guardParentOnly())return; const file=inp.files&&inp.files[0]; if(!file)return; const reader=new FileReader();
  reader.onload=e=>{ inp.value=''; try{ const data=JSON.parse(e.target.result); if(!data||!data.hailey||!Array.isArray(data.hailey.matches)||!data.hayden||!Array.isArray(data.hayden.matches)||!Array.isArray(data.opponents))return alert('❌ Invalid backup JSON!'); if(!confirm(`⚠️ Restore & overwrite cloud data?\nHailey: ${data.hailey.matches.length} | Hayden: ${data.hayden.matches.length}`))return; showLoading('Restoring...'); google.script.run.withSuccessHandler(res=>{ db=res; expandedTourKeys.clear(); expandedBoutIds.clear(); expandedRemarkIds.clear(); expandedTeamLogKeys.clear(); oppBoutToggleState={}; hideLoading(); refreshAll(); alert('✅ Restored!'); }).withFailureHandler(err=>{ hideLoading(); alert(err.message); }).restoreDatabaseFromJson(data); }catch(err){ alert('❌ JSON Error: '+err.message); } };
  reader.readAsText(file,'UTF-8');
}

init();
