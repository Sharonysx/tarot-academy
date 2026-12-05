import icon from './icons.js'
import { img, topics, positions } from './engine.js'
import { lessonFor, lookup, sides, roles } from './lab-content.js'

const chevron=icon('ChevronDown',17)
const symbols=['Heart','BriefcaseBusiness','Coins','Sun']
const section=(n,title,body)=>`<section class="lab-block" data-region="${n}"><h3><span>0${n}</span>${title}</h3>${body}</section>`
const explanation=(label,text)=>`<div class="lab-reason"><b>${label}</b><p>${text}。</p></div>`
const rows=(labels,values)=>`<dl>${labels.map((label,i)=>`<div><dt>${label}</dt><dd>${values[i]}</dd></div>`).join('')}</dl>`
const control=(key,items,chosen,label)=>`<div role="group" aria-label="${label}" class="switch lab-${key}">${items.map((s,i)=>`<button type="button" data-lab="${key}" value="${i}" aria-pressed="${i===chosen}" class="${i===chosen?'on':''}">${s}</button>`).join('')}</div>`

function heading(lesson,art){
  const {id,name,core,side}=lesson
  return `<div class="lab-head">
    <button type="button" data-act="zoom" class="stage lab-art ${side?'inverted':''}" aria-label="放大${name}${sides[side]}牌面">
      ${art}<span class="paper"><span class="card3"><img src="${img(id)}" alt="${name} · ${sides[side]}"></span></span>
      <span class="zoom">${icon('ZoomIn',18)}</span>
    </button>
    <div class="lab-intro"><h2>${name}<small>场景实验室</small></h2>
      <p aria-live="polite">${core}。</p>
      ${control('side',sides,side,'牌面方向')}
    </div>
  </div>`
}
function mapping(l){
  return section(1,'场景映射',l.scenes.map((s,i)=>`<details data-fold="map-${i}" class="lab-scene">
    <summary><b>${icon(symbols[i],17)}${s.topic}</b><span>${s.answers[0]}。</span>${chevron}</summary>
    <div class="lab-explain">
      ${explanation('画面依据',s.image+'。'+s.inference)}
      ${explanation('推到'+s.topic,s.mapping+'。'+(l.side?s.answers[2]:s.answers[3]))}
    </div>
  </details>`).join(''))
}
function groups(l){
  return section(2,'位置转换',l.groups.map(g=>`<article class="lab-group">
    <h4>${g.title}</h4>${rows(g.labels,g.values)}
    <div class="lab-basis"><p><b>读法</b>${g.rule}。</p><p><b>依据</b>${g.evidence}。</p></div>
  </article>`).join(''))
}
function examples(l){
  return section(3,'综合示范',l.scenes.map((s,i)=>`<details data-fold="case-${i}" class="lab-case">
    <summary><span>${s.question}？</span>${chevron}</summary>
    <div class="lab-explain">
      <div class="eyebrow">${s.topic} · ${s.role}位 · ${sides[l.side]}</div>
      ${explanation('参考解读',s.focus===2?s.response:s.response+'。'+s.next)}
      ${explanation('牌面依据',s.image+'。'+s.inference)}
      ${explanation('推导过程',s.guide+'。'+s.path)}
    </div>
  </details>`).join(''))
}
function contrast(l,index){
  const s=l.scenes[index]
  const why=l.side?
    ['从已经发生的动作，辨认失衡的迹象','追问这个偏差让人忽略了什么条件','把刚才漏掉的条件补回来','推演这种倾向持续下去的影响']:
    ['把画面里的动作对应到眼下的事','从同一个动作里找容易漏看的条件','把画面里的启发变成手边能做的事','沿着当前的方向，推演可能的下一步']
  const basis=l.id===0&&!l.side?'愚人背着轻便的包袱走向崖边，终点还看不见。轻装让他容易迈步，也让他少了一些准备':l.evidence
  return section(4,'同牌不同位置对比',
    control('compare',topics,index,'对比场景')+
    `<div class="lab-basis shared"><b>共同画面依据</b><p>${basis}。</p></div>
    <dl class="lab-contrast">${roles.map((role,i)=>`<div><dt>${role}</dt><dd>${s.answers[i]}<small>${why[i]}</small></dd></div>`).join('')}</dl>`)
}
function advanced(l,state){
  const {query=0,position=0}=state
  const r=lookup(l,query,position)
  return `<details data-fold="query" class="lab-advanced">
    <summary>${icon('FlaskConical',18)}完整查询<small>进阶 · 88 种组合</small>${chevron}</summary>
    ${control('query',topics,query,'查询场景')}
    <label class="position">牌阵位置<select aria-label="牌阵位置">${positions.map((s,p)=>`<option value="${p}" ${p===position?'selected':''}>${s}</option>`).join('')}</select>${chevron}</label>
    <div class="note" aria-live="polite"><div class="eyebrow">${l.name} · ${sides[l.side]} · ${topics[query]} · ${positions[position]}</div><b>${r.question}</b><p>${r.result}。</p></div>
    <details data-fold="chain"><summary>${icon('Orbit',18)}查看完整推导${chevron}</summary>
      <ol class="chain">${r.steps.map(([s,d],i)=>`<li><b>${s}</b><p>${i===3?r.rule:d}。</p></li>`).join('')}</ol>
    </details>
  </details>`
}

