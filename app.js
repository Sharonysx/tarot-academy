import {cards,combination,groups,suit,img,topics,reversals,positions,reading,localDay,dateLabel,weekCards,schedule,ready,complete,finish,review,dueCards,question} from './engine.js'
import icon from './icons.js'
import {sky} from './sky.js'

const $=s=>document.querySelector(s)
const tabs=['牌意记忆','正逆位理解','场景实验室','牌意对比','实战考核','完成检查']
const short=['记忆','正逆位','场景','对比','考核','进度']
const symbols=['BookOpen','ArrowDownUp','FlaskConical','Columns2','ClipboardCheck','CircleCheckBig']
const key='rws-study-v1'
let db, storage=true
try { db=JSON.parse(localStorage.getItem(key)) } catch {storage=false}
db ||= {start:localDay(),items:{},errors:{},quizzes:{}}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db))}catch{storage=false}
  if(!storage)toast('当前浏览器无法保存学习记录，请允许本地存储')
}
let timer
function toast(msg){
  clearTimeout(timer)
  $('#notice').textContent=msg
  $('#notice').classList.add('show')
  timer=setTimeout(()=>$('#notice').classList.remove('show'),2900)
}
save()
const today=()=>schedule(localDay()-db.start)
const due=()=>dueCards(db.items,localDay())
const count=()=>Object.values(db.items).filter(complete).length
const item=i=>db.items[i]??={steps:[]}
const passed=(i,n)=>db.items[i]?.steps.includes(n)
const mark=(i,n)=>{if(!passed(i,n))item(i).steps.push(n);save()}
const pair=i=>[i-i%2,i-i%2+1]
const near=i=>cards.findIndex(d=>d.name===cards[i].contrast)
const list=(a,f)=>a.map(f).join('')
const tag=(s,cl='')=>`<span class="tag ${cl}">${s}</span>`
const art=sky()
let id=today().pair.find(i=>!complete(db.items[i]))??today().pair[0]??(today().mode==='复习'?due()[0]:undefined)??weekCards(today().week)[0]
let tab=today().mode==='考核'?4:['复习','巩固'].includes(today().mode)?5:0
let topic=0,pos=0,other=near(id),combo=false,flipped=false,rev=-1,seen=new Set(),labOpen=false,compareRead=false
let deckTarget='',quiz=null,reviewing=null,calWeek=today().week
const dialog=$('dialog')
function btn(act,body,cls='',extra=''){
  return `<button type="button" data-act="${act}" class="${cls}" ${extra}>${body}</button>`
}
function selectCard(i,target=0){
  id=i;other=near(i);flipped=false;rev=-1;seen.clear();labOpen=false;combo=false;compareRead=false
  tab=target;calWeek=Math.floor(i/10);render(true)
}
function selectTab(n){
  tab=n
  if(n===5)calWeek=Math.floor(id/10)
  if(n===4&&quiz?.ended)quiz=null
  render(true)
}
function render(top=false){
  const plan=today(), total=count(), isToday=plan.pair.includes(id)
  $('#library').innerHTML=icon('LayoutGrid',17)+'全部牌卡'
  $('#meter').innerHTML=btn('tab:5',`<span>学习进度</span><b>${total} <em>/ 78</em></b><i><u style="width:${100*total/78}%"></u></i>`,'meter',`aria-label="学习进度，已完成 ${total} 张，共 78 张"`)
  const [a,b]=pair(id), isLesson=tab<4
  const title=isLesson?(isToday?'今日学习':'自由研习'):tabs[tab]
  $('#today').innerHTML=`<div class="title"><h1>${title}</h1>${isLesson&&!isToday?btn('today','回到今日'+icon('RotateCcw',14),'back'):tag('第 '+(plan.week+1)+' 周 <i></i> '+(plan.mode==='学习'?'第 '+(plan.day+1)+' 天':plan.mode+'日'),'day')}</div>`+
    (isLesson?`<div class="pair">${list([a,b],i=>btn('pick:'+i,`<img src="${img(i)}" alt="">${cards[i].name}${complete(db.items[i])?icon('Check',14):''}`,(i===id?'chosen ':'')+(cards[i].name.length>=4?'long':''),`aria-pressed="${i===id}"`))}</div>`:
    btn('tab:0',icon('ArrowLeft',16)+'继续学习','back'))
  $('nav').innerHTML=list(tabs,(name,n)=>btn('tab:'+n,icon(symbols[n],19)+'<span>'+name+'</span><small>'+short[n]+'</small>',tab===n?'active':'',`aria-label="${name}" aria-pressed="${tab===n}"`))
  const c=cards[id]
  $('#content').innerHTML=tab<4?`<div class="lesson ${tab===3?'dual':''}">${stage(c)}<section class="copy">${[memory,upright,lab,compare][tab](c)}</section></div>`:tab===4?exam():progress()
  if(top)window.scrollTo(0,0)
}
function stage(c) {
  const side=tab===3
  const back=`<div class="reverse"><small>✧　${c.en}　✧</small><strong>${c.name}</strong><div>${c.keys.join(' · ')}</div><p>${c.link}</p></div>`
  return `<div class="stage">${art}
    ${btn('zoom',icon('ZoomIn',20),'zoom','aria-label="放大牌面"')}
    ${side?`<div class="twins">${list([id,other],i=>btn('zoom:'+i,`<img src="${img(i)}" alt="${cards[i].name}"><strong>${cards[i].name}</strong>`))}</div>`:
    `<button type="button" class="paper ${flipped&&tab===0?'flipped':''} ${rev>=0&&tab===1?'inverted':''}" data-act="${tab===0?'flip':tab===1?'turn':'zoom'}" aria-label="${tab===0?'翻卡记忆':tab===1?'切换正逆位':'查看牌面'}"><span class="card3"><img src="${img(id)}" alt="${c.name}牌面">${tab===0?back:''}</span></button>`}
    ${side?btn('partner',icon('RefreshCw',16)+'更换对比牌','hint'):btn(['flip','turn','zoom'][tab],icon(['FlipHorizontal2','RotateCw','ZoomIn'][tab],16)+[flipped?'翻回正面':'点击牌面翻卡',rev<0?'转到逆位':'转到正位','放大查看画面'][tab],'hint')}
  </div>`
}
function head(c,full=false){
  const num=id<22?String(id).padStart(2,'0'):['A','02','03','04','05','06','07','08','09','10','侍从','骑士','王后','国王'][(id-22)%14]
  return `<div class="eyebrow"><span>✦</span> ${suit(id)?'小阿卡纳 · '+groups[suit(id)]+'牌组':groups[0]} <i></i> ${num}</div>
  <h2>${c.name} <em>${c.en}</em></h2>`+(full?`<div class="keywords">${list(c.keys,w=>tag(w))}</div>`:'')
}
function next(text){
  return btn('step',text+icon('ArrowRight',18),'primary next')
}
function memory(c){
  return head(c,true)+`<div class="line-title">${icon('Sparkles',18)}图案象征</div>
  <div class="motifs">${list([[c.visual,c.link],...c.more],([s,d],i)=>`<details class="motif" ${i===0?'open':''}><summary><span class="diamond"></span>${s}${icon('ChevronDown',17)}</summary><p>${d}。</p></details>`)}</div>
  ${next(passed(id,0)?'继续学习正逆位':seen.has('flip')?'记住了，学习正逆位':'翻卡回忆')}`
}
function upright(c){
  const labels=['正位',...reversals]
  return head(c)+`<div class="switch two">${list(['正位','逆位'],(s,i)=>btn('rev:'+(i?Math.max(rev,0):-1),s,(rev>=0)===!!i?'on':''))}</div>`+
    (rev<0?`<h3>从画面读正位</h3><p>${c.visual}。</p><p>${c.link}。</p><div class="keywords">${list(c.keys,k=>tag(k))}</div>`:
    `<h3>逆位的四种读法</h3><div class="switch four">${list(reversals,(s,i)=>btn('rev:'+i,s+(seen.has(i)?' ✓':''),rev===i?'on':''))}</div>
    <div class="note"><b>${['动力还不够','动力用过了头','有意愿，难行动','力量转向内在'][rev]}</b><p>${c.rev[rev]}。</p></div><p class="muted">对照正位 · ${c.link}。</p>`)+
    next(rev<0?'查看逆位':reversals.some((_,i)=>!seen.has(i))?'继续理解「'+labels[reversals.findIndex((_,i)=>!seen.has(i))+1]+'」':'进入场景实验室')
}
function lab(c){
  const r=reading(c,topic,pos)
  return head(c)+`<div class="switch four topics">${list(topics,(s,i)=>btn('topic:'+i,icon(['Heart','BriefcaseBusiness','Coins','Sun'][i],16)+s,i===topic?'on':''))}</div>
  <label class="position">牌阵位置<select aria-label="牌阵位置">${list(positions,(s,p)=>`<option value="${p}" ${p===pos?'selected':''}>${s}</option>`)}</select>${icon('ChevronDown',16)}</label>
  <div class="note"><b>${r.question}</b><p>${r.result}。</p></div>
  <details id="reason" ${labOpen?'open':''}><summary>${icon('Orbit',18)}查看完整推导${icon('ChevronDown',16)}</summary>
  <ol class="chain">${list(r.steps,([s,d],i)=>`<li><b>${s}</b><p>${i===3?r.rule:i===2&&r.result.includes(c.scenes[topic][1])?c.scenes[topic][0]:d}。</p></li>`)}</ol></details>`+next(labOpen?'继续牌意对比':'展开推导过程')
}
function compare(c){
  const d=cards[other],standard=other===near(id)
  return `<div class="eyebrow">✦ 双牌研习</div><h2 class="duo">${c.name} <em>×</em> ${d.name}</h2>
  <div class="switch two">${btn('compare:0','相似牌辨析',!combo?'on':'')}${btn('compare:1','组合牌解读',combo?'on':'')}</div>
  ${combo?`<div class="switch four">${list(topics,(s,i)=>btn('topic:'+i,s,i===topic?'on':''))}</div>
  <div class="note"><b>由「${c.keys[0]}」走向「${d.keys[0]}」</b><p>${combination(id,other,topic)}。</p></div>
  <details><summary>两张牌如何连起来${icon('ChevronDown',16)}</summary><p>${c.visual}。这张牌描述起点。${c.scenes[topic][0]}。</p><p>${d.visual}。把它放在回应位。${d.scenes[topic][0]}。</p></details>`:
  `<p class="contrast"><b>${c.name}</b>${c.link}。</p><p class="contrast"><b>${d.name}</b>${d.link}。</p>
   <div class="note"><b>辨析关键</b><p>${standard?c.pivot:near(other)===id?d.pivot:'看到「'+c.visual+'」时，抓住「'+c.keys[0]+'」；换成「'+d.visual+'」时，重心转向「'+d.keys[0]+'」'}。</p></div>
   ${standard?'':btn('similar','回到相似牌 · '+cards[near(id)].name,'link')}`}
  ${next(!combo?'看看组合牌意':compareRead?'进入实战考核':'查看相似牌辨析')}`
}

