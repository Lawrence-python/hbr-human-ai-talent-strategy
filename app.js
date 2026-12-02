/* ===== Deck engine & slide interactions ===== */
const CHAPTERS={1:'開場與小組介紹',2:'故事一：消失的新人',3:'HBR原文導讀與管理問題',4:'作者解方與國際案例',5:'故事二：2031，誰來接班？',6:'悠遊卡企業實務與人機協作',7:'競爭策略、決策與落地'};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const SVGNS='http://www.w3.org/2000/svg';
function S(p,tag,a={},txt){const e=document.createElementNS(SVGNS,tag);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;if(p)p.appendChild(e);return e;}
function wrapText(p,x,y,str,size,maxChars,o={}){const lines=[];let cur='';for(const ch of str){cur+=ch;if(cur.length>=maxChars){lines.push(cur);cur='';}}if(cur)lines.push(cur);lines.forEach((l,i)=>S(p,'text',{x,y:y+i*size*1.4,'font-size':size,fill:o.fill||'#302B27','text-anchor':o.anchor||'middle','font-weight':o.weight||500,'font-family':'"Noto Sans TC","Noto Sans CJK TC",sans-serif'},l));return lines.length;}

const DECK={i:0,slides:[],stories:{},t0:null,
 init(){
  this.slides=$$('#stage .slide');this.stage=$('#stage');
  this.slides.forEach((s,i)=>{s.dataset.n=i+1;});
  $$('.src').forEach(b=>{const d=SOURCES[b.dataset.src];if(!d)return;b.dataset.type=d.t;b.innerHTML=`<i>${d.t}</i>${d.label}`;b.title=TYPES[d.t]+'｜點擊查看來源';b.onclick=e=>{e.stopPropagation();this.pop(b.dataset.src,b);};});
  $$('[data-pop]').forEach(c=>c.addEventListener('click',()=>this.pop(c.dataset.pop,c)));
  document.addEventListener('click',e=>{if(!e.target.closest('#pop')&&!e.target.closest('[data-pop]')&&!e.target.closest('.src'))$('#pop').classList.remove('show');});
  $$('.slide.story').forEach(s=>{const def=s.dataset.story==='s1'?STORY1:STORY2;this.stories[s.dataset.n]=new Story(s,def);});
  this.buildUI();this.fit();window.addEventListener('resize',()=>this.fit());
  this.keys();this.touch();
  Object.keys(INIT).forEach(id=>{const el=document.getElementById(id);if(el)try{INIT[id](el);}catch(err){console.error(id,err);}});
  $$('[data-act]').forEach(b=>b.addEventListener('click',()=>ACT[b.dataset.act]&&ACT[b.dataset.act](b)));
  const h=parseInt((location.hash.match(/\d+/)||[1])[0]);this.go(isNaN(h)?0:h-1,true);
  window.addEventListener('hashchange',()=>{const n=parseInt((location.hash.match(/\d+/)||[0])[0]);if(n&&n-1!==this.i)this.go(n-1);});
 },
 fit(){const w=innerWidth,h=innerHeight;const s=Math.min(w/1920,h/1080);this.stage.style.transform=`scale(${s})`;this.scale=s;},
 go(n,first){n=Math.max(0,Math.min(this.slides.length-1,n));const prev=this.slides[this.i];
  if(!first&&this.stories[this.i+1])this.stories[this.i+1].leave();
  if(prev)prev.classList.remove('active');this.i=n;const s=this.slides[n];s.classList.add('active');
  if(this.stories[n+1])this.stories[n+1].enter();
  const id=s.id;if(id&&ENTER[id])ENTER[id](s);
  history.replaceState(null,'','#/'+(n+1));$('#pgnum').textContent=`${n+1} / ${this.slides.length}`;$('#bar').style.width=((n+1)/this.slides.length*100)+'%';$('#chsel').value=s.dataset.ch;
  $('#pop').classList.remove('show');if(this.t0===null&&!first)this.t0=Date.now();this.renderNotes();},
 next(){this.go(this.i+1);},prev(){this.go(this.i-1);},
 buildUI(){
  const ui=document.createElement('div');ui.id='ui';ui.innerHTML=`<button id="bPrev" title="上一頁 ←">◀</button><span class="pgnum" id="pgnum"></span><button id="bNext" title="下一頁 →">▶</button>
   <select id="chsel" title="章節導航">${Object.entries(CHAPTERS).map(([k,v])=>`<option value="${k}">${k}｜${v}</option>`).join('')}</select>
   <button id="bOv" title="縮圖總覽 O">總覽</button><button id="bSrc" title="資料來源">來源</button><button id="bNotes" title="講者備註 N">備註</button><button id="bMute" title="靜音 M">🔊</button><button id="bRm" title="降低動畫">動畫：標準</button><button id="bFs" title="全螢幕 F">⛶</button>`;
  document.body.appendChild(ui);const bar=document.createElement('div');bar.id='bar';document.body.appendChild(bar);
  $('#bPrev').onclick=()=>this.prev();$('#bNext').onclick=()=>this.next();
  $('#chsel').onchange=e=>{const idx=this.slides.findIndex(s=>s.dataset.ch===e.target.value);this.go(idx);};
  $('#bOv').onclick=()=>this.overview();$('#bSrc').onclick=()=>this.sources();$('#bNotes').onclick=()=>this.toggleNotes();$('#bMute').onclick=()=>this.toggleMute();$('#bFs').onclick=()=>this.fullscreen();
  $('#bRm').onclick=()=>{document.body.classList.toggle('reduced');const r=document.body.classList.contains('reduced');$('#bRm').textContent='動畫：'+(r?'降低':'標準');$$('.story .layer').forEach(l=>{if(r)l.removeAttribute('filter');else l.setAttribute('filter',`url(#fRough${l.closest('.story').dataset.story==='s1'?'story1':'story2'})`);});};
  let t;const show=()=>{ui.classList.remove('hide');clearTimeout(t);t=setTimeout(()=>ui.classList.add('hide'),2600);};document.addEventListener('mousemove',show);show();
  const notes=document.createElement('div');notes.id='notes';document.body.appendChild(notes);
 },
 keys(){document.addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='SELECT'||tg.tagName==='TEXTAREA'||tg.isContentEditable))return;
  const k=e.key;const st=this.stories[this.i+1];
  if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();this.next();}
  else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();this.prev();}
  else if(k==='Home'){this.go(0);}else if(k==='End'){this.go(this.slides.length-1);}
  else if(k==='f'||k==='F'){this.fullscreen();}
  else if(k==='m'||k==='M'){this.toggleMute();}
  else if(k==='n'||k==='N'){this.toggleNotes();}
  else if(k==='o'||k==='O'){this.overview();}
  else if(k===' '){if(st){e.preventDefault();st.toggle();}}
  else if(k==='Escape'){$$('.modal').forEach(m=>m.classList.remove('show'));$('#pop').classList.remove('show');$('#notes').classList.remove('show');}
 });},
 touch(){let x0=null,y0=null;const v=$('#viewport');v.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});v.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&!e.target.closest('input,button,select,.ctrl'))dx<0?this.next():this.prev();x0=null;},{passive:true});},
 fullscreen(){if(!document.fullscreenElement)document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});else document.exitFullscreen();},
 toggleMute(){const m=!AudioKit.muted;AudioKit.setMuted(m);$('#bMute').textContent=m?'🔇':'🔊';$$('.story .mute').forEach(b=>b.textContent=m?'🔇':'🔊');try{if(m)speechSynthesis.cancel();}catch(e){}},
 pop(key,anchor){const d=SOURCES[key];if(!d)return;const p=$('#pop');p.innerHTML=`<button class="x">×</button><span class="src" data-type="${d.t}"><i>${d.t}</i>${TYPES[d.t]}</span><h4>${d.title}</h4><dl>${Object.entries(d.d).map(([k,v])=>`<dt>${k}</dt><dd>${/^https?:/.test(v)?`<a href="${v}" target="_blank" rel="noopener">${v}</a>`:v}</dd>`).join('')}</dl>`;
  $('.x',p).onclick=()=>p.classList.remove('show');
  const r=anchor.getBoundingClientRect(),sr=this.stage.getBoundingClientRect(),s=this.scale;let x=(r.left-sr.left)/s,y=(r.bottom-sr.top)/s+12;
  p.classList.add('show');const ph=p.offsetHeight;if(x+640>1900)x=1900-640;if(y+ph>1060)y=Math.max(20,(r.top-sr.top)/s-ph-12);p.style.left=x+'px';p.style.top=y+'px';},
 overview(){const m=$('#ovModal');$('.ov-grid',m).innerHTML=this.slides.map((s,i)=>`<button class="ov-item${i===this.i?' cur':''}${SKIP.includes(i+1)?' skip':''}" data-i="${i}"><small>P${String(i+1).padStart(2,'0')} · CH${s.dataset.ch}</small><span>${s.dataset.title}</span></button>`).join('');$$('.ov-item',m).forEach(b=>b.onclick=()=>{m.classList.remove('show');this.go(+b.dataset.i);});m.classList.add('show');},
 sources(){$('#srcModal').classList.add('show');},
 toggleNotes(){$('#notes').classList.toggle('show');this.renderNotes();},
 notesHTML(){const n=this.i+1,d=NOTES[n]||{},nx=this.slides[this.i+1];const el=this.t0?Math.floor((Date.now()-this.t0)/1000):0;
  return `<div class="meta"><span>P${n} / 36｜建議 ${d.t||'-'}${SKIP.includes(n)?'｜30分鐘版可略過':''}</span><span>累計 ${Math.floor(el/60)}:${String(el%60).padStart(2,'0')}</span></div>
  <h5>本頁</h5><div style="font-size:19px;font-weight:700;color:#fff">${this.slides[this.i].dataset.title}</div>
  <h5>重點提醒</h5><div style="color:#f0c987">${d.k||''}</div><h5>講稿</h5><div class="nt">${(d.n||'').replace(/</g,'&lt;')}</div>
  <h5>下一頁</h5><div>${nx?`P${n+1}｜${nx.dataset.title}`:'（最後一頁）'}</div>`;},
 renderNotes(){const box=$('#notes');if(box&&box.classList.contains('show')){box.innerHTML=`<div style="margin-bottom:8px"><button id="nPop">開啟獨立講者視窗</button><button id="nReset">計時歸零</button><button id="nClose">關閉</button></div>`+this.notesHTML();$('#nPop').onclick=()=>this.popupNotes();$('#nReset').onclick=()=>{this.t0=Date.now();this.renderNotes();};$('#nClose').onclick=()=>box.classList.remove('show');}
  if(this.pw&&!this.pw.closed){try{this.pw.document.getElementById('c').innerHTML=this.notesHTML();}catch(e){}}},
 popupNotes(){this.pw=window.open('','g5notes','width=860,height=760');if(!this.pw)return alert('瀏覽器封鎖了彈出視窗，請允許後再試。');const d=this.pw.document;d.open();d.write(`<!doctype html><meta charset="utf-8"><title>講者備註｜第五小組</title><style>body{background:#11161d;color:#e6e9ee;font:18px/1.8 "Noto Sans TC","Microsoft JhengHei",sans-serif;padding:24px}h5{font-size:14px;letter-spacing:.2em;color:#c9a66b;margin:18px 0 6px}.nt{white-space:pre-wrap}.meta{display:flex;justify-content:space-between;color:#8fa0b3}button{font-size:16px;padding:8px 14px;margin-right:8px}</style><div><button onclick="opener.DECK.prev()">◀ 上一頁</button><button onclick="opener.DECK.next()">下一頁 ▶</button></div><div id="c"></div>`);d.close();setInterval(()=>{if(!this.pw.closed)this.renderNotes();},1000);this.renderNotes();}
};
setInterval(()=>{if($('#notes')&&$('#notes').classList.contains('show'))DECK.renderNotes();},1000);

