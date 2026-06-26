
const M = window.AIR_MODEL;
const LABELS = {month:'ເດືອນ',day:'ວັນ',hour:'ຊົ່ວໂມງ',PM10:'PM10',SO2:'SO2',NO2:'NO2',CO:'CO',O3:'O3',TEMP:'ອຸນຫະພູມ',PRES:'ຄວາມກົດອາກາດ',DEWP:'ຈຸດນ້ຳຄ້າງ',RAIN:'ຝົນ',WSPM:'ຄວາມໄວລົມ'};
const descriptions = {PM10:'ຝຸ່ນລະອອງຂະໜາດໃຫຍ່: ມັກສຳພັນກັບ PM2.5 ສູງ',CO:'ກາຊຄາບອນມອນອກໄຊ: ມັກມາຈາກການເຜົາໄໝ້/ຈະລາຈອນ',NO2:'ກາຊໄນໂຕຣເຈນໄດອອກໄຊ: ສຳພັນກັບມົນລະພິດຈາກຍານພາຫະນະ',SO2:'ກາຊຊູນຟູໄດອອກໄຊ',O3:'ໂອໂຊນ',TEMP:'ອຸນຫະພູມ',PRES:'ຄວາມກົດອາກາດ',DEWP:'ຈຸດນ້ຳຄ້າງ/ຄວາມຊຸ່ມ',RAIN:'ປະລິມານຝົນ',WSPM:'ຄວາມໄວລົມ: ມັກຊ່ວຍພັດກະຈາຍຝຸ່ນ',month:'ເດືອນ',day:'ວັນ',hour:'ຊົ່ວໂມງ'};
const groups = {month:'time',day:'time',hour:'time',PM10:'pollution',SO2:'pollution',NO2:'pollution',CO:'pollution',O3:'pollution',TEMP:'weather',PRES:'weather',DEWP:'weather',RAIN:'weather',WSPM:'weather'};
let values = {}; let selectedScatter = 'PM10';
function $(id){return document.getElementById(id)}
function initNav(){
  const page=document.body.dataset.page; document.querySelectorAll('[data-nav]').forEach(a=>{ if(a.dataset.nav===page) a.classList.add('active'); });
  const btn=document.querySelector('.menu-btn'), nav=document.querySelector('.navlinks'); if(btn&&nav){btn.addEventListener('click',()=>nav.classList.toggle('open'));}
}
function setupTop(){
  if($('rowsCount')) $('rowsCount').textContent=(M.rows/1000).toFixed(1)+'k';
  if($('modelR2')) $('modelR2').textContent=M.extra_metrics.r2.toFixed(3);
  if($('topFactor')) $('topFactor').textContent=M.importances[0].feature;
  if($('dataRows')) $('dataRows').textContent=M.rows.toLocaleString();
  if($('scoreR2')) $('scoreR2').textContent=M.extra_metrics.r2.toFixed(3);
  if($('scoreRMSE')) $('scoreRMSE').textContent=M.extra_metrics.rmse.toFixed(2);
  if($('scoreMAE')) $('scoreMAE').textContent=M.extra_metrics.mae.toFixed(2);
}
function createControls(){
  const wrap=$('controls'); if(!wrap) return;
  wrap.innerHTML='';
  M.features.forEach(f=>{
    const st=M.stats[f]; const min=Math.floor(st.min*10)/10; const max=Math.ceil(st.max*10)/10;
    let step = ['month','day','hour'].includes(f)?1: (f==='RAIN'?0.1:0.5);
    values[f]=Number(st.median.toFixed(2));
    const div=document.createElement('div'); div.className='control'; div.dataset.group=groups[f]||'all';
    div.innerHTML=`<div class="control-top"><label>${LABELS[f]||f}</label><output id="out_${f.replace('.','_')}">${values[f]}</output></div><input data-feature="${f}" type="range" min="${min}" max="${max}" value="${values[f]}" step="${step}"><small>${descriptions[f]||''}</small>`;
    wrap.appendChild(div);
  });
  wrap.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',e=>{const f=e.target.dataset.feature; values[f]=Number(e.target.value); const out=$('out_'+f.replace('.','_')); if(out) out.value=values[f]; updatePrediction();}));
  document.querySelectorAll('.control-tabs button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.control-tabs button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); filterControls(b.dataset.filter); }));
}
function filterControls(g){document.querySelectorAll('.control').forEach(c=>{c.classList.toggle('hidden', !(g==='all'||c.dataset.group===g));});}
function predict(vals){
  const r=M.ridge; let z=r.intercept;
  r.feature_order.forEach((f,i)=>{ let v=Number(vals[f]); if(!Number.isFinite(v)) v=r.imputer_median[i]; const scaled=(v-r.scaler_mean[i])/r.scaler_scale[i]; z += scaled*r.coef[i]; });
  return Math.max(0,z);
}
function cat(pm){
  if(pm<=25) return {t:'ດີ', cls:'good', risk:'ຕ່ຳ', hint:'ອາກາດດີ ເຮັດກິດຈະກຳໄດ້'};
  if(pm<=37) return {t:'ປານກາງ', cls:'moderate', risk:'ປານກາງ', hint:'ກຸ່ມເສີ່ຍຄວນລະວັງ'};
  if(pm<=75) return {t:'ເລີ່ມມີຜົນ', cls:'bad', risk:'ສູງ', hint:'ຫຼຸດເວລາຢູ່ກາງແຈ້ງ'};
  return {t:'ສູງຫຼາຍ', cls:'bad', risk:'ສູງຫຼາຍ', hint:'ໃສ່ໜ້າກາກ ແລະ ຫຼີກເວັ້ນນອກອາຄານ'};
}
function updatePrediction(){
  if(!Object.keys(values).length){M.features.forEach(f=>values[f]=M.stats[f].median);}
  const pm=predict(values); const c=cat(pm);
  ['predictionValue','heroPm'].forEach(id=>{const el=$(id); if(el) el.textContent=pm.toFixed(1);});
  const badge=$('categoryBadge'); if(badge){badge.className='category-badge '+c.cls; badge.textContent=c.t;}
  const tx=$('resultText'); if(tx) tx.textContent=`ຈາກຄ່າທີ່ເລືອກ ໂມເດວຄາດຄະເນວ່າ PM2.5 ປະມານ ${pm.toFixed(1)} µg/m³ ແລະຢູ່ໃນລະດັບ ${c.t}.`;
  if($('riskMain')) $('riskMain').textContent=c.risk;
  if($('healthHint')) $('healthHint').textContent=c.hint;
  if($('heroLevel')) $('heroLevel').textContent=c.t;
  drawGauge('heroGauge',pm); drawGauge('resultGauge',pm);
}
function drawGauge(id,pm){
  const canvas=$(id); if(!canvas) return; const ctx=canvas.getContext('2d'); const w=canvas.width,h=canvas.height; ctx.clearRect(0,0,w,h); const cx=w/2, cy=h/2, r=Math.min(w,h)/2-24;
  ctx.lineWidth=22; ctx.lineCap='round'; ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI*0.78,Math.PI*2.22); ctx.stroke();
  const p=Math.min(pm/150,1); const grad=ctx.createLinearGradient(0,0,w,0); grad.addColorStop(0,'#42d392'); grad.addColorStop(.45,'#ffb86b'); grad.addColorStop(1,'#ff5d73'); ctx.strokeStyle=grad; ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI*0.78,Math.PI*0.78+p*(Math.PI*1.44)); ctx.stroke();
  ctx.globalAlpha=.35; ctx.fillStyle='#ffffff'; for(let i=0;i<22;i++){const a=Math.PI*0.78+i*(Math.PI*1.44/21); const rr=r+20; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,2,0,Math.PI*2); ctx.fill();} ctx.globalAlpha=1;
}
function drawImportance(){
  const canvas=$('importanceCanvas'); if(canvas){const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height; ctx.clearRect(0,0,w,h); const imps=M.importances.slice(0,10); const max=Math.max(...imps.map(x=>x.importance)); const pad=64; ctx.font='800 20px sans-serif'; ctx.fillStyle=getText(); ctx.fillText('Feature Importance (%)',pad,38); imps.forEach((it,i)=>{const y=74+i*42; const bw=(w-pad*2-130)*(it.importance/max); const g=ctx.createLinearGradient(pad,y,w-pad,y); g.addColorStop(0,'#5ce1e6'); g.addColorStop(1,'#8b5cf6'); ctx.fillStyle='rgba(255,255,255,.12)'; roundRect(ctx,pad,y,w-pad*2-130,18,9); ctx.fill(); ctx.fillStyle=g; roundRect(ctx,pad,y,bw,18,9); ctx.fill(); ctx.fillStyle=getText(); ctx.font='800 14px sans-serif'; ctx.fillText(it.feature,10,y+14); ctx.fillText((it.importance*100).toFixed(1)+'%',w-94,y+14);});}
  renderFactorList('factorList',7); renderFactorList('miniFactorList',5);
  if($('factorSummary')){const top=M.importances.slice(0,5).map(x=>x.feature).join(', '); $('factorSummary').textContent=`ຈາກໂມເດວ Extra Trees ປັດໃຈທີ່ຊ່ວຍທຳນາຍ PM2.5 ຫຼາຍສຸດແມ່ນ ${top}. ໂດຍສະເພາະ PM10 ແລະ CO ມີນ້ຳໜັກສູງໃນການຄາດຄະເນ.`;}
}
function renderFactorList(id,n){const list=$(id); if(!list) return; list.innerHTML=''; M.importances.slice(0,n).forEach((it,i)=>{const d=document.createElement('div'); d.className='factor-item'; d.innerHTML=`<div class="factor-row"><span>${i+1}. ${it.feature}</span><b>${(it.importance*100).toFixed(2)}%</b></div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(4,it.importance/M.importances[0].importance*100)}%"></div></div><p class="note">${descriptions[it.feature]||''}</p>`; list.appendChild(d);});}
function drawRelationships(){
  const sampleKeys = M.samples && M.samples.length ? Object.keys(M.samples[0]).filter(k=>k!=='PM25') : ['PM10','CO','NO2','TEMP','WSPM','hour'];
  const preferred = ['PM10','CO','NO2','TEMP','WSPM','hour'];
  const features = preferred.filter(f=>sampleKeys.includes(f));
  if(!features.includes(selectedScatter)) selectedScatter = features[0] || 'PM10';
  const btnWrap=$('scatterButtons'); if(btnWrap){btnWrap.innerHTML=''; features.forEach(f=>{const b=document.createElement('button'); b.textContent=f; if(f===selectedScatter)b.className='active'; b.addEventListener('click',()=>{selectedScatter=f; drawRelationships();}); btnWrap.appendChild(b);});}
  const title=$('scatterTitle'); if(title) title.textContent=`${selectedScatter} ກັບ PM2.5`;
  drawScatter('relationshipScatter', selectedScatter);
  renderCorrelationList();
  if($('relationshipSummary')){const top=M.correlations.slice(0,4).map(x=>`${x.feature} (${x.corr.toFixed(2)})`).join(', '); $('relationshipSummary').textContent=`ຕົວແປທີ່ມີຄວາມສຳພັນກັບ PM2.5 ເດັ່ນສຸດແມ່ນ ${top}. ຄ່າບວກໝາຍເຖິງເມື່ອຕົວແປນັ້ນເພີ່ມ PM2.5 ມັກຈະເພີ່ມຕາມ.`;}
}
function renderCorrelationList(){const list=$('correlationList'); if(!list) return; list.innerHTML=''; const max=Math.max(...M.correlations.map(x=>Math.abs(x.corr))); M.correlations.slice(0,9).forEach((it,i)=>{const d=document.createElement('div'); d.className='corr-item'; const neg=it.corr<0; d.innerHTML=`<div class="corr-row"><span>${i+1}. ${it.feature}</span><b>${it.corr.toFixed(3)}</b></div><div class="bar-track"><div class="bar-fill ${neg?'negative':''}" style="width:${Math.max(4,Math.abs(it.corr)/max*100)}%"></div></div><p class="note">${neg?'ສຳພັນແບບສວນທາງ':'ສຳພັນແບບໄປທາງດຽວກັນ'}</p>`; list.appendChild(d);});}
function drawScatter(id, feature){
  const canvas=$(id); if(!canvas) return; const ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height; ctx.clearRect(0,0,w,h); const pad=52; const pts=M.samples.map(d=>({x:d[feature],y:d.PM25})).filter(d=>Number.isFinite(d.x)&&Number.isFinite(d.y));
  if(!pts.length){
    ctx.fillStyle='rgba(255,255,255,.75)'; ctx.font='700 18px sans-serif'; ctx.textAlign='center';
    ctx.fillText('ບໍ່ມີຂໍ້ມູນສຳລັບການສະແດງກຣາຟນີ້', w/2, h/2); ctx.textAlign='left';
    return;
  }
  const xMax=Math.max(...pts.map(d=>d.x),1), yMax=Math.max(...pts.map(d=>d.y),1); const xMin=Math.min(...pts.map(d=>d.x),0), yMin=0;
  ctx.strokeStyle='rgba(255,255,255,.13)'; ctx.lineWidth=1; for(let i=0;i<6;i++){let x=pad+(w-2*pad)*i/5; ctx.beginPath(); ctx.moveTo(x,pad);ctx.lineTo(x,h-pad);ctx.stroke(); let y=pad+(h-2*pad)*i/5; ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(w-pad,y);ctx.stroke();}
  ctx.fillStyle=getText(); ctx.font='900 16px sans-serif'; ctx.fillText(`${feature} vs PM2.5`,pad,28); ctx.font='12px sans-serif'; ctx.fillText(feature,w-pad-34,h-12); ctx.save(); ctx.translate(18,pad+80); ctx.rotate(-Math.PI/2); ctx.fillText('PM2.5',0,0); ctx.restore();
  const grad=ctx.createLinearGradient(pad,pad,w-pad,h-pad); grad.addColorStop(0,'#5ce1e6'); grad.addColorStop(1,'#ff5d73'); ctx.fillStyle=grad; pts.forEach(d=>{const x=pad+((d.x-xMin)/(xMax-xMin || 1))*(w-2*pad); const y=h-pad-((d.y-yMin)/(yMax-yMin || 1))*(h-2*pad); ctx.globalAlpha=.5; ctx.beginPath(); ctx.arc(x,y,2.6,0,Math.PI*2); ctx.fill();}); ctx.globalAlpha=1;
  const n=pts.length, mx=pts.reduce((a,b)=>a+b.x,0)/n, my=pts.reduce((a,b)=>a+b.y,0)/n; const num=pts.reduce((a,b)=>a+(b.x-mx)*(b.y-my),0); const den=pts.reduce((a,b)=>a+(b.x-mx)*(b.x-mx),0)||1; const slope=num/den, intercept=my-slope*mx; const y1=slope*xMin+intercept, y2=slope*xMax+intercept; ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=2; ctx.setLineDash([8,7]); ctx.beginPath(); ctx.moveTo(pad, h-pad-((y1-yMin)/(yMax-yMin || 1))*(h-2*pad)); ctx.lineTo(w-pad, h-pad-((y2-yMin)/(yMax-yMin || 1))*(h-2*pad)); ctx.stroke(); ctx.setLineDash([]);
}
function renderDataTables(){
  if($('columnsTable')){const rows=M.columns_lao.map(x=>`<tr><td><b>${x.column}</b></td><td>${x.lao}</td><td>${x.meaning}</td></tr>`).join(''); $('columnsTable').innerHTML=`<thead><tr><th>Column</th><th>ພາສາລາວ</th><th>ຄວາມໝາຍ</th></tr></thead><tbody>${rows}</tbody>`;}
  if($('sampleTable')){const cols=['month','day','hour','PM25','PM10','CO','NO2','TEMP','WSPM']; const head=cols.map(c=>`<th>${c}</th>`).join(''); const rows=M.table_samples.map(r=>`<tr>${cols.map(c=>`<td>${Number(r[c]).toLocaleString(undefined,{maximumFractionDigits:1})}</td>`).join('')}</tr>`).join(''); $('sampleTable').innerHTML=`<thead><tr>${head}</tr></thead><tbody>${rows}</tbody>`;}
  if($('pmSummary')){const s=M.pm25_summary; const labels={count:'ຈຳນວນ',mean:'ຄ່າສະເລ່ຍ',std:'ສ່ວນບ່ຽງເບນ',min:'ຕ່ຳສຸດ','25%':'Q1','50%':'ຄ່າກາງ','75%':'Q3',max:'ສູງສຸດ'}; $('pmSummary').innerHTML=Object.keys(labels).map(k=>`<div class="summary-row"><span>${labels[k]}</span><b>${Number(s[k]).toLocaleString(undefined,{maximumFractionDigits:2})}</b></div>`).join('');}
}
function getText(){return getComputedStyle(document.documentElement).getPropertyValue('--text').trim()||'#fff'}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
window.addEventListener('load',()=>{initNav();setupTop();createControls();drawImportance();drawRelationships();renderDataTables();updatePrediction();});
window.addEventListener('resize',()=>{drawImportance();drawRelationships();updatePrediction();});
