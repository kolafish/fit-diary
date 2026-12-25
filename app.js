
'use strict';
const iconPaths = {
  home:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 5h2"/>',
  stats:'<path d="M4 20h17M6 16v-4m6 4V5m6 11V9"/>',
  dumbbell:'<g transform="rotate(-34 12 12)"><path d="M8 12h8M2 10v4m20-4v4"/><rect x="4" y="6" width="4" height="12" rx="1.7"/><rect x="16" y="6" width="4" height="12" rx="1.7"/></g>',
  mat:'<path d="M6 16 15 5a3.1 3.1 0 0 1 4.7 4l-5 6h5l-4 5H6a3.5 3.5 0 0 1 0-7c2 0 3.6 1.5 3.6 3.4 0 1.3-.8 2.1-1.7 2.1"/>',
  heart:'<path d="M20 5c-2.8-2.5-6-.9-8 1.3C10 4 6.4 2.8 4 5c-2.9 2.7-1.7 6.2.3 8.4L12 21l7.7-7.8C22.4 10.2 22.2 7 20 5Z"/><path d="M4 11h4l2-3 3 7 2-4h5"/>',
  book:'<path d="M4 4h12a3 3 0 0 1 3 3v14H6a2 2 0 0 1-2-2V4Zm0 13h15M8 4v13"/>',
  check:'<path d="m5 12 4 4L19 6"/>', play:'<path d="m8 4 12 8-12 8Z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',
  stack:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-8 10 8 4 8-4m-16 5 8 4 8-4"/>',
  leaf:'<path d="M20 3c0 9-2 14-8 15-4 1-7-1-7-5 0-5 5-8 15-10ZM3 21 15 9"/>',
  stretch:'<circle cx="12" cy="6" r="2.5"/><path d="M3 5q2 7 9 7t9-7M12 12v4m-6 5 6-5 6 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  edit:'<path d="m4 15 11-11 5 5L9 20l-6 1 1-6Zm9-9 5 5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  picture:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="8" r="1"/><path d="m4 17 5-5 3 3 3-5 6 7"/>'
};
const icon = (key,size=20)=>`<svg aria-hidden="true" class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${iconPaths[key]}</svg>`;
const cats = [
  {id:'upper',name:'上肢训练',desc:'站姿哑铃 · 肩臂与全身',hint:'站稳，给两臂和头顶留出空间。火箭推举包含负重下蹲，出现膝痛就停下。',icon:'dumbbell',theme:'rose',list:window.UPPER,archived:window.ARCHIVED_UPPER},
  {id:'core',name:'腰腹臀腿训练',desc:'椅上徒手 · 核心与下肢',hint:'选稳固、无轮的椅子，椅前和两侧留出抬腿的空间。动作引起膝痛时停下。',icon:'mat',theme:'green',list:window.CORE,archived:window.ARCHIVED_CORE},
  {id:'back',name:'腰背徒手训练',desc:'坐姿与靠墙 · 腰背控制',hint:'坐姿用无轮稳固的椅子，站姿背靠牢固墙面，双脚踩稳。出现疼痛就停下。',icon:'leaf',theme:'lilac',list:window.BACK},
  {id:'knee',name:'膝盖恢复',desc:'分阶段练习 · 膝关节稳定',icon:'heart',theme:'blue',list:window.KNEE},
  {id:'stretch',name:'坐姿拉伸',desc:'放松肩颈与背部',hint:'坐在稳固、无轮的椅子上。缓慢拉伸，有轻微牵拉感即可。疼痛时停下。',icon:'stretch',theme:'amber',list:window.STRETCH}
];
const catBy=id=>cats.find(c=>c.id===id);
const byId=new Map(cats.flatMap(c=>c.list.concat(c.archived || []).map(e=>[e.id,{...e,cat:c}])));
const main=document.querySelector('#main'), picker=document.querySelector('#picker');
const pad=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const date=s=>new Date(s+'T12:00:00');
const today=()=>key(new Date());
const shift=(s,n)=>{const d=date(s);d.setDate(d.getDate()+n);return key(d)};
const week=s=>{const first=shift(s,-((date(s).getDay()+6)%7));return Array.from({length:7},(_,i)=>shift(first,i))};
const weekNames=['日','一','二','三','四','五','六'];
const short=s=>`${date(s).getMonth()+1}月${date(s).getDate()}日`;
const long=s=>`${date(s).getFullYear()}年${short(s)} · 星期${weekNames[date(s).getDay()]}`;
const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s||'') && key(date(s))===s;
const prefix='lianji-v1/';
const recordKey=(day,id)=>prefix+day+'/'+id;
let storageWarning=false;
function raw(day,id){try{const key=recordKey(day,id);return window.lianji?window.lianji.read(key):localStorage.getItem(key)}catch{storageWarning=true;return null}}
function values(day,id){try{const a=JSON.parse(raw(day,id));return Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>0&&x<=999):[]}catch{return []}}
function summary(day){
  const items=[...byId.keys()].map(id=>({e:byId.get(id),v:values(day,id)})).filter(x=>x.v.length);
  return {items,sets:items.reduce((n,x)=>n+x.v.length,0),moves:items.length};
}
let route={}, draft=[], base='', dirty=false, media='image', toastTimer;
const url=(...args)=>'#/'+args.map(encodeURIComponent).join('/');
const tabs=[['home','训练台'],['calendar','训练日历'],['stats','训练统计']];
const nav=()=>tabs.map(([k,n])=>`<a href="${url(k)}" ${((['category','exercise'].includes(route.page)?'home':route.page)===k)?'class="active" aria-current="page"':''}>${icon(k,19)}<span>${n}</span></a>`).join('');
function layout(){
  const backup=!window.lianji && route.page==='home'
    ? `<button class="text-link" data-backup>${icon('book',17)}记录管理</button>` : '';
  document.querySelector('#top').innerHTML=`<div class="header-inner"><a class="brand" href="#/home"><img src="assets/icon.svg" alt=""><span>打卡啦</span><small>fit diary</small></a><nav aria-label="主要导航">${nav()}</nav>${backup}</div>`;
  document.querySelector('#mobile-nav').innerHTML=nav();
}
function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
function offlineState(message){
  const label=picker.querySelector('[data-offline]');
  if(label)label.textContent=message;
}
function showBackup(){
  const installed=navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const onPhone=/iPhone|iPad|iPod/.test(navigator.userAgent);
  const guide=onPhone && !installed
    ? '<p class="hint">在 Safari 的“共享”菜单中选“添加到主屏幕”。请从主屏幕打开后再导入，两处记录各自保存。</p>' : '';
  picker.innerHTML=`<div class="dialog-head"><h2>记录管理</h2><button class="icon-btn" data-close aria-label="关闭">${icon('close')}</button></div>
    <div class="backup-body">
      <p>打卡记录只保存在${installed?'这个主屏幕 App':'当前浏览器'}中。清除数据或换设备前，请先导出备份。</p>
      ${guide}
      <div class="backup-actions">
        <button class="secondary" data-export>导出备份</button>
        <button class="primary" data-import>导入备份</button>
        <input type="file" accept=".json,application/json" hidden>
      </div>
      <p class="sub">选择打卡啦的 JSON 文件，只补充缺少的记录。遇到冲突将取消整次导入。</p>
      <p role="status" class="backup-result"></p>
      <small data-offline></small>
    </div>`;
  const file=picker.querySelector('input[type=file]');
  const result=picker.querySelector('.backup-result');
  picker.querySelector('[data-export]').onclick=()=>{
    try{
      const json=window.diaryBackup.exportRecords(localStorage);
      if(!Object.keys(JSON.parse(json).records).length){result.textContent='当前没有可导出的记录。';return}
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      link.download=`fit-diary-${today()}.json`;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      result.textContent='请将备份保存到自己的设备上。';
    }catch{result.textContent='导出失败，请检查本地记录和存储权限。'}
  };
  picker.querySelector('[data-import]').onclick=()=>file.click();
  file.onchange=async()=>{
    const selected=file.files[0];
    if(!selected)return;
    file.value='';
    try{
      const json=await selected.text();
      if(!picker.open || !file.isConnected)return;
      const {added,skipped}=window.diaryBackup.importRecords(localStorage,json);
      result.textContent=`已导入 ${added} 条记录，跳过 ${skipped} 条重复记录。`;
      if(added)render();
    }catch(error){
      result.textContent=error instanceof DOMException?'读取或保存失败，请检查文件和可用空间。':error.message;
    }
  };
  offlineState(offlineMessage);
  picker.showModal();
}
function card(c,day){
 return `<a class="plan ${c.theme}" href="${url('category',c.id,day)}"><div class="plan-photo"><img src="assets/photos/${c.id}.webp" alt=""><span class="count">${icon('stack',14)} ${c.list.length} 个动作</span></div><div class="plan-caption"><span class="plan-icon">${icon(c.icon,23)}</span><div><h3>${c.name}</h3><p>${c.desc}</p></div></div></a>`;
}
function openPicker(day){
  picker.innerHTML=`<div class="dialog-head"><div><small>${short(day)}</small><h2>选择训练计划</h2></div><button class="icon-btn" data-close aria-label="关闭">${icon('close')}</button></div><div class="choose-list">${cats.map(c=>`<a href="${url('category',c.id,day)}" class="${c.theme}"><span class="plan-icon">${icon(c.icon)}</span><span><b>${c.name}</b><small>${c.desc}</small></span>${icon('right',16)}</a>`).join('')}</div>`;
  picker.showModal();
}
function weekstrip(days,chosen){
 return `<div class="weekstrip">${days.map(s=>{const done=summary(s).sets>0;return `<a href="${url('calendar',s)}" class="weekcell ${s===chosen?'selected':''} ${done?'done':''}" aria-label="${long(s)}，${done?'已打卡':'无记录'}"><span>周${weekNames[date(s).getDay()]}</span><b>${date(s).getDate()}</b><i>${done?icon('check',11):''}</i></a>`}).join('')}</div>`;
}
function home(){
  const d=today(), sum=summary(d), days=week(d), active=days.filter(s=>summary(s).sets).length;
  return `<section class="hero"><div class="hero-content"><div class="hero-date">${icon('calendar',16)} ${long(d)}</div><h1>今天的训练<span>。</span></h1><p>${sum.sets?`今天已完成 <b>${sum.moves} 个动作 · ${sum.sets} 组</b>`:'选一个计划，开始今天的练习。'}</p><button class="primary" data-pick="${d}">${icon('plus',18)} 记录训练</button></div></section>
  <section class="section"><div class="section-head"><h2>我的训练计划</h2><span class="muted">${cats.length} 个计划</span></div><div class="plans">${cats.map(c=>card(c,d)).join('')}</div></section>
  <section class="section week-panel"><div class="section-head"><h2>${icon('calendar',21)} 本周打卡</h2><a class="text-link" href="${url('calendar',d)}">查看日历</a></div><div class="week-content"><div class="week-count"><strong>${active}<small> 天</small></strong><span>本周已训练</span></div>${weekstrip(days,d)}</div></section>`;
}
function back(href,name){return `<a class="back" href="${href}">${icon('left',21)}${name}</a>`}
function dose(e){
 if(!e.reps && e.unit.startsWith('秒'))return '保持时长（'+e.unit+'）';
 return e.reps ? e.sets+' 组 × '+e.reps+' '+e.unit : '按实际完成量记录（'+e.unit+'）';
}
function itemRow(e,c,d){const n=values(d,e.id).length;return `<a class="move-row" href="${url('exercise',e.id,d)}"><img src="${e.image}" alt="" loading="lazy"><div class="grow"><h3>${e.name}</h3><p>${e.area} · ${dose(e)}</p></div><span class="row-state ${n?'recorded':''}">${n?'已记 '+n+' 组':'记录'}</span>${icon('right',15)}</a>`}
function category(c,d){
 const section=(title,arr)=>`<section class="section"><h2 class="list-title">${title}</h2><div class="list-card">${arr.map(e=>itemRow(e,c,d)).join('')}</div></section>`;
 return `${back(url('calendar',d),'查看当日记录')}<div class="category-banner ${c.theme}"><div><span class="plan-icon">${icon(c.icon,25)}</span><h1>${c.name}</h1><p>${c.desc} · ${c.list.length} 个动作</p></div><img src="assets/photos/${c.id}.webp" alt=""></div>
 <div class="date-line">${icon('calendar',17)} 记录日期 <b>${long(d)}</b></div>
 ${c.id==='knee'?`<aside class="note">${icon('info')}<div><b>开始前，先确认恢复阶段</b><p>如果转动膝盖时疼痛，先暂停高强度运动，预约运动医学评估。走路、上下楼和屈伸基本无痛，并获医生或康复师同意后，再开始基础动作。</p><p>基础训练无痛且再次评估通过后，再尝试进阶动作。出现原来的疼痛就停下。明显肿胀、卡锁、打软腿或无法负重时，及时就医。</p></div></aside>${section('基础恢复',c.list.filter(e=>e.stage===2))}${section('进阶力量',c.list.filter(e=>e.stage===3))}`:
 `<p class="hint">${icon('info',17)} ${c.hint}</p>${section('选择动作',c.list)}`}`;
}
function daylog(d){
 const s=summary(d);
 return `<section class="section"><div class="section-head"><div><h2>${short(d)}的记录</h2><p class="sub">${s.moves} 个动作 · ${s.sets} 组${s.sets?' · 已打卡':''}</p></div>${d<=today()?`<button class="secondary" data-pick="${d}">${icon('plus',16)} 记训练</button>`:''}</div>${s.moves?`<div class="list-card">${s.items.map(({e,v})=>`<a class="log-row ${e.cat.theme}" href="${url('exercise',e.id,d)}"><span class="plan-icon">${icon(e.cat.icon)}</span><div class="grow"><h3>${e.name}</h3><p>${v.join(' / ')} ${e.unit}</p></div><b>${v.length} 组</b>${icon('right',16)}</a>`).join('')}</div>`:`<div class="empty">${icon('book',29)}<b>${d>today()?'这一天还没到':'这一天还没有训练记录'}</b><span>${d>today()?'可以查看其他日期的训练记录。':'保存第一组训练后，这里就会留下打卡。'}</span></div>`}</section>`;
}
function monthStart(d,n){const a=date(d);a.setDate(1);a.setMonth(a.getMonth()+n);return key(a)}
function calendar(d){
 const first=monthStart(d,0),off=(date(first).getDay()+6)%7;
 const count=date(shift(monthStart(d,1),-1)).getDate();
 const cells=Array.from({length:Math.ceil((count+off)/7)*7},(_,i)=>{const s=shift(first,i-off);
 return `<a href="${url('calendar',s)}" aria-label="${long(s)}${summary(s).sets?' 已打卡':''}" class="cal-day ${s.slice(0,7)!==d.slice(0,7)?'outside':''} ${s===d?'chosen':''} ${s===today()?'today':''}"><span>${date(s).getDate()}</span>${summary(s).sets?'<i></i>':''}</a>`}).join('');
 return `<div class="page-head"><h1>训练日历</h1><p>按日期查看和补记每一组练习。</p></div><section class="panel"><div class="section-head"><h2>${date(d).getFullYear()} 年 ${date(d).getMonth()+1} 月</h2><div class="controls"><a class="icon-btn" aria-label="上个月" href="${url('calendar',monthStart(d,-1))}">${icon('left')}</a><a class="pill-link" href="${url('calendar',today())}">今天</a><a class="icon-btn" aria-label="下个月" href="${url('calendar',monthStart(d,1))}">${icon('right')}</a></div></div><div class="calendar-grid">${['一','二','三','四','五','六','日'].map(n=>`<span class="weekday">周${n}</span>`).join('')}${cells}</div></section>${daylog(d)}`;
}
function stats(d){
 const days=week(d), sums=days.map(summary), all=sums.flatMap(s=>s.items), sets=all.reduce((n,x)=>n+x.v.length,0), peak=Math.max(1,...sums.map(s=>s.sets));
 const totalMoves=all.length;
 return `<div class="page-head"><h1>训练统计</h1><p>看看这一周，每一天练了多少。</p></div><section class="panel"><div class="section-head"><div><span class="muted">${date(d).getFullYear()} 年 · 每周汇总</span><h2>${short(days[0])} — ${short(days[6])}</h2></div><div class="controls"><a href="${url('stats',shift(d,-7))}" class="icon-btn" aria-label="上一周">${icon('left')}</a><a href="${url('stats',today())}" class="pill-link">本周</a><a href="${url('stats',shift(d,7))}" class="icon-btn" aria-label="下一周">${icon('right')}</a></div></div><div class="totals">${[[sums.filter(s=>s.sets).length,'打卡天数','天'],[totalMoves,'动作完成数','项次'],[sets,'训练总组数','组']].map(([n,label,u])=>`<div><span>${label}</span><strong>${n}<small>${u}</small></strong></div>`).join('')}</div><h3 class="chart-title">每日完成组数</h3><div class="chart">${days.map((s,i)=>`<a href="${url('stats',s)}" aria-label="${short(s)}，${sums[i].sets}组" class="${s===d?'chosen':''}"><b>${sums[i].sets}</b><div class="track"><i style="height:${100*sums[i].sets/peak}%"></i></div><span>周${weekNames[date(s).getDay()]}</span><small>${date(s).getDate()}日</small></a>`).join('')}</div></section>${daylog(d)}`;
}
function mediaMarkup(e){
 if(media==='image'||!e.video)return `<img class="demo" src="${e.image}" alt="${e.name}的准备姿势与动作示意">`;
 if(e.video.startsWith('assets/'))return `<div class="player"><video class="routine-video" controls playsinline loop preload="metadata" aria-label="${e.name}动态示范" src="${e.video}"></video></div>`;
 const v=new URL(e.video,location.href), id=v.hostname==='youtu.be'?v.pathname.slice(1):v.searchParams.get('v')||v.pathname.match(/\/(?:embed|shorts)\/([^/]+)/)?.[1];
 let embed='';
 if(id && /^[\w-]+$/.test(id))embed='https://www.youtube-nocookie.com/embed/'+id;
 else if(v.hostname.includes('vimeo.com')&&/\/\d+\/?$/.test(v.pathname))embed='https://player.vimeo.com/video/'+v.pathname.split('/').filter(Boolean).pop();
 const player=embed?`<iframe src="${embed}" title="${e.name}视频示范" allow="fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`:/\.(mp4|webm)($|\?)/i.test(e.video)?`<video controls playsinline src="${e.video}"></video>`:'';
 return `<div class="player">${player}<a class="source-link" href="${e.video}" target="_blank" rel="noopener">在来源网站观看视频</a></div>`;
}
function draftRows(e){
 return draft.map((n,i)=>`<div class="set-row"><label for="v${i}">第 ${i+1} 组</label><div class="qty"><button aria-label="减少第 ${i+1} 组数量" data-step="-1" data-i="${i}" ${Number(n)<=1?'disabled':''}>${icon('minus',16)}</button><input id="v${i}" aria-label="第 ${i+1} 组数量" type="number" min="1" max="999" step="1" inputmode="numeric" data-val="${i}" value="${n}"><button aria-label="增加第 ${i+1} 组数量" data-step="1" data-i="${i}" ${Number(n)>=999?'disabled':''}>${icon('plus',16)}</button></div><span>${e.unit}</span><button class="delete" aria-label="移除第 ${i+1} 组" data-del="${i}">${icon('trash',17)}</button></div>`).join('');
}
function exercise(e,d){
 return `${back(url('category',e.cat.id,d),'返回'+e.cat.name)}<div class="page-head compact">${e.stage?`<div class="eyebrow ${e.cat.theme}">${icon(e.cat.icon,17)} ${e.stage===2?'基础恢复':'进阶力量'}</div>`:''}<h1>${e.name}</h1><p>${e.area} · ${e.reps?'参考 ':''}${dose(e)}${e.hold?' · 每次保持 '+e.hold+' 秒':''}</p></div>
 ${e.stage?`<p class="hint">${icon('info',17)} ${e.stage===2?'走路、上下楼与屈伸基本无痛，并经医生或康复师同意后开始。':'仅在基础训练无痛、并经运动医学或康复师评估后进行。'}</p>`:''}
 <div class="detail-grid"><section class="panel demonstration"><div class="section-head"><h2>动作示范</h2>${e.video?`<div class="switch"><button data-media="image" aria-pressed="${media==='image'}" class="${media==='image'?'on':''}">图解</button><button data-media="video" aria-pressed="${media==='video'}" class="${media==='video'?'on':''}">${icon('play',13)} 视频</button></div>`:''}</div><div id="media">${mediaMarkup(e)}</div><ol class="steps">${e.steps.map(s=>`<li>${s}</li>`).join('')}</ol><p class="hint">${icon('info',17)} ${e.note}</p>${e.source?`<a class="source-link" href="${e.source}" target="_blank" rel="noopener">查看动作来源</a>`:''}</section>
 <section class="panel recorder"><div class="section-head"><h2>记录完成组数</h2>${icon('edit',20)}</div><p class="sub">${long(d)}</p><div id="rows">${draftRows(e)}</div><button class="add-set" data-add>${icon('plus',17)} 添加一组</button><button class="primary save" data-save>${icon('check',17)} 保存当日记录</button><small class="local-note">${window.lianji?'记录保存在这台 iPhone 的打卡啦 App 中。':'记录保存在当前设备的浏览器中。'}</small></section></div>`;
}
function render(){
 const parts=location.hash.slice(1).split('/').filter(Boolean),page=parts[0]||'home', arg=parts[1];
 const dArg=['category','exercise'].includes(page)?parts[2]:parts[1],d=valid(dArg)?dArg:today();
 route={page,id:arg,day:d};dirty=false;media='image';
 let html;
 if(page==='category'&&catBy(arg)&&d<=today())html=category(catBy(arg),d);
 else if(page==='exercise'&&byId.has(arg)&&d<=today()){
 const e=byId.get(arg);base=raw(d,arg); draft=values(d,arg);if(!draft.length)draft=[Number.parseInt(e.reps,10)||''];html=exercise(e,d);
 }else if(page==='calendar')html=calendar(d);
 else if(page==='stats')html=stats(d);
 else{route.page='home';html=home()}
 layout();main.className='view-'+route.page;main.innerHTML=html;document.title=(main.querySelector('h1')?.innerText||'训练台')+' · 打卡啦';
 if(storageWarning)toast('浏览器存储不可用，请在普通浏览窗口打开。');
}
function updateRows(){document.querySelector('#rows').innerHTML=draftRows(byId.get(route.id));dirty=true}
async function save(){
 if(draft.some(n=>!Number.isInteger(Number(n))||Number(n)<1||Number(n)>999)){toast('每组请输入 1 至 999 的整数');return}
 if(raw(route.day,route.id)!==base){toast('此记录已在其他页面更新，请刷新后重新编辑');return}
 try{
 const k=recordKey(route.day,route.id), value=draft.length?JSON.stringify(draft.map(Number)):null;
 if(window.lianji)await window.lianji.write(k,value);
 else if(value!==null)localStorage.setItem(k,value);
 else localStorage.removeItem(k);
 }catch{toast('保存失败，请检查设备存储后重试');return}
 dirty=false;toast(draft.length?'已保存，当日打卡已更新':'已移除这个动作的记录');location.hash=url('calendar',route.day);
}
let lastHash=location.hash;
function abandon(){return !dirty||confirm('离开会舍弃这次未保存的修改，继续离开吗？')}
window.addEventListener('hashchange',()=>{
 if(!abandon()){history.replaceState(null,'',location.pathname+location.search+(lastHash||'#/home'));return}
 lastHash=location.hash;if(picker.open)picker.close();render();window.scrollTo(0,0);main.focus({preventScroll:true});
});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
window.addEventListener('pageshow',e=>{if(e.persisted&&!dirty)render()});
window.addEventListener('storage',e=>{if(!dirty&&(e.key===null||e.key.startsWith(prefix)))render()});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-pick'))openPicker(b.dataset.pick);
 else if(b.hasAttribute('data-backup'))showBackup();
 else if(b.hasAttribute('data-close'))picker.close();
 else if(b.dataset.media==='video' && window.lianji && !byId.get(route.id).video.startsWith('assets/')){window.lianji.showVideo(byId.get(route.id).video)}
 else if(b.dataset.media){media=b.dataset.media;document.querySelector('#media').innerHTML=mediaMarkup(byId.get(route.id));document.querySelectorAll('[data-media]').forEach(x=>{const selected=x.dataset.media===media;x.classList.toggle('on',selected);x.setAttribute('aria-pressed',String(selected))})}
 else if(b.hasAttribute('data-add')){draft.push(Number(draft.at(-1))||parseInt(byId.get(route.id).reps)||'');updateRows()}
 else if(b.hasAttribute('data-del')){draft.splice(Number(b.dataset.del),1);updateRows()}
 else if(b.dataset.step){const i=Number(b.dataset.i);draft[i]=Math.max(1,Math.min(999,(Number(draft[i])||0)+Number(b.dataset.step)));updateRows()}
 else if(b.hasAttribute('data-save'))save();
});
document.addEventListener('input',ev=>{const t=ev.target;if(t.hasAttribute('data-val')){draft[Number(t.dataset.val)]=t.value;dirty=true;const buttons=t.parentElement.querySelectorAll('button');buttons[0].disabled=Number(t.value)<=1;buttons[1].disabled=Number(t.value)>=999}});
picker.addEventListener('click',e=>{if(e.target===picker)picker.close()});
let offlineMessage='离线功能暂不可用。';
if(!window.lianji && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator){
  offlineMessage='正在准备离线内容…';
  const updateOffline=message=>{offlineMessage=message;offlineState(message)};
  navigator.serviceWorker.register('./sw.js').then(registration=>{
    const worker=registration.installing;
    if(worker)worker.addEventListener('statechange',()=>{
      if(worker.state==='redundant' && !registration.active)updateOffline('离线内容未下载完成，请联网后刷新。');
    });
    return navigator.serviceWorker.ready;
  }).then(()=>updateOffline('训练计划、图解和随包视频已可离线使用。'))
    .catch(()=>updateOffline('离线内容未下载完成，请联网后刷新。'));
}
render();