// The module has no storage access. The surrounding course owns step confirmation.
export function mountLab(root,id,art,state,next){
  const open=state.open??=new Set()
  const cta=()=>state.read?'继续牌意对比':'展开一条推导'
  function draw(){
    const l=lessonFor(id,state.side??0)
    root.innerHTML=heading(l,art)+`<div class="lab-body">
      ${mapping(l)}${groups(l)}${examples(l)}${contrast(l,state.compare??1)}
      ${advanced(l,state)}${next(cta())}</div>`
    for(const fold of root.querySelectorAll('[data-fold]'))fold.open=open.has(fold.dataset.fold)
  }
  function update(key,value){
    if(state[key]===value)return
    // Preserve the reader's paragraph when a change in wording changes content height.
    const top=root.querySelector('.lab-head').getBoundingClientRect()
    const y=top.width>=root.clientWidth-2?top.bottom+12:Math.max(30,top.top+10)
    const anchor=[...root.querySelectorAll('.lab-body [data-fold],.lab-body article,.lab-body [data-region="4"],.lab-body h3')]
      .find(el=>el.getBoundingClientRect().bottom>y&&el.getBoundingClientRect().top<innerHeight)
    const oldY=anchor?.getBoundingClientRect().top
    const selector=anchor?.dataset.fold?'[data-fold="'+anchor.dataset.fold+'"]':null
    const index=anchor?[...root.querySelectorAll('.lab-body article,.lab-body section,.lab-body h3')].indexOf(anchor):-1
    const focus=key==='position'?'select':'[data-lab="'+key+'"][value="'+value+'"]'
    state[key]=value
    draw()
    const match=selector?root.querySelector(selector):root.querySelectorAll('.lab-body article,.lab-body section,.lab-body h3')[index]
    if(match&&scrollY>0)window.scrollBy(0,match.getBoundingClientRect().top-oldY)
    root.querySelector(focus)?.focus({preventScroll:true})
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button[data-lab]')
    if(button)update(button.dataset.lab,Number(button.value))
  })
  root.addEventListener('change',e=>{if(e.target.matches('select'))update('position',Number(e.target.value))})
  root.addEventListener('toggle',e=>{
    const fold=e.target
    if(!fold.isConnected||!fold.dataset.fold)return
    if(fold.open)open.add(fold.dataset.fold)
    else open.delete(fold.dataset.fold)
    if(fold.open&&fold.dataset.fold!=='query'){
      state.read=true
      root.querySelector('.next').innerHTML=cta()+icon('ArrowRight',18)
    }
  },true)
  draw()
}