function startQuiz(mode){
  const week=Math.floor(id/10)
  const queue=mode==='single'?[0,1,2].map(t=>[id,t]):mode==='week'?weekCards(week).map(i=>[i,(i+week)%3]):Object.values(db.errors).map(x=>[x.id,x.t])
  if(!queue.length)return
  quiz={mode,queue,index:0,score:0,week}
  loadQuestion()
}
function loadQuestion(){
  const q=quiz
  const [i,t]=q.queue[q.index]
  q.q=question(i,t)
  const a=q.q.opts
  for(let j=a.length-1;j>0;j--){
    const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]
  }
  q.choice=null;render(true)
}
function answer(n){
  if(!quiz||quiz.choice!==null||quiz.ended)return
  const q=quiz, [i,t]=q.queue[q.index], ref=i+'-'+t
  q.choice=n
  const opt=q.q.opts[n]
  if(opt.correct){
    q.score++
    if(db.errors[ref])db.errors[ref].fixed=true
  }else{
    db.errors[ref]={id:i,t,wrong:opt.text,day:localDay(),fixed:false}
  }
  if(q.index===q.queue.length-1){
    if(q.mode==='single'&&q.score===3)mark(i,4)
    if(q.mode==='week')db.quizzes[q.week]={score:q.score,total:q.queue.length}
  }
  save();render()
}
function exam(){
  const errors=Object.values(db.errors)
  if(!quiz){
    const w=Math.floor(id/10),last=db.quizzes[w]
    return `<div class="panels"><section class="panel"><h3>${icon('ClipboardCheck')}选择考核</h3>
      ${btn('start:single','<div><strong>'+cards[id].name+' · 单牌考核</strong><small>3 题全对，通过本牌检查</small></div>'+icon('ChevronRight'),'row')}
      ${btn('start:week','<div><strong>第 '+(w+1)+' 周考核</strong><small>'+weekCards(w).length+' 张牌，每张 1 题'+(last?' · 上次答对 '+last.score+' 题':'')+'</small></div>'+icon('ChevronRight'),'row')}
      <p class="muted">逐题作答后可查看解析。周考独立记录成绩。</p></section>
      <section class="panel"><h3>${icon('ListChecks')}错题记录 ${tag(errors.length+' 题')}</h3>
      ${errors.length?btn('start:errors','重练错题'+icon('ArrowRight',16),'primary')+list(errors.reverse(),x=>{
        const q=question(x.id,x.t)
        return `<details><summary>${cards[x.id].name} · ${['看图','场景','逆位'][x.t]}${tag(x.fixed?'已订正':'待订正')}${icon('ChevronDown',16)}</summary><p>${q.query}</p><p>曾选 · ${q.opts.find(o=>o.text===x.wrong)?.text??"旧版选项"}</p><p>正确答案 · ${q.opts[0].text}</p><p>${q.why}。</p></details>`
      }):'<p class="muted">还没有错题。答错的题会保存在这里，方便重新练习。</p>'}</section></div>`
  }
  const q=quiz, total=q.queue.length, single=q.mode==='single', perfect=q.score===total
  if(q.ended)return `<section class="panel narrow"><h3>${perfect?'全部答对':'本轮成绩'}</h3><h2>${q.score} / ${total}</h2>
    <p>${single&&perfect?'已通过'+cards[id].name+'的单牌考核。':perfect?'本轮练习已结束。':'错题与解析已保存到错题记录。'}</p>
    ${btn(single&&perfect?'tab:5':perfect?'end':'start:'+q.mode,(single&&perfect?'查看完成检查':perfect?'返回考核':'再练一次')+icon('ArrowRight',16),'primary')}
    ${btn('end','查看考核与错题','link')}</section>`
  const selected=q.q.opts[q.choice]
  return `<section class="panel narrow"><div class="between"><div class="eyebrow">第 ${q.index+1} / ${total} 题</div>${btn('end','退出本轮','link')}</div>
    <h3>${q.q.query}</h3>
    ${list(q.q.opts,(o,k)=>btn('answer:'+k,`<b>${'ABC'[k]}</b><span>${o.text}</span>${selected&&o.correct?icon('Check',18):q.choice===k?icon('X',18):''}`,'option '+(selected&&o.correct?'correct':q.choice===k?'wrong':''),selected?'disabled':''))}
    ${selected?`<div class="note" aria-live="polite"><b>${selected.correct?'回答正确':'再想一想'} · 答案解析</b><p>${selected.correct?'':selected.reason+'。'}${q.q.why}。</p></div>${btn('advance',(q.index+1===total?'查看成绩':'下一题')+icon('ArrowRight',16),'primary next')}`:''}</section>`
}
function progress(){
  const d=due(),current=item(id),done=complete(current),plan=today()
  if(reviewing!==null){
    const c=cards[reviewing]
    return `<section class="panel narrow recall"><div class="between"><h3>间隔复习</h3>${btn('leaveReview','退出复习','link')}</div>
    <img src="${img(reviewing)}" alt="${c.name}"><p>先想想这张牌的关键画面和牌意。</p>
    <details><summary>揭晓牌意${icon('ChevronDown',16)}</summary><h3>${c.name} · ${c.keys.join(' / ')}</h3><p>${c.visual}。${c.link}。</p>
    <div class="actions">${btn('rate:0','再学一次','outline')}${btn('rate:1','记得','primary')}</div></details></section>`
  }
  const all=Object.values(db.items).filter(complete).sort((a,b)=>a.due-b.due)
  return `<div class="panels">
    <section class="panel"><h3>${icon('CircleCheckBig')}${cards[id].name}${tag(done?'已完成':current.steps.length+' / 5 项')}</h3>
      ${list(['翻卡回忆','正位与四种逆位','展开场景推导','辨析与组合解读','通过单牌考核'],(s,n)=>btn('check:'+n,icon(passed(id,n)?'CircleCheckBig':'Circle',18)+s+icon('ChevronRight',16),'check '+(passed(id,n)?'ok':'')))}
      ${done?`<p class="muted">已于 ${dateLabel(current.done)} 完成，下次复习在 ${dateLabel(current.due)}。</p>`:
      btn(ready(current)?'finish':'resume',(ready(current)?'确认完成'+cards[id].name:'继续未完成的学习')+icon('ArrowRight',17),'primary next')}
      ${done?btn('nextCard','学习下一张'+icon('ArrowRight',16),'outline next'):''}
    </section>
    <div><section class="panel"><h3>${icon('RefreshCw')}间隔复习${tag(d.length+' 张到期')}</h3>
      <p class="muted">完成后按 1、3、7、14、30 天间隔复习。忘记的牌会在次日重现。</p>
      ${d.length?btn('review','复习'+cards[d[0]].name+icon('ArrowRight',16),'primary'):all.length?'<p>下次复习 · '+dateLabel(all[0].due)+'</p>':'<p>还没有到期的牌。</p>'}
    </section>
    <section class="panel schedule"><div class="between"><h3>${icon('CalendarDays')}第 ${calWeek+1} 周</h3><div>${btn('week:-1',icon('ChevronLeft',18),'square','aria-label="上一周" '+(calWeek===0?'disabled':''))}${btn('week:1',icon('ChevronRight',18),'square','aria-label="下一周" '+(calWeek===7?'disabled':''))}</div></div>
    <p class="muted">共完成 ${count()} / 78 张 · 每周 5 天学习，1 天考核，1 天复习</p>
    ${list(Array.from({length:7},(_,n)=>schedule(calWeek*7+n)),(x,n)=>btn('day:'+n,`<span>第 ${n+1} 天</span><b>${x.pair.length?x.pair.map(i=>cards[i].name).join('、'):x.mode==='巩固'?'巩固本周 8 张牌':x.mode==='考核'?'本周考核':'间隔复习'}</b>${x.pair.length&&x.pair.every(i=>complete(db.items[i]))?icon('Check',15):icon('ChevronRight',15)}`,'plan '+(plan.week===calWeek&&plan.day===n&&localDay()-db.start<56?'current':'')))}
    </section></div>
  </div>`
}
function openDeck(target,group){
  deckTarget=target
  dialog.className='library'
  const title=target==='other'?'选择对比牌':target==='consolidate'?'本周巩固':'全部牌卡'
  const deck=target==='consolidate'?weekCards(calWeek):cards.map((_,i)=>i).filter(i=>suit(i)===group)
  dialog.innerHTML=`<div class="dialogHead"><div class="between"><h3 id="dialog-title">${title}</h3>${btn('close',icon('X'),'square','aria-label="关闭"')}</div>
    ${target==='consolidate'?'':`<div class="filters">${list(groups,(s,i)=>btn('filter:'+i,s,group===i?'on':''))}</div>`}</div>
    <div class="grid">${list(deck,i=>btn('choose:'+i,`<img loading="lazy" src="${img(i)}" alt=""><span>${cards[i].name}</span>${complete(db.items[i])?icon('CircleCheckBig',15):''}`,i===(target==='other'?other:id)?'selected':'',target==='other'&&i===id?'disabled':''))}</div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function zoom(n){
  dialog.className='full'
  dialog.innerHTML=`<span id="dialog-title" hidden>${cards[n].name}大图</span>${btn('close',icon('X'),'square','aria-label="关闭"')}<img src="${img(n)}" alt="${cards[n].name}" class="${tab===1&&rev>=0?'rotate':''}">`
  dialog.showModal()
}
function flip(){
  flipped=!flipped;seen.add('flip')
  $('.paper').classList.toggle('flipped',flipped)
  $('.hint').innerHTML=icon('FlipHorizontal2',16)+(flipped?'翻回正面':'点击牌面翻卡')
  $('.next').innerHTML='记住了，学习正逆位'+icon('ArrowRight',18)
}
function setRev(k){rev=k;seen.add(k);render()}
function step(){
  if(tab===0&&!seen.has('flip')&&!passed(id,0)){flip();$('.paper').scrollIntoView({block:'nearest'});return}
  if(tab===1){
    const missing=reversals.findIndex((_,i)=>!seen.has(i))
    if(missing!==-1){setRev(missing);return}
    if(rev<0){setRev(0);return}
  }
  if(tab===2&&!labOpen){$('#reason').open=true;$('#reason').scrollIntoView({block:'nearest'});return}
  if(tab===3){
    if(!combo){compareRead=true;combo=true;render();return}
    if(!compareRead){combo=false;compareRead=true;render();return}
  }
  mark(id,tab)
  if(tab===3){tab=4;startQuiz('single')}else selectTab(tab+1)
}
document.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
  const b=e.target.closest('button[data-act]')
  if(!b||b.disabled)return
  const [action,value]=b.dataset.act.split(':'),n=Number(value)
  switch(action){
    case 'deck':openDeck('main',suit(id));break
    case 'partner':openDeck('other',suit(other));break
    case 'filter':openDeck(deckTarget,n);break
    case 'close':dialog.close();break
    case 'choose':
      dialog.close()
      if(deckTarget==='other'){other=n;compareRead=false;combo=false;render()}
      else {quiz=null;reviewing=null;selectCard(n,tab<4?tab:0)}
      break
    case 'zoom':zoom(value===undefined?id:n);break
    case 'pick':if(n!==id){quiz=null;reviewing=null;selectCard(n,tab)}break
    case 'tab':if(n!==tab){reviewing=null;selectTab(n)}break
    case 'today':{
      const p=today();quiz=null;reviewing=null
      selectCard(p.pair.find(i=>!complete(db.items[i]))??p.pair[0]??weekCards(p.week)[0],p.mode==='考核'?4:p.pair.length?0:5)
      break
    }
    case 'step':step();break
    case 'flip':flip();break
    case 'turn':setRev(rev<0?0:-1);break
    case 'rev':setRev(n);break
    case 'topic':topic=n;render();break
    case 'similar':other=near(id);combo=false;compareRead=false;render();break
    case 'compare':compareRead=true;combo=!!n;render();break
    case 'start':startQuiz(value);break
    case 'answer':answer(n);break
    case 'advance':if(quiz?.choice!=null&&!quiz.ended){
      if(quiz.index+1<quiz.queue.length){quiz.index++;loadQuestion()}
      else{quiz.ended=true;render(true)}
    }break
    case 'end':quiz=null;render(true);break
    case 'check':quiz=null;selectTab(n);break
    case 'resume':quiz=null;selectTab([0,1,2,3,4].find(k=>!passed(id,k)));break
    case 'finish':if(finish(item(id),localDay())){save();render();toast(cards[id].name+'已完成，明天开始复习')}break
    case 'nextCard':{
      const next=cards.findIndex((_,i)=>i>id&&!complete(db.items[i]))
      const nextId=next<0?cards.findIndex((_,i)=>!complete(db.items[i])):next
      if(nextId<0)toast('78 张牌均已完成')
      else{quiz=null;selectCard(nextId)}
      break
    }
    case 'week':calWeek=Math.min(7,Math.max(0,calWeek+n));render();break
    case 'day':{
      const p=schedule(calWeek*7+n)
      if(p.pair.length){quiz=null;selectCard(p.pair.find(i=>!complete(db.items[i]))??p.pair[0])}
      else if(n===5){quiz=null;selectCard(weekCards(calWeek)[0],4);startQuiz('week')}
      else if(n===6){if(due().length){reviewing=due()[0];render(true)}else toast('目前没有到期的牌')}
      else openDeck('consolidate',0)
      break
    }
    case 'review':reviewing=due()[0]??null;render(true);break
    case 'leaveReview':reviewing=null;render(true);break
    case 'rate':if(reviewing!==null&&review(item(reviewing),localDay(),!!n)){
      const when=dateLabel(item(reviewing).due)
      save();reviewing=due()[0]??null;render(true);toast('下次复习 · '+when)
    }break
  }
})
document.addEventListener('change',e=>{
  if(e.target.matches('.position select')){pos=Number(e.target.value);render()}
})
document.addEventListener('toggle',e=>{
  if(e.target.id==='reason'&&e.target.isConnected){
    labOpen=e.target.open
    $('.next').innerHTML=(labOpen?'继续牌意对比':'展开推导过程')+icon('ArrowRight',18)
  }
},true)
render()