/* ===== actions ===== */
const OPTS=[
 {k:'A',h:'立即將招聘人數縮減至30人',adv:'人事成本立即下降，財報亮眼',lim:'只看今天的工作量',risk:'未來核心人才儲備不足'},
 {k:'B',h:'維持招聘100人',adv:'保留人才池與培育管道',lim:'70人缺乏有意義的工作',risk:'成本壓力，新人學不到東西'},
 {k:'C',h:'依長期人才需求規劃，重建人機協作與培育制度',adv:'兼顧效率與接班',lim:'需要導師資源與制度設計',risk:'執行複雜，效果需時間驗證'},
 {k:'D',h:'未來缺乏高階人才時，再向外招聘',adv:'彈性高，短期省成本',lim:'外部不一定有合適人才',risk:'組織知識與文化斷裂、成本更高'}];
let LIVE=store.get('g5_vote_live',{A:0,B:0,C:0,D:0}),POST=store.get('g5_vote_post',{A:0,B:0,C:0,D:0});
function counter(v,onc){const w=document.createElement('div');w.className='counter';w.innerHTML=`<button>−</button><input type="number" min="0" value="${v}"><button>＋</button>`;const [m,inp,p]=[w.children[0],w.children[1],w.children[2]];const set=x=>{inp.value=Math.max(0,x|0);onc(+inp.value);};m.onclick=()=>set(+inp.value-1);p.onclick=()=>set(+inp.value+1);inp.oninput=()=>set(+inp.value);return w;}
function renderVoteA(){const box=$('#voteA');box.innerHTML='';const tot=Object.values(LIVE).reduce((a,b)=>a+b,0)||1;
 OPTS.forEach(o=>{const c=document.createElement('div');c.className='card vote-card';c.innerHTML=`<div class="opt">${o.k}</div><h3>${o.h}</h3><dl><dt>優勢</dt><dd>${o.adv}</dd><dt>限制</dt><dd>${o.lim}</dd><dt>風險</dt><dd>${o.risk}</dd></dl>`;
  c.appendChild(counter(LIVE[o.k],v=>{LIVE[o.k]=v;store.set('g5_vote_live',LIVE);updBars();}));const b=document.createElement('div');b.className='vbar';b.innerHTML=`<span data-k="${o.k}"></span>`;c.appendChild(b);box.appendChild(c);});updBars();
 function updBars(){const t=Object.values(LIVE).reduce((a,b)=>a+b,0)||1;$$('#voteA .vbar span').forEach(s=>s.style.width=(LIVE[s.dataset.k]/t*100)+'%');}
 const pre=store.get('g5_vote_pre',null);$('#preSaved').textContent=pre?`已儲存開場投票：A ${pre.v.A}｜B ${pre.v.B}｜C ${pre.v.C}｜D ${pre.v.D}（${pre.at}）`:'';}
const ACT={
 savePre(){const at=new Date();const pre={v:{...LIVE},at:at.getHours()+':'+String(at.getMinutes()).padStart(2,'0')};store.set('g5_vote_pre',pre);renderVoteA();},
 resetVote(){if(!confirm('清除開場與重新投票的所有票數？'))return;LIVE={A:0,B:0,C:0,D:0};POST={A:0,B:0,C:0,D:0};store.set('g5_vote_live',LIVE);store.set('g5_vote_post',POST);localStorage.removeItem('g5_vote_pre');renderVoteA();renderVote2();},
 pyrPlay(){const ic=$$('#pyr .pi');ic.forEach(e=>{const r=+e.dataset.row;const top=e.dataset.top==='1';e.style.transition=`opacity .7s ${(9-r)*.28}s, fill .6s`;if(top){setTimeout(()=>e.querySelectorAll('*').forEach(x=>x.setAttribute('fill','#B28B4E')),3000);}else e.style.opacity=.12;});},
 pyrReset(){$$('#pyr .pi').forEach(e=>{e.style.transition='none';e.style.opacity=1;e.querySelectorAll('*').forEach(x=>x.setAttribute('fill','#14283F'));});},
 flowA(){FLOW.show(0);},flowB(){FLOW.show(1);},
 home(){DECK.go(0);},sources(){DECK.sources();},notes(){DECK.toggleNotes();}
};

