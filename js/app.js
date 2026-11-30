// 界面文字、状态与路由逻辑
const UI = {
  siteName:{zh:'猫与鼠之歌说明书',en:'Song of Cat and Mouse'},
  searchPh:{zh:'搜索牌名或关键词…',en:'Search cards or keywords…'},
  search:{zh:'搜索',en:'Search'},
  back:{zh:'← 返回',en:'← Back'},
  cats:{zh:'选择类别',en:'Choose a Category'},
  count:{zh:'张牌',en:'cards'},
  flipHint:{zh:'点击牌面，查看逆位解析',en:'Tap the card to see the reversed reading'},
  flipHintRev:{zh:'点击牌面，返回正位解析',en:'Tap the card to return to upright'},
  status:{zh:'正位',en:'Upright'},
  statusRev:{zh:'逆位',en:'Reversed'},
  coreSymbols:{zh:'核心象征',en:'Core Symbols'},
  description:{zh:'牌义',en:'Meaning'},
  visual:{zh:'视觉符号解读',en:'Visual Symbolism'},
  summary:{zh:'总结',en:'Summary'},
  upright:{zh:'正位解读',en:'Upright Reading'},
  reversed:{zh:'逆位解读',en:'Reversed Reading'},
  meaning:{zh:'含义',en:'Meaning'},
  advice:{zh:'启示',en:'Advice'},
  element:{zh:'元素',en:'Element'},
  astrology:{zh:'星座 / 行星',en:'Astrology'},
  notFound:{zh:'未找到相关牌',en:'No matching card found'},
  musicOff:{zh:'音乐已关闭',en:'Music off'},
  musicOn:{zh:'音乐已开启',en:'Music on'},
  placeholderNote:{zh:'（占位内容，待替换）',en:'(placeholder, to be replaced)'}
};

const CATS = [
  {id:'major', name:{zh:'大阿卡纳',en:'Major Arcana'}, icon:'✦'},
  {id:'wands', name:{zh:'小阿卡纳 · 权杖组',en:'Minor Arcana · Wands'}, icon:'🔥'},
  {id:'swords',name:{zh:'小阿卡纳 · 宝剑组',en:'Minor Arcana · Swords'}, icon:'🗡'},
  {id:'cups',  name:{zh:'小阿卡纳 · 圣杯组',en:'Minor Arcana · Cups'}, icon:'🏆'},
  {id:'pentacles',name:{zh:'小阿卡纳 · 星币组',en:'Minor Arcana · Pentacles'}, icon:'🪙'}
];

let LANG = 'zh';
let REVERSED = false;
let CURRENT_CARD_ID = null;
let DECKS_DATA = [];
let CARDS_DATA = [];

const t = obj => obj[LANG];
const $ = sel => document.querySelector(sel);
const app = $('#app');

async function init(){
  try {
    const deckRes = await fetch('data/decks.json');
    DECKS_DATA = await deckRes.json();
    const cardRes = await fetch('data/cards.json');
    CARDS_DATA = await cardRes.json();
    render();
  } catch (err) {
    console.error("数据加载失败", err);
    app.innerHTML = `<div style="text-align:center;padding:50px;color:#fff;">数据加载失败。</div>`;
  }
}

let musicOn = false;
let audio = new Audio('assets/music/bgm.mp3');
audio.loop = true;
audio.volume = 0.3;

function toast(msg){
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._tid);
  el._tid = setTimeout(()=>el.classList.remove('show'), 2200);
}