/* ===== per-slide builders ===== */
const ENTER={};
const INIT={
 p1(){const g=$('#p1net');const r=rng(17);const pts=[];for(let i=0;i<22;i++)pts.push([1060+r()*800,90+r()*620]);pts.forEach((a,i)=>{pts.forEach((b,j)=>{if(j>i&&Math.hypot(a[0]-b[0],a[1]-b[1])<190)S(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],opacity:.5});});S(g,'circle',{cx:a[0],cy:a[1],r:3+r()*3,fill:'#D7B67A',stroke:'none'});});},
 p4(){renderVoteA();},
 p7(){const svg=$('#ladder');const L=[['Analyst','基層分析師','資料蒐集、分析、文件整理；在大量基礎工作中學會產業與方法。'],['Consultant','顧問','負責專案模組，開始面對客戶、整合分析並提出建議。'],['Manager','經理','帶領專案團隊，管理交付品質、時程與客戶期待。'],['Partner','合夥人','業務開拓、客戶關係、專業責任；股權合夥人另承擔經營與財務風險。'],['Managing Partner','管理合夥人','負責整體經營、策略方向與人才制度。']];
  L.forEach((l,i)=>{const x=i*196,y=400-i*84;const g=S(svg,'g',{class:'node'});S(g,'rect',{x,y,width:190,height:480-y,fill:i===3?'#B28B4E':'#14283F',opacity:.12+i*.17,rx:4});S(g,'text',{x:x+95,y:y+42,'text-anchor':'middle','font-size':i>3?20:24,'font-weight':700,fill:i>=2?'#fff':'#14283F','font-family':'Georgia,serif'},l[0]);S(g,'text',{x:x+95,y:y+74,'text-anchor':'middle','font-size':22,fill:i>=2?'#f3ecdf':'#302B27','font-family':'"Noto Sans TC",sans-serif'},l[1]);
   g.onclick=()=>{$$('#ladder .node rect').forEach(r=>r.setAttribute('stroke','none'));g.querySelector('rect').setAttribute('stroke','#B28B4E');g.querySelector('rect').setAttribute('stroke-width','4');$('#ladderPanel').innerHTML=`<div class="chip-lab">${l[0]}</div><h3 style="margin:6px 0 8px">${l[1]}</h3>${l[2]}`;};if(i===3)g.onclick();});
  S(svg,'text',{x:0,y:24,'font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},'由下而上：約十年以上的淬鍊 →');},
 p8(){const svg=$('#pyr');let idx=0;for(let row=0;row<10;row++){const n=row*2+1;for(let j=0;j<n;j++){const x=470+(j-(n-1)/2)*40,y=50+row*56;const g=S(svg,'g',{class:'pi','data-row':row,'data-top':(row===0||(row===1&&j===1))?1:0,transform:`translate(${x} ${y})`});S(g,'circle',{cx:0,cy:8,r:8,fill:'#14283F'});S(g,'path',{d:'M-14 38 Q-14 20 0 20 Q14 20 14 38 Z',fill:'#14283F'});idx++;}}
  S(svg,'path',{d:'M470 20 L860 610 L80 610 Z',fill:'none',stroke:'#B28B4E','stroke-width':2,'stroke-dasharray':'6 8'});
  [['合夥人',90],['經理',250],['顧問',400],['基層員工',560]].forEach(a=>S(svg,'text',{x:940,y:a[1],'text-anchor':'end','font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},a[0]));},
 p9(){const s=$('#seats');for(let i=0;i<10;i++)S(s,'rect',{x:i*30,y:8,width:24,height:24,rx:4,fill:i<3?'#14283F':'#e8e1d3'});},
 p10(){const s=$('#deciChart');S(s,'line',{x1:80,y1:400,x2:860,y2:400,stroke:'#302B27','stroke-width':2});
  [[0,15,'2021','實際'],[1,4,'2026','規劃']].forEach(([i,v,y,l])=>{const x=180+i*360,h=v*22;const r=S(s,'rect',{x,y:400,width:200,height:0,fill:i?'url(#hatch2)':'#14283F',class:'dbar','data-h':h});S(s,'text',{x:x+100,y:440,'text-anchor':'middle','font-size':30,'font-weight':700,fill:'#302B27','font-family':'Georgia,serif'},y);S(s,'text',{x:x+100,y:472,'text-anchor':'middle','font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},l);S(s,'text',{x:x+100,y:400-h-18,'text-anchor':'middle','font-size':56,'font-weight':700,fill:'#14283F','font-family':'Georgia,serif',class:'dlab',opacity:0},v+' 人');});
  const d=S(s,'defs');const p=S(d,'pattern',{id:'hatch2',width:12,height:12,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'});S(p,'rect',{width:12,height:12,fill:'#e3dccd'});S(p,'line',{x1:0,y1:0,x2:0,y2:12,stroke:'#14283F','stroke-width':6});
  S(s,'path',{d:'M480 120 C 560 120, 560 300, 620 300',fill:'none',stroke:'#A34943','stroke-width':3,'stroke-dasharray':'6 6'});S(s,'text',{x:600,y:110,'font-size':36,'font-weight':800,fill:'#A34943','font-family':'Georgia,serif'},'−73.3%');
  S(s,'text',{x:80,y:525,'font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},'新進基層員工人數（人）｜營收：同期兩位數成長（原文未提供百分比）');},
 p11(){const s=$('#skillmap');const T=[['資料蒐集','產業理解與資訊辨識','在大量資料中判斷什麼可信、什麼重要，逐步建立產業地圖。'],['數據分析','邏輯推理與問題分析','從數字找出因果與異常，學會檢查計算口徑。'],['報告撰寫','架構化思考與表達','把分析組織成主管與客戶能決策的論點。'],['客戶訪談','溝通、信任與需求洞察','聽懂客戶沒說出口的需求，建立第一層信任。'],['專案執行','責任感、協調與風險管理','對交付負責，學會跨人協調與預判風險。']];
  const fo=S(s,'foreignObject',{x:560,y:60,width:560,height:340});const div=document.createElement('div');div.style.cssText='font:400 26px/1.6 "Noto Sans TC",sans-serif;color:#302B27;padding:20px 26px;background:#fff;border:1px solid #e0d8c8;border-radius:6px;height:100%;display:flex;flex-direction:column;justify-content:center';fo.appendChild(div);
  const lines=[];T.forEach((t,i)=>{const y=40+i*88;const l=S(s,'path',{d:`M480 ${y+30} C 800 ${y+30}, 880 ${y+30}, 1180 ${y+30}`,fill:'none',stroke:'#d8cfbd','stroke-width':2,opacity:.0});lines.push(l);
   const a=S(s,'g',{class:'node'});S(a,'rect',{x:0,y,width:480,height:64,rx:6,fill:'#14283F'});S(a,'text',{x:28,y:y+42,'font-size':28,'font-weight':700,fill:'#fff','font-family':'"Noto Sans TC",sans-serif'},'0'+(i+1)+'　'+t[0]);
   const b=S(s,'g');S(b,'rect',{x:1180,y,width:500,height:64,rx:6,fill:'#fff',stroke:'#B28B4E','stroke-width':2,class:'cap'});S(b,'text',{x:1204,y:y+42,'font-size':26,'font-weight':600,fill:'#7b5e30','font-family':'"Noto Sans TC",sans-serif'},t[1]);
   a.onclick=()=>{lines.forEach(x=>x.setAttribute('opacity',0));l.setAttribute('opacity',1);l.setAttribute('stroke','#B28B4E');l.setAttribute('stroke-width',4);$$('#skillmap .cap').forEach(c=>c.setAttribute('fill','#fff'));b.querySelector('rect').setAttribute('fill','#f6ecd8');div.innerHTML=`<div style="font:700 20px/1 sans-serif;letter-spacing:.16em;color:#B28B4E">${t[0]} → ${t[1]}</div><div style="margin-top:12px">${t[2]}</div><div style="margin-top:12px;color:#A34943;font-size:22px">若交給AI：這段學習要由什麼來補？</div>`;};if(i===0)a.onclick();});},
 p12(){const s=$('#gaps');const G=[['Talent Gap','人才斷層','招聘人數下降 → 未來核心人才儲備不足'],['Capability Gap','能力斷層','缺乏實務歷練 → 獨立專業判斷能力下降'],['Knowledge Gap','知識斷層','資深經驗未能移轉 → 組織知識隨退休流失']];
  G.forEach((g,i)=>{const y=20+i*190,x=i*120;const grp=S(s,'g',{class:'rise d'+(i+1)});S(grp,'rect',{x,y,width:1180,height:150,rx:6,fill:'rgba(255,255,255,.05)',stroke:'rgba(215,182,122,.55)','stroke-width':2});
   S(grp,'path',{d:`M${x+1080} ${y} l20 40 l-26 30 l30 36 l-18 44`,fill:'none',stroke:'#A34943','stroke-width':5});
   S(grp,'text',{x:x+36,y:y+62,'font-size':40,'font-weight':700,fill:'#D7B67A','font-family':'Georgia,serif'},g[0]);S(grp,'text',{x:x+36,y:y+116,'font-size':34,'font-weight':800,fill:'#F6F0E3','font-family':'"Noto Serif TC",serif'},g[1]);
   S(grp,'text',{x:x+330,y:y+116,'font-size':26,fill:'#d9d0bf','font-family':'"Noto Sans TC",sans-serif'},g[2]);
   if(i<2)S(s,'path',{d:`M${x+1100} ${y+150} v24 h80 v16 m-10 -12 l10 12 l10 -12`,fill:'none',stroke:'#D7B67A','stroke-width':3});});
  S(s,'path',{d:'M1500 460 C 1640 400, 1640 120, 1200 80',fill:'none',stroke:'#e9a8a2','stroke-width':3,'stroke-dasharray':'8 8'});S(s,'path',{d:'M1214 70 l-16 10 l18 8',fill:'none',stroke:'#e9a8a2','stroke-width':3});
  S(s,'text',{x:1450,y:300,'font-size':22,fill:'#e9a8a2','text-anchor':'middle','font-family':'"Noto Sans TC",sans-serif'},'回饋：下一代');S(s,'text',{x:1450,y:332,'font-size':22,fill:'#e9a8a2','text-anchor':'middle','font-family':'"Noto Sans TC",sans-serif'},'更難培養');},
 p13(){const s=$('#scale');S(s,'path',{d:'M840 400 L800 410 H880 Z M840 400 V140',stroke:'#302B27','stroke-width':6,fill:'#302B27'});const beam=S(s,'g',{id:'beam'});S(beam,'line',{x1:300,y1:140,x2:1380,y2:140,stroke:'#302B27','stroke-width':6});S(beam,'circle',{cx:840,cy:140,r:12,fill:'#B28B4E'});
  const pan=(x,items,col,title)=>{const g=S(beam,'g',{class:'pan','data-x':x});S(g,'line',{x1:x,y1:140,x2:x-150,y2:230,stroke:'#9a8f82'});S(g,'line',{x1:x,y1:140,x2:x+150,y2:230,stroke:'#9a8f82'});S(g,'path',{d:`M${x-170} 230 H${x+170} Q${x+150} 260 ${x+120} 262 H${x-120} Q${x-150} 260 ${x-170} 230 Z`,fill:col});
   S(g,'text',{x,y:300,'text-anchor':'middle','font-size':30,'font-weight':800,fill:col,'font-family':'"Noto Serif TC",serif'},title);items.forEach((t,i)=>S(g,'text',{x,y:340+i*32,'text-anchor':'middle','font-size':22,fill:'#5b534c','font-family':'"Noto Sans TC",sans-serif'},t));return g;};
  const pl=pan(300,['AI效率｜成本降低','生產力｜短期績效'],'#14283F','短期'),pr=pan(1380,['專業能力｜人才養成','知識傳承｜客戶信任｜接班'],'#527A65','長期');
  const msgs=[[-70,'本季財報亮眼，五年後缺少接班人'],[-25,'效率優先，培育投資偏少'],[25,'兼顧效率與人才成長'],[70,'培育充足，但可能錯失效率紅利'],[101,'過度投資，競爭力被效率型對手追上']];
  const upd=()=>{const v=+$('#scaleR').value;const a=-v*.12;beam.setAttribute('transform',`rotate(${a} 840 140)`);[pl,pr].forEach(p=>{const x=+p.dataset.x;const dy=(x-840)*Math.sin(a*Math.PI/180);p.setAttribute('transform',`rotate(${-a} ${x} 140)`);});$('#scaleMsg').textContent=(msgs.find(m=>v<m[0])||msgs[4])[1];};
  $('#scaleR').oninput=upd;upd();},
 p14(){const s=$('#rootTree');const N=['AI能力提升','工作內容與招聘需求改變','既有人才養成路徑失效','未同步建立替代學習機制','績效制度偏向短期產出','人才供應鏈潛在失衡'];
  N.forEach((n,i)=>{const x=i*288,y=150;const key=i===3||i===4,last=i===5;S(s,'rect',{x,y,width:240,height:150,rx:8,fill:last?'#A34943':(key?'#fff':'#14283F'),stroke:key?'#B28B4E':'none','stroke-width':4});wrapText(s,x+120,y+62,n,26,8,{fill:key?'#14283F':'#fff',weight:700});
   if(i<5)S(s,'path',{d:`M${x+244} ${y+75} h38 m-12 -10 l12 10 l-12 10`,fill:'none',stroke:'#B28B4E','stroke-width':3});
   S(s,'text',{x:x+120,y:y-20,'text-anchor':'middle','font-size':18,fill:'#9a8f82','font-family':'sans-serif'},['技術','任務','學習','制度','制度','結果'][i]);});
  [['產業環境','客戶付費方式、工時計費慣例',300,1],['管理選擇','KPI設計、培育預算與導師資源',1100,4]].forEach(([a,b,x,to])=>{S(s,'rect',{x,y:400,width:420,height:110,rx:8,fill:'#efe8da',stroke:'#9a8f82','stroke-dasharray':'6 6'});S(s,'text',{x:x+210,y:442,'text-anchor':'middle','font-size':26,'font-weight':700,fill:'#14283F','font-family':'"Noto Sans TC",sans-serif'},a);S(s,'text',{x:x+210,y:482,'text-anchor':'middle','font-size':21,fill:'#5b534c','font-family':'"Noto Sans TC",sans-serif'},b);
   const tx=to*288+120;S(s,'path',{d:`M${x+210} 400 C ${x+210} 350, ${tx} 360, ${tx} 306 m-10 12 l10 -12 l10 12`,fill:'none',stroke:'#9a8f82','stroke-width':2.5});});
  S(s,'text',{x:1008,y:40,'text-anchor':'middle','font-size':22,'font-weight':700,fill:'#B28B4E','font-family':'"Noto Sans TC",sans-serif'},'▼ 根因：管理制度沒有同步調整');S(s,'path',{d:'M864 60 H1152',stroke:'#B28B4E','stroke-width':2});},
 p16(){FLOW.init();},
 p17(){const s=$('#journey');const J=[['旁聽客戶會議','授權：觀察、記錄','監督：會後與資深復盤'],['需求訪談','授權：準備問題並提問','監督：資深同席'],['問題分析','授權：獨立完成分析','監督：導師審核結論'],['提案設計','授權：撰寫提案草稿','監督：資深修改並說明原因'],['小型專案主責','授權：主責標準化小案','監督：里程碑檢核、客戶分級'],['客戶關係管理','授權：成為客戶日常窗口','監督：重大議題升級機制']];
  S(s,'path',{d:'M60 220 C 400 220, 400 80, 840 80 S 1280 220, 1620 140',fill:'none',stroke:'#d8cfbd','stroke-width':6});
  J.forEach((j,i)=>{const x=90+i*296,y=[200,140,95,88,135,150][i];const g=S(s,'g',{class:'node'});S(g,'circle',{cx:x,cy:y,r:42,fill:i<2?'#5b534c':(i<4?'#14283F':'#B28B4E')});S(g,'text',{x,y:y+10,'text-anchor':'middle','font-size':28,'font-weight':800,fill:'#fff','font-family':'Georgia,serif'},i+1);
   S(g,'text',{x,y:y+90,'text-anchor':'middle','font-size':28,'font-weight':700,fill:'#14283F','font-family':'"Noto Sans TC",sans-serif'},j[0]);
   g.onclick=()=>{$$('#journey circle').forEach(c=>c.setAttribute('stroke','none'));g.querySelector('circle').setAttribute('stroke','#B28B4E');g.querySelector('circle').setAttribute('stroke-width',6);$('#journeyPanel').innerHTML=`<b style="color:#14283F">${i+1}｜${j[0]}</b>　　${j[1]}　｜　${j[2]}`;};if(i===0)g.onclick();});
  S(s,'text',{x:1660,y:325,'text-anchor':'end','font-size':22,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},'授權隨能力驗證逐級提高 →');},
 p18(){const s=$('#bizmx');S(s,'line',{x1:80,y1:580,x2:780,y2:580,stroke:'#D7B67A','stroke-width':2});S(s,'line',{x1:80,y1:580,x2:80,y2:40,stroke:'#D7B67A','stroke-width':2});
  S(s,'text',{x:780,y:620,'text-anchor':'end','font-size':20,fill:'#b9c3cf','font-family':'"Noto Sans TC",sans-serif'},'收入與工時脫鉤程度 →');S(s,'text',{x:60,y:40,'text-anchor':'end','font-size':20,fill:'#b9c3cf','font-family':'"Noto Sans TC",sans-serif',transform:'rotate(-90 60 40)'},'服務標準化程度 →');
  [['按工時計費',170,500,'#9a8f82','A'],['固定費用',380,360,'#D7B67A','A'],['訂閱模式',600,190,'#D7B67A','A'],['標準化服務',420,120,'#D7B67A','A'],['價值導向定價',500,440,'#c9a0c9','D']].forEach(([n,x,y,c,t])=>{S(s,'circle',{cx:x,cy:y,r:16,fill:c});S(s,'text',{x:x+26,y:y+9,'font-size':28,'font-weight':700,fill:'#F6F0E3','font-family':'"Noto Sans TC",sans-serif'},n);if(t==='D')S(s,'text',{x:x+26,y:y+42,'font-size':18,fill:'#c9a0c9','font-family':'"Noto Sans TC",sans-serif'},'小組延伸分析');});
  S(s,'path',{d:'M200 480 C 300 400, 500 260, 570 205',fill:'none',stroke:'#D7B67A','stroke-width':3,'stroke-dasharray':'8 8'});S(s,'text',{x:330,y:470,'font-size':20,fill:'#D7B67A','font-family':'"Noto Sans TC",sans-serif'},'AI 減少工時後的轉型方向');},
 p19(){const s=$('#cycle');const C=[[410,110,'AI Task Force','掃描外部尖端知識'],[650,420,'AI Academy','內部教學與培訓'],[170,420,'Associates','應用、回饋新問題']];
  S(s,'circle',{cx:410,cy:320,r:200,fill:'none',stroke:'#e0d8c8','stroke-width':3});const arc=S(s,'circle',{cx:410,cy:320,r:200,fill:'none',stroke:'#B28B4E','stroke-width':5,'stroke-dasharray':'60 1196',style:'transform-origin:410px 320px;animation:spin 6s linear infinite'});
  C.forEach(([x,y,a,b],i)=>{S(s,'circle',{cx:x,cy:y,r:96,fill:i===1?'#14283F':'#fff',stroke:'#14283F','stroke-width':3});S(s,'text',{x,y:y-4,'text-anchor':'middle','font-size':i===0?26:28,'font-weight':700,fill:i===1?'#D7B67A':'#14283F','font-family':'Georgia,serif'},a);S(s,'text',{x,y:y+30,'text-anchor':'middle','font-size':20,fill:i===1?'#fff':'#5b534c','font-family':'"Noto Sans TC",sans-serif'},b);});
  S(s,'text',{x:410,y:330,'text-anchor':'middle','font-size':26,'font-weight':800,fill:'#B28B4E','font-family':'"Noto Serif TC",serif'},'組織學習迴路');},
 p23(){const s=$('#eco');const cx=500,cy=300;S(s,'ellipse',{cx,cy,rx:300,ry:230,fill:'none',stroke:'#d8cfbd','stroke-dasharray':'4 10','stroke-width':2});
  const N=[['捷運',-90],['公車',-38],['YouBike',14],['台鐵|高鐵',66],['特約|商店',118],['悠遊付',170],['企業|ESG客戶',222]];
  N.forEach(([n,a],i)=>{const r=a*Math.PI/180,x=cx+Math.cos(r)*300,y=cy+Math.sin(r)*230;S(s,'path',{d:`M${cx} ${cy} L${x} ${y}`,stroke:'#B28B4E','stroke-width':2.5,class:'flowline',fill:'none'});S(s,'circle',{cx:x,cy:y,r:58,fill:'#fff',stroke:'#14283F','stroke-width':2.5});const ls=n.split('|');ls.forEach((l,k)=>S(s,'text',{x,y:y+8+(k-(ls.length-1)/2)*28,'text-anchor':'middle','font-size':ls.length>1||l.length>3?22:26,'font-weight':700,fill:'#14283F','font-family':'"Noto Sans TC",sans-serif'},l));});
  S(s,'circle',{cx,cy,r:96,fill:'#14283F'});S(s,'text',{x:cx,y:cy-6,'text-anchor':'middle','font-size':34,'font-weight':800,fill:'#D7B67A','font-family':'"Noto Serif TC",serif'},'悠遊卡');S(s,'text',{x:cx,y:cy+32,'text-anchor':'middle','font-size':20,fill:'#e6dcc6','font-family':'"Noto Sans TC",sans-serif'},'票證 × 支付 × 整合');
  S(s,'text',{x:cx,y:625,'text-anchor':'middle','font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},'公開應用情境示意，非系統架構');},
 p24(){const R=[['SQL資料分析','產生查詢語法','資料表關係、交易類型、退款邏輯、統計定義','帶看歷次口徑錯誤案例','已知答案的盲測題','AI 可以快速產生 SQL，但工程師仍須理解資料表關係、交易類型、退款邏輯與統計定義。能執行 SQL，不等於能判斷資料是否正確。'],
   ['程式開發','產生程式碼、單元測試','架構脈絡、邊界條件','Code review 說明「為什麼」','獨立修一個真實缺陷','AI 寫得出程式，但不一定理解既有架構的取捨；新人要學會讀懂「為什麼這樣寫」。'],
   ['系統異常處理','彙整日誌、列出可能原因','假設形成與排除法','復盤會議','模擬演練中的判斷路徑','異常處理的核心是「先假設、再排除」，AI 給的清單只是起點。'],
   ['需求分析','整理會議紀錄、草擬規格','辨識真正需求與利害關係人','帶同訪談','規格被業務單位接受率','需求藏在對話與組織政治裡，必須親自參與。'],
   ['系統測試','產生測試案例','風險導向的測試優先序','補充歷史事故案例','漏測率','知道哪裡曾經出過事，比產生一百個測試案例更重要。'],
   ['架構設計','提供選項與比較','取捨與長期維運成本','設計審查','能否說清楚不選的理由','好的架構師不只知道選什麼，也知道為什麼不選其他方案。'],
   ['跨部門溝通','草擬信件與簡報','信任與協調','讓新人主持部分會議','對方回饋','信任只能靠一次次互動累積，AI 無法代替出席。']];
  const t=$('#engTbl');t.innerHTML='<tr><th>工作</th><th>AI能協助</th><th>新人仍需學</th><th>資深指導</th><th>主管驗證</th></tr>'+R.map((r,i)=>`<tr class="click" data-i="${i}"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('');
  $$('#engTbl tr.click').forEach(tr=>tr.onclick=()=>{$$('#engTbl tr').forEach(x=>x.classList.remove('on'));tr.classList.add('on');$('#engPanel').innerHTML=`<b style="color:#14283F">${R[tr.dataset.i][0]}｜</b>${R[tr.dataset.i][5]}`;});$('#engTbl tr.click').onclick();},
 p25(){const chip=(s,c)=>`<span style="font:600 21px/1.3 var(--sans);padding:10px 14px;border-radius:5px;background:${c};color:#fff">${s}</span><span style="color:#B28B4E;font-size:24px;align-self:center">→</span>`;
  $('#pathL').innerHTML=['發生異常','AI分析','AI提出建議','新人直接接受','完成任務'].map(x=>chip(x,'#8a8076')).join('').replace(/<span[^>]*>→<\/span>$/,'');
  $('#pathR').innerHTML=['發生異常','新人提出假設','AI提供分析與反例','資深審核指導','新人驗證','沉澱知識'].map(x=>chip(x,'#527A65')).join('').replace(/<span[^>]*>→<\/span>$/,'');
  const Q={A:['高','低','不清楚','高'],B:['低','中','清楚','中'],C:['中','高','清楚','低'],D:['中','低','外移','中']};const L={A:'直接採用AI答案',B:'完全不使用AI',C:'新人假設＋AI輔助＋資深審核',D:'交給外部廠商'};
  $$('[data-p25]').forEach(b=>b.onclick=()=>{$$('[data-p25]').forEach(x=>x.classList.add('ghost'));b.classList.remove('ghost');const t=$('#p25tbl');t.style.display='';t.innerHTML='<tr><th>選項</th><th>效率</th><th>專業成長</th><th>責任歸屬</th><th>風險</th></tr>'+Object.keys(Q).map(k=>`<tr${k===b.dataset.p25?' class="on"':''}><td><b>${k}</b> ${L[k]}</td>${Q[k].map(v=>`<td>${v}</td>`).join('')}</tr>`).join('');});},
 p26(){const s=$('#esg');const st=['交通數據','資料品質驗證','碳排計算','企業報告','減碳誘因設計','客戶ESG價值'];const ai=['資料整理','異常偵測輔助','計算輔助','報告草擬、圖表','情境模擬','提案準備'];const hu=['產業知識','資料品質判斷','碳盤查方法','客戶需求理解','商業判斷','提案與溝通'];
  S(s,'text',{x:0,y:170,'font-size':20,'font-weight':700,fill:'#B28B4E','font-family':'"Noto Sans TC",sans-serif'},'AI可協助');S(s,'text',{x:0,y:300,'font-size':20,'font-weight':700,fill:'#527A65','font-family':'"Noto Sans TC",sans-serif'},'新人必須具備');
  st.forEach((n,i)=>{const x=120+i*262;S(s,'path',{d:`M${x} 20 h220 l26 46 l-26 46 h-220 l26 -46 Z`,fill:i===5?'#B28B4E':'#14283F'});S(s,'text',{x:x+122,y:76,'text-anchor':'middle','font-size':24,'font-weight':700,fill:'#fff','font-family':'"Noto Sans TC",sans-serif'},n);
   S(s,'rect',{x:x+10,y:140,width:220,height:56,rx:6,fill:'#f6ecd8'});S(s,'text',{x:x+120,y:176,'text-anchor':'middle','font-size':21,fill:'#7b5e30','font-family':'"Noto Sans TC",sans-serif'},ai[i]);
   S(s,'rect',{x:x+10,y:268,width:220,height:56,rx:6,fill:'#e5efe8'});S(s,'text',{x:x+120,y:304,'text-anchor':'middle','font-size':21,'font-weight':600,fill:'#2f5a44','font-family':'"Noto Sans TC",sans-serif'},hu[i]);});},
 p27(){const s=$('#hamx');S(s,'rect',{x:60,y:20,width:980,height:560,fill:'none',stroke:'#d8cfbd'});S(s,'line',{x1:550,y1:20,x2:550,y2:580,stroke:'#d8cfbd'});S(s,'line',{x1:60,y1:300,x2:1040,y2:300,stroke:'#d8cfbd'});
  S(s,'text',{x:1040,y:620,'text-anchor':'end','font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif'},'結果可被快速驗證 →');S(s,'text',{x:40,y:20,'text-anchor':'end','font-size':20,fill:'#9a8f82','font-family':'"Noto Sans TC",sans-serif',transform:'rotate(-90 40 20)'},'出錯後果嚴重 →');
  const Q=[[80,40,'人類主導','#14283F',['問題定義','倫理責任','資源配置','最終決策']],[570,40,'人機共同 · 人類把關','#B28B4E',['專業判斷','客戶信任','資訊可信度驗證']],[80,320,'人機共同完成','#B28B4E',['知識傳承','創新設計','複雜問題解決','專業學習']],[570,320,'AI主要協助','#527A65',['資料蒐集','摘要運算','重複性工作','資訊檢索','情境模擬']]];
  Q.forEach(([x,y,h,c,it])=>{S(s,'text',{x:x+16,y:y+40,'font-size':30,'font-weight':800,fill:c,'font-family':'"Noto Serif TC",serif'},h);it.forEach((t,i)=>{S(s,'rect',{x:x+16+(i%2)*220,y:y+70+Math.floor(i/2)*66,width:206,height:52,rx:26,fill:'#fff',stroke:c,'stroke-width':2});S(s,'text',{x:x+119+(i%2)*220,y:y+104+Math.floor(i/2)*66,'text-anchor':'middle','font-size':22,fill:'#302B27','font-family':'"Noto Sans TC",sans-serif'},t);});});},
 p28(){const s=$('#arch');const info={exec:['第一層｜企業經營層','董事長、總經理、副總經理。負責AI策略、治理原則與經營決策；對AI產出的最終決策負責。'],brain:['第二層｜企業AI知識大腦','整合跨部門、經核准的企業文件與組織知識；只存放已審核版本，並依權限提供。'],gate:['權限閘門','任何跨部門的知識流動都必須經過權限檢查與紀錄；AI不可任意跨部門讀取資料（最小權限原則）。'],dept:['第三層｜部門AI小腦','技術、業務、營運、客服等各自的專業知識庫；部門主管為知識品質負責。'],emp:['第四層｜員工AI助理','個人工作支援、知識檢索、學習教練與專案協作；只能讀取該員工權限內的資料。'],src:['第五層｜知識來源','SOP、技術文件、專案經驗、案例紀錄、經核准的學習資料；資深員工負責撰寫與審核，並進行版本管理。']};
  const box=(x,y,w,h,t,k,fill='rgba(255,255,255,.06)',tc='#F6F0E3')=>{const g=S(s,'g',{class:'node'});S(g,'rect',{x,y,width:w,height:h,rx:8,fill,stroke:'#D7B67A','stroke-width':2});S(g,'text',{x:x+w/2,y:y+h/2+9,'text-anchor':'middle','font-size':24,'font-weight':700,fill:tc,'font-family':'"Noto Sans TC",sans-serif'},t);g.onclick=()=>{$('#archPanel').innerHTML=`<div class="chip-lab">${info[k][0]}</div><p style="font-size:23px;margin-top:10px;color:#eae3d4">${info[k][1]}</p>`;};return g;};
  box(340,10,500,70,'企業經營層｜策略・治理・決策','exec','rgba(215,182,122,.18)');
  const b=box(390,130,400,90,'企業AI知識大腦','brain','#B28B4E','#14283F');
  const gt=box(520,262,140,52,'權限閘門','gate','#A34943');
  ['技術','業務','營運','客服','其他'].forEach((d,i)=>box(30+i*226,360,200,70,d+'部門 AI小腦','dept'));
  for(let i=0;i<5;i++){S(s,'path',{d:`M${130+i*226} 430 V490`,stroke:'#D7B67A','stroke-width':2,class:'flowline',fill:'none'});box(40+i*226,490,180,60,'員工AI助理','emp');}
  box(30,600,1130,80,'知識來源：SOP｜技術文件｜專案經驗｜案例紀錄｜經核准的學習資料','src','rgba(255,255,255,.1)');
  S(s,'path',{d:'M590 80 V130',stroke:'#D7B67A','stroke-width':2,class:'flowline',fill:'none'});S(s,'path',{d:'M590 220 V262',stroke:'#D7B67A','stroke-width':2,class:'flowline',fill:'none'});
  for(let i=0;i<5;i++)S(s,'path',{d:`M590 314 C 590 340, ${130+i*226} 330, ${130+i*226} 360`,stroke:'#D7B67A','stroke-width':2,class:'flowline',fill:'none'});
  S(s,'path',{d:'M1170 640 C 1260 640, 1260 175, 790 175',stroke:'#e9a8a2','stroke-width':2,'stroke-dasharray':'6 8',fill:'none'});S(s,'text',{x:1172,y:420,'font-size':18,fill:'#e9a8a2','font-family':'"Noto Sans TC",sans-serif',transform:'rotate(90 1172 420)'},'審核後才入庫');
  b.onclick();},
 p29(){const s=$('#tri');const P=[[490,110,'AI Coach','AI教練',['即時知識支援','情境模擬','問題反問','學習回饋'],'#14283F','給予：即時回饋與練習情境｜獲得：被審核過的高品質知識'],[150,550,'Senior Mentor','資深員工',['經驗傳承','專業指導','實務審核'],'#B28B4E','給予：經驗、判斷與審核｜獲得：知識被保存、傳承壓力被分擔'],[830,550,'Future Talent','新進員工',['主動學習','獨立思考','實務驗證'],'#527A65','給予：新問題與新觀點｜獲得：更快、更扎實的成長']];
  S(s,'path',{d:`M${P[0][0]} ${P[0][1]} L${P[1][0]} ${P[1][1]} L${P[2][0]} ${P[2][1]} Z`,fill:'rgba(178,139,78,.06)',stroke:'#B28B4E','stroke-width':3});
  S(s,'text',{x:490,y:400,'text-anchor':'middle','font-size':40,'font-weight':800,fill:'#B28B4E','font-family':'"Noto Serif TC",serif'},'人機共育');S(s,'text',{x:490,y:440,'text-anchor':'middle','font-size':24,'font-style':'italic',fill:'#5b534c','font-family':'Georgia,serif'},'Human-AI Learning');
  P.forEach(p=>{const g=S(s,'g',{class:'node'});S(g,'circle',{cx:p[0],cy:p[1],r:96,fill:p[5]});S(g,'text',{x:p[0],y:p[1]-4,'text-anchor':'middle','font-size':19,'font-weight':700,fill:'#fff','font-family':'Georgia,serif'},p[2]);S(g,'text',{x:p[0],y:p[1]+30,'text-anchor':'middle','font-size':26,'font-weight':700,fill:'#fff','font-family':'"Noto Sans TC",sans-serif'},p[3]);
   g.onclick=()=>{$('#triPanel').innerHTML=`<div class="chip-lab">${p[2]}</div><h3 style="margin:6px 0 10px">${p[3]}</h3><div style="font-size:24px">${p[4].join('｜')}</div><div style="margin-top:14px;font-size:21px;color:#5b534c">${p[6]}</div>`;};});
  $$('#tri .node')[0].onclick();},
 p30(){const A=['招聘新人','大量基礎工作','累積經驗','逐步取得授權','成為資深人才'];const B=[['未來導向招聘','以預測效度指標甄選，說明未來職務'],['AI協作＋基礎能力訓練','先學基本功，再學與AI協作'],['導師指導','每位新人配一位資深導師'],['實務專案','參與真實專案，承擔明確任務'],['獨立能力驗證','在不使用AI的條件下完成一題標準案例'],['提早參與客戶','通過驗證後參與客戶訪談與提案'],['承擔管理責任','主責小型專案與帶領更新的新人'],['核心專家／領導者','具備判斷、客戶與領導能力']];
  $('#trackA').innerHTML=A.map(x=>`<div class="flowstep" style="flex:1;background:#e3ddd1;color:#6b625a;min-height:100px;font-size:25px">${x}</div>`).join('');
  $('#trackB').innerHTML=B.map((x,i)=>`<div class="flowstep node" data-i="${i}" style="flex:1;background:${i===4?'#B28B4E':'#14283F'};color:#fff;min-height:150px;font-size:24px">${x[0]}</div>`).join('');
  $$('#trackB .node').forEach(n=>n.onclick=()=>{$$('#trackB .node').forEach(x=>x.style.outline='none');n.style.outline='4px solid #B28B4E';n.style.outlineOffset='3px';const b=B[n.dataset.i];$('#trackPanel').innerHTML=`<b style="color:#14283F">通過門檻｜${b[0]}：</b>${b[1]}`;});$$('#trackB .node')[4].onclick();},
 p31(){const s=$('#engine');const gear=(cx,cy,r,col,id)=>{const g=S(s,'g',{id});const teeth=12;let d='';for(let i=0;i<teeth;i++){const a=i/teeth*Math.PI*2;const a2=a+Math.PI/teeth*.9;d+=`M${cx+Math.cos(a)*r} ${cy+Math.sin(a)*r} L${cx+Math.cos(a)*(r+26)} ${cy+Math.sin(a)*(r+26)} L${cx+Math.cos(a2)*(r+26)} ${cy+Math.sin(a2)*(r+26)} L${cx+Math.cos(a2)*r} ${cy+Math.sin(a2)*r} `;}S(g,'path',{d,fill:col});S(g,'circle',{cx,cy,r,fill:col});S(g,'circle',{cx,cy,r:r-34,fill:'#14283F'});g.style.transformOrigin=`${cx}px ${cy}px`;return g;};
  const gA=gear(330,260,150,'#6E8296','gA'),gB=gear(1350,260,150,'#B28B4E','gB');gA.style.animation='spin 12s linear infinite';gB.style.animation='spinr 12s linear infinite';
  const lab=(cx,t1,t2,items,c)=>{S(s,'text',{x:cx,y:250,'text-anchor':'middle','font-size':28,'font-weight':800,fill:'#fff','font-family':'"Noto Sans TC",sans-serif'},t1);S(s,'text',{x:cx,y:286,'text-anchor':'middle','font-size':14,'font-style':'italic',fill:'#D7B67A','font-family':'Georgia,serif'},t2);S(s,'text',{x:cx,y:470,'text-anchor':'middle','font-size':22,fill:c,'font-family':'"Noto Sans TC",sans-serif'},items.join('｜'));};
  lab(330,'AI生產力引擎','AI Productivity Engine',['效率','流程自動化','成本最佳化','服務模式創新'],'#c9d3de');lab(1350,'人才成長引擎','Human Talent Growth Engine',['專業知識','獨立判斷','實務經驗','客戶關係','領導能力'],'#E9DDC4');
  const belt1=S(s,'path',{d:'M500 260 H700',stroke:'#D7B67A','stroke-width':4,class:'flowline',fill:'none'}),belt2=S(s,'path',{d:'M980 260 H1180',stroke:'#D7B67A','stroke-width':4,class:'flowline',fill:'none'});
  const core=S(s,'g');const cc=S(core,'circle',{cx:840,cy:260,r:140,fill:'rgba(215,182,122,.15)',stroke:'#D7B67A','stroke-width':3});S(core,'text',{x:840,y:240,'text-anchor':'middle','font-size':22,'font-style':'italic',fill:'#D7B67A','font-family':'Georgia,serif'},'Sustainable');S(core,'text',{x:840,y:268,'text-anchor':'middle','font-size':22,'font-style':'italic',fill:'#D7B67A','font-family':'Georgia,serif'},'Competitive Advantage');S(core,'text',{x:840,y:308,'text-anchor':'middle','font-size':26,'font-weight':800,fill:'#fff','font-family':'"Noto Serif TC",serif'},'可持續競爭優勢');
  const st=S(s,'text',{x:840,y:520,'text-anchor':'middle','font-size':26,'font-weight':700,fill:'#D7B67A','font-family':'"Noto Sans TC",sans-serif'},'');
  const upd=()=>{const a=$('#engA').checked,b=$('#engB').checked;gA.style.animationPlayState=a?'running':'paused';gB.style.animationPlayState=b?'running':'paused';gA.style.opacity=a?1:.3;gB.style.opacity=b?1:.3;belt1.style.opacity=a?1:.15;belt2.style.opacity=b?1:.15;core.style.opacity=a&&b?1:(a||b?.5:.15);
   st.textContent=a&&b?'兩個引擎同時運轉：效率與接班兼得':a?'只有AI引擎：短期快，但後繼無人':b?'只有人才引擎：根基穩，但效率落後':'兩個引擎都停：失去競爭力';};$('#engA').onchange=upd;$('#engB').onchange=upd;upd();},
 p33(){SIM.init();renderVote2();},
 p34(){const P=[['第 1–30 天','盤點與基準',['盤點核心職務、接班需求與專業知識','區分適合AI自動化、必須保留真人訓練的工作','建立新人能力基準']],['第 31–60 天','小規模試行',['選一個技術或產品團隊試行','建立AI知識助理、安排資深導師','設計新人實務任務與人機審核流程']],['第 61–90 天','驗證與決策',['比較試行前後效率、驗證新人獨立作業','檢查知識品質、評估導師負擔','決定調整或擴大實施']]];
  $('#phases').innerHTML=P.map((p,i)=>`<div class="card" style="padding:20px 24px;border-top:4px solid ${['#6E8296','#B28B4E','#527A65'][i]}"><div class="chip-lab">${p[0]}</div><h3 style="margin:4px 0 8px;font-size:28px">${p[1]}</h3><ul style="margin-left:22px">${p[2].map(x=>`<li style="font-size:20px;line-height:1.5">${x}</li>`).join('')}</ul></div>`).join('');
  const K=[['A','節省工時','試行任務實際工時 vs. 基準期','工時紀錄','團隊主管'],['A','AI產出正確率','經人工審核無需修正的比例','審核紀錄','資深審核者'],['A','工作品質','缺陷數或退件數','品質系統','QA'],['A','專案交付時間','需求到上線天數','專案管理工具','PM'],['A','營運成本','試行團隊單位成本','財務資料','財務窗口'],
   ['B','新人獨立作業通過率','無AI條件下標準案例通過比例','能力驗證紀錄','導師'],['B','關鍵技能達成率','能力清單完成比例','學習紀錄','人資'],['B','實務案例分析能力','復盤報告評分','評分表','導師'],['B','客戶專案參與率','參與客戶會議或專案的次數','專案紀錄','PM'],['B','知識傳承完成率','已文件化且經審核的關鍵知識比例','知識平台','資深員工'],['B','關鍵職務接班覆蓋率','有合格接班人的關鍵職務比例','接班規劃表','人資主管']];
  K.forEach(k=>{const b=document.createElement('button');b.className='pill';b.style.cssText=`border:0;font-size:20px;background:${k[0]==='A'?'rgba(110,130,150,.15)':'rgba(82,122,101,.15)'};color:${k[0]==='A'?'#14283F':'#2f5a44'}`;b.textContent=k[1];b.onclick=()=>{$('#kpiPanel').innerHTML=`<b style="color:#14283F">${k[1]}</b>　｜　<b>定義</b> ${k[2]}　｜　<b>資料來源</b> ${k[3]}　｜　<b>責任角色</b> ${k[4]}`;};$(k[0]==='A'?'#kpiA':'#kpiB').appendChild(b);});$('#kpiB button').click();},
 p36(){const s=$('#finale');const r=rng(5);const g=E(s,'g',{opacity:.55});let x=900;while(x<1960){const w=70+r()*110,h=120+r()*260;E(g,'path',{d:`M${x} 1080 V${1080-h} H${x+w} V1080`,fill:'none',stroke:'#5d7088','stroke-width':2});for(let i=0;i<Math.floor(h/60);i++)if(r()>.4)E(g,'rect',{x:x+14,y:1080-h+20+i*56,width:16,height:22,fill:'#D7B67A',opacity:.7});x+=w+8;}
  tower101(g,1700,1080,'inkW').forEach(e=>draw(e,1));
  const net=brainNet(s,1460,360,380,16,3,'inkG');net.edges.forEach(e=>{draw(e,1);e.style.opacity='.45';});net.nodes.forEach(n=>op(n,.8));
  const a=person(s,1320,960,2.1,{senior:1,glasses:1,cls:'inkW'}),b=person(s,1620,960,2.05,{cls:'inkW'});a.show();b.show();a.point(100,-104);b.armL.setAttribute('x2',-96);b.armL.setAttribute('y2',-104);
  E(s,'circle',{cx:1470,cy:745,r:110,fill:'url(#fglow)'});const d=E(s,'defs');const rg=E(d,'radialGradient',{id:'fglow'});E(rg,'stop',{offset:0,'stop-color':'#D7B67A','stop-opacity':.6});E(rg,'stop',{offset:1,'stop-color':'#D7B67A','stop-opacity':0});
  E(s,'rect',{x:1418,y:734,width:104,height:22,rx:11,fill:'#D7B67A'});}
};
ENTER.p10=s=>{$$('#deciChart .dbar').forEach(r=>{r.style.transition='none';r.setAttribute('height',0);r.setAttribute('y',400);});$$('#deciChart .dlab').forEach(t=>t.setAttribute('opacity',0));setTimeout(()=>{$$('#deciChart .dbar').forEach((r,i)=>{const h=+r.dataset.h;r.style.transition='all 1s cubic-bezier(.2,.7,.2,1) '+(i*.4)+'s';r.setAttribute('height',h);r.setAttribute('y',400-h);});$$('#deciChart .dlab').forEach((t,i)=>setTimeout(()=>t.setAttribute('opacity',1),1000+i*400));},150);};
ENTER.p8=()=>ACT.pyrReset();

const FLOW={mode:1,A:[['主管交辦','任務由主管拆解與指派'],['新人執行','依指示完成資料整理與分析'],['逐步累積經驗','在大量重複中慢慢學會']],
 B:[['新人定義問題','先自己寫下問題與假設——訓練問題定義'],['AI輔助分析','AI蒐集、運算、提出反例——擴大視野'],['新人驗證結果','檢查AI產出的口徑與邏輯——訓練判斷'],['基礎技能練習','刻意保留手作：關鍵計算與文件不交給AI——打底'],['導師回饋','資深員工說明「為什麼」——傳承隱性知識'],['知識沉澱','結論與錯誤寫回知識庫——組織學習']],
 init(){this.show(1);},
 show(m){this.mode=m;$$('#p16 [data-act^=flow]').forEach((b,i)=>b.classList.toggle('ghost',i!==m));const arr=m?this.B:this.A;const w=$('#flowWrap');
  w.innerHTML=`<div style="display:flex;gap:0;height:100%">${arr.map((x,i)=>`<div class="flowstep node" data-i="${i}" style="flex:1;background:${m?(i===3?'#B28B4E':'#14283F'):'#e3ddd1'};color:${m?'#fff':'#5b534c'}">${x[0]}</div>${i<arr.length-1?'<div class="arrow" style="width:44px">→</div>':''}`).join('')}</div>`;
  $$('.flowstep',w).forEach(n=>n.onclick=()=>{$$('.flowstep',w).forEach(x=>x.style.outline='none');n.style.outline='4px solid #B28B4E';n.style.outlineOffset='3px';$('#flowPanel').innerHTML=`<b style="color:#14283F">${arr[n.dataset.i][0]}：</b>${arr[n.dataset.i][1]}`;});$$('.flowstep',w)[m?3:0].onclick();}};

const SIM={init(){const N=$('#simN'),Nr=$('#simNr'),R=$('#simR'),Rr=$('#simRr'),D=$('#simD'),Y=$('#simY');
  const upd=()=>{const n=Math.max(1,+N.value||1),r=Math.max(0,+R.value||0),d=Math.max(0,+D.value||0),y=+Y.value||0;const out=n*r/100;const need=d/n*100;
   $('#simOut').textContent=out.toFixed(2);$('#simNeed').textContent=need.toFixed(2)+'%';$('#simOut').style.color=out>=d?'#527A65':'#A34943';
   $('#simTxt').innerHTML=`招聘 ${n} 人 × 養成率 ${r}% ＝ 期望 ${out.toFixed(2)} 位核心人才（約 ${y} 年後到位）；目標 ${d} 位${out>=d?'，<span class="green">可達標</span>':`，<span class="red">缺口 ${(d-out).toFixed(2)} 位</span>`}。要達標，養成率需達 ${need.toFixed(2)}%。`;};
  N.oninput=()=>{Nr.value=N.value;upd();};Nr.oninput=()=>{N.value=Nr.value;upd();};R.oninput=()=>{Rr.value=R.value;upd();};Rr.oninput=()=>{R.value=Rr.value;upd();};D.oninput=upd;Y.oninput=upd;
  $$('[data-sim]').forEach(b=>b.onclick=()=>{const [n,r]=b.dataset.sim.split(',');N.value=Nr.value=n;R.value=Rr.value=r;D.value=2;upd();});upd();}};
function renderVote2(){const box=$('#vote2');box.innerHTML='';OPTS.forEach(o=>{const c=document.createElement('div');c.innerHTML=`<div style="font:800 26px var(--latin);color:var(--gold)">${o.k}</div>`;const ct=counter(POST[o.k],v=>{POST[o.k]=v;store.set('g5_vote_post',POST);drawCmp();});ct.style.marginTop='4px';ct.querySelector('input').style.width='60px';c.appendChild(ct);box.appendChild(c);});drawCmp();}
function drawCmp(){const s=$('#voteCmp');s.innerHTML='';const pre=store.get('g5_vote_pre',null);const pv=pre?pre.v:{A:0,B:0,C:0,D:0};const tp=Object.values(pv).reduce((a,b)=>a+b,0),tq=Object.values(POST).reduce((a,b)=>a+b,0);
 OPTS.forEach((o,i)=>{const x=i*220;const a=tp?pv[o.k]/tp:0,b=tq?POST[o.k]/tq:0;S(s,'rect',{x:x+30,y:100-a*80,width:70,height:a*80,fill:'#c9c1b2'});S(s,'rect',{x:x+110,y:100-b*80,width:70,height:b*80,fill:'#14283F'});S(s,'text',{x:x+65,y:96-a*80,'text-anchor':'middle','font-size':16,fill:'#5b534c'},Math.round(a*100)+'%');S(s,'text',{x:x+145,y:96-b*80,'text-anchor':'middle','font-size':16,fill:'#14283F','font-weight':700},Math.round(b*100)+'%');S(s,'text',{x:x+105,y:118,'text-anchor':'middle','font-size':16,'font-weight':700,fill:'#B28B4E'},o.k);});
 S(s,'rect',{x:620,y:2,width:14,height:14,fill:'#c9c1b2'});S(s,'text',{x:640,y:14,'font-size':14,fill:'#5b534c'},pre?'開場':'開場（未儲存）');S(s,'rect',{x:740,y:2,width:14,height:14,fill:'#14283F'});S(s,'text',{x:760,y:14,'font-size':14,fill:'#5b534c'},'現在');}

window.addEventListener('DOMContentLoaded',()=>{
 /* sources modal */
 $('#srcModal .box').innerHTML=`<button class="x" onclick="this.closest('.modal').classList.remove('show')">×</button><h2>資料來源與資訊屬性</h2>
  <p class="small" style="margin-bottom:18px">查核日期 2026-12-02。標籤：${Object.entries(TYPES).map(([k,v])=>`<span class="src" data-type="${k}" style="margin-right:6px"><i>${k}</i>${v}</span>`).join('')}</p>
  <ul class="srclist">${Object.entries(SOURCES).map(([k,d])=>`<li><span class="src" data-type="${d.t}"><i>${d.t}</i>${d.label}</span>　<b>${d.title}</b>${d.d['連結']?`　<a href="${d.d['連結']}" target="_blank" rel="noopener">${d.d['連結']}</a>`:''}<br><span class="small">${Object.entries(d.d).filter(([a])=>a!=='連結').map(([a,b])=>a+'：'+b).join('；')}</span></li>`).join('')}</ul>
  <p class="small" style="margin-top:20px"><b>重要聲明：</b>悠遊卡公司相關內容為公開企業業務背景結合第五小組提出的假設情境與策略建議，不代表悠遊卡公司正式政策、內部管理現況或已實施的人機協作成果；未使用任何內部資料、員工個資、客戶機密或正式系統架構。</p>`;
 window.DECK=DECK;DECK.init();
});