function parseRoute(){
  const h = location.hash.replace(/^#\/?/,'');
  return h.split('/').filter(Boolean);
}
function go(path){ location.hash = '#/' + path; }
window.addEventListener('hashchange', ()=>{ REVERSED=false; render(); });

function render(){
  const seg = parseRoute();
  if(seg.length===0){ renderShelf(); }
  else if(seg[0]==='deck' && seg[1]==='classic'){
    if(seg[2]==='list' && seg[3]) renderList(seg[3]);
    else if(seg[2]==='card' && seg[3]) renderDetail(seg[3]);
    else renderCats();
  } else { renderShelf(); }
  updateTopbar();
}

function updateTopbar(){
  $('#langBtn').textContent = LANG==='zh' ? '中 / EN' : 'EN / 中';
  $('#searchInput').placeholder = UI.searchPh[LANG];
  $('#searchBtn').textContent = UI.search[LANG];
  $('#musicBtn').classList.toggle('on', musicOn);
}

function renderShelf(){
  const deck = DECKS_DATA.decks[0];
  app.innerHTML = `
    <div class="shelf-title">${t(UI.siteName)}</div>
    <div class="shelf">
      <div class="book" onclick="go('deck/classic')">
        <div class="book-cover">
          <div class="book-moon">${deck.cover}</div>
          <div class="book-name">${t(deck.name)}</div>
          <div class="book-sub">${t(deck.sub)}</div>
        </div>
      </div>
    </div>
  `;
}

function renderCats(){
  const deck = DECKS_DATA.decks[0];
  const counts = {};
  CATS.forEach(cat=>{ counts[cat.id] = CARDS_DATA.filter(c=>c.arcana===cat.id).length; });
  app.innerHTML = `
    <div class="page-head">
      <button class="btn back-btn" onclick="go('')">${UI.back[LANG]}</button>
      <div class="page-title">${t(deck.name)} · ${UI.cats[LANG]}</div>
    </div>
    <div class="cat-grid">
      ${CATS.map(c=>`
        <div class="cat-card" onclick="go('deck/classic/list/${c.id}')">
          <div class="cat-icon">${c.icon}</div>
          <div class="cat-name">${t(c.name)}</div>
          <div class="cat-count">${counts[c.id]||0} ${UI.count[LANG]}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderList(catId){
  const cat = CATS.find(c=>c.id===catId);
  if(!cat) return renderCats();
  const list = CARDS_DATA.filter(c=>c.arcana===catId);
  app.innerHTML = `
    <div class="page-head">
      <button class="btn back-btn" onclick="go('deck/classic')">${UI.back[LANG]}</button>
      <div class="page-title">${t(cat.name)}</div>
    </div>
    <div class="card-grid" id="cardGrid">
      ${list.map((c,i)=>`
        <div class="mini" data-id="${c.id}" style="animation-delay:${i*0.06}s"
             onclick="go('deck/classic/card/${c.id}')">
          <div class="mini-face">
            ${c.image ? 
              `<img src="${c.image}" alt="${t(c.name)}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;z-index:1;border-radius:8px;">` : 
              `<div class="mini-num" style="position:relative;z-index:2">${c.number}</div>
               <div class="mini-sym" style="position:relative;z-index:2">${c.icon}</div>`
            }
          </div>
          <div class="mini-name">${t(c.name)}</div>
          <div class="mini-sum">${t(c.summary)}</div>
        </div>
      `).join('')}
    </div>
  `;
  if(window._searchTarget && catId===window._searchCat){
    setTimeout(()=>highlightCard(window._searchTarget), 80);
  }
}

function clearAllFlash(){
  document.querySelectorAll('.mini.flash').forEach(el=>{
    el.classList.remove('flash');
    void el.offsetWidth;
  });
}

function highlightCard(id){
  clearAllFlash();
  const el = document.querySelector(`.mini[data-id="${id}"]`);
  if(!el) return;
  el.scrollIntoView({behavior:'smooth', block:'center'});
  el.classList.remove('flash'); void el.offsetWidth;
  el.classList.add('flash');
  window._searchTarget = null;
  window._searchCat = null;
}

function renderDetail(id){
  CURRENT_CARD_ID = id;
  const c = CARDS_DATA.find(x=>x.id===id);
  if(!c) return renderList('major');
  const side = REVERSED ? c.reversed : c.upright;
  const statusCls = REVERSED ? 'rev' : '';
  const statusTxt = REVERSED ? UI.statusRev[LANG] : UI.status[LANG];

  app.innerHTML = `
    <div class="detail">
      <div class="page-head">
        <button class="btn back-btn" onclick="go('deck/classic/list/${c.arcana}')">${UI.back[LANG]}</button>
      </div>
      <div class="stage">
        <div class="big-card ${REVERSED?'reversed':''}" id="bigCard" onclick="flipCard()">
          <div class="big-inner" style="${c.image ? 'padding:0;' : ''}">
            ${c.image ? 
              `<img src="${c.image}" alt="${t(c.name)}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0;border-radius:15px;z-index:1;">` : 
              `<div class="big-num" style="position:relative;z-index:2">${c.number}</div>
               <div class="big-sym" style="position:relative;z-index:2">${c.icon}</div>
               <div class="big-name" style="position:relative;z-index:2">${t(c.name)}</div>`
            }
          </div>
        </div>
      </div>
      <div class="flip-hint">${REVERSED?UI.flipHintRev[LANG]:UI.flipHint[LANG]}</div>

      <div id="detailBody">
        <div class="info-block">
          <div class="status-pill ${statusCls}">${statusTxt}</div>
          <div class="info-label">${REVERSED?UI.reversed[LANG]:UI.upright[LANG]}</div>
          <div class="kw-wrap" style="margin-bottom:14px">
            ${side.keywords[LANG].map(k=>`<span class="kw">${k}</span>`).join('')}
          </div>
          <div class="info-label" style="margin-top:6px">${UI.meaning[LANG]}</div>
          <div class="para">${side.meaning[LANG]}${side.placeholder?` <span style="color:#8b7fae;font-size:12px">${UI.placeholderNote[LANG]}</span>`:''}</div>
          <div class="info-label" style="margin-top:14px">${UI.advice[LANG]}</div>
          <div class="para">${side.advice[LANG]}</div>
        </div>

        <div class="info-block">
          <div class="info-label">${UI.coreSymbols[LANG]}</div>
          <div class="kw-wrap">
            ${c.coreSymbols[LANG].map(k=>`<span class="kw">${k}</span>`).join('')}
          </div>
        </div>

        <div class="info-block">
          <div class="info-label">${UI.description[LANG]}</div>
          <div class="para">${c.description[LANG]}</div>
        </div>

        <div class="info-block">
          <div class="info-label">${UI.visual[LANG]}</div>
          <div class="para">${c.visual.intro[LANG]}</div>
          ${c.visual.items.map(it=>`
            <div class="symbol-item">
              <div class="symbol-title">${it.title[LANG]}</div>
              <div class="symbol-text">${it.text[LANG]}</div>
            </div>
          `).join('')}
          <div class="symbol-item" style="border-left-color:rgba(125,224,192,.5)">
            <div class="symbol-title">${UI.summary[LANG]}</div>
            <div class="symbol-text">${c.visual.summary[LANG]}</div>
          </div>
        </div>

        <div class="info-block">
          <div class="meta-row">
            <div>${UI.element[LANG]}：<b>${c.element[LANG]}</b></div>
            <div>${UI.astrology[LANG]}：<b>${c.astrology[LANG]}</b></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function flipCard(){
  const card = $('#bigCard');
  if(!card || card.dataset.animating==='1') return;
  card.dataset.animating = '1';
  const body = $('#detailBody');
  if(body) body.classList.add('fade-out');

  const targetRev = !REVERSED;
  card.classList.remove('anim-rev','anim-up');
  void card.offsetWidth;
  card.classList.add(targetRev?'anim-rev':'anim-up');

  setTimeout(()=>{
    REVERSED = targetRev;
    renderDetail(CURRENT_CARD_ID);
    const newCard = $('#bigCard');
    if(newCard){
      newCard.dataset.animating='1';
      setTimeout(()=>{ newCard.dataset.animating='0'; }, 120);
    }
  }, 600);
}

function doSearch(){
  const q = $('#searchInput').value.trim().toLowerCase();
  if(!q) return;
  clearAllFlash();

  const scored = CARDS_DATA.map(c=>{
    let score = 0;
    const name = c.name[LANG].toLowerCase();
    const sum = c.summary[LANG].toLowerCase();
    const kws = [...c.upright.keywords[LANG], ...c.reversed.keywords[LANG]].join(' ').toLowerCase();
    const full = (c.description[LANG]+' '+c.visual.intro[LANG]).toLowerCase();
    if(name.includes(q)) score += 100;
    if(kws.includes(q)) score += 40;
    if(sum.includes(q)) score += 20;
    if(full.includes(q)) score += 10;
    return {c, score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);

  if(!scored.length){ toast(UI.notFound[LANG]); return; }
  const best = scored[0].c;

  const targetHash = `#/deck/classic/list/${best.arcana}`;
  if(location.hash === targetHash){
    highlightCard(best.id);
  } else {
    window._searchTarget = best.id;
    window._searchCat = best.arcana;
    go(`deck/classic/list/${best.arcana}`);
  }
}

$('#langBtn').addEventListener('click', ()=>{
  LANG = LANG==='zh'?'en':'zh';
  document.documentElement.lang = LANG;
  render();
});

$('#musicBtn').addEventListener('click', ()=>{
  musicOn = !musicOn;
  if(musicOn) {
    audio.play().catch(()=> toast("请检查 assets/music/bgm.mp3 是否存在"));
    toast(UI.musicOn[LANG]);
  } else {
    audio.pause();
    toast(UI.musicOff[LANG]);
  }
  $('#musicBtn').classList.toggle('on', musicOn);
});

$('#searchBtn').addEventListener('click', doSearch);
$('#searchInput').addEventListener('keydown', e=>{ if(e.key==='Enter') doSearch(); });

init();