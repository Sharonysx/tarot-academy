// Run with Playwright and Google Chrome. Records only go into a fresh, isolated browser context.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {cards,question,reading} from '../engine.js'
const url=process.argv[2]||'http://127.0.0.1:8743/'
const b=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try {
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Shanghai',locale:'zh-CN'})
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await p.clock.setFixedTime(new Date('2026-12-05T04:00:00Z'))
  const sel=s=>p.locator(s),act=a=>sel('[data-act="'+a+'"]').first()
  const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png',fullPage:true})}
  const tap=async a=>{const e=act(a);await e.evaluate(el=>el.scrollIntoView({block:'center'}));await e.tap()}
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rws-study-v1')))
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page width overflow')
  await p.goto(url,{waitUntil:'networkidle'})
  await sel('.paper img').waitFor()
  await fits()
  assert.equal(await sel('nav button').count(),6)
  assert.equal(await sel('.meter b').textContent(),'0 / 78')
  await tap('tab:5')
  assert.equal(await act('finish').count(),0)
  await tap('tab:0')
  await tap('pick:1');assert.match(await sel('h2').textContent(),/魔术师/)
  await tap('pick:0');await tap('zoom')
  assert.equal(await sel('dialog img').evaluate(el=>el.naturalWidth),720)
  await tap('close');await tap('flip');await p.waitForTimeout(600)
  await snap('flip')
  assert.ok(await sel('.paper').evaluate(el=>el.classList.contains('flipped')))
  await sel('.motif summary').nth(1).tap()
  await tap('step')
  for(const v of [0,1,2,3]){
    await tap('step');assert.equal(await sel('.note p').textContent(),cards[0].rev[v]+'。')
  }
  await snap('reverse')
  await tap('step');await tap('step')
  await sel('#reason[open]').waitFor()
  for(let t=0;t<4;t++){
    await tap('topic:'+t)
    for(let x=0;x<11;x++){
      await sel('select').selectOption(String(x))
      assert.equal(await sel('.note p').textContent(),reading(cards[0],t,x).result+'。')
      assert.equal(await sel('.chain li').count(),5)
      assert.ok((await sel('.chain').textContent()).includes(cards[0].visual))
      await fits()
    }
  }
  await snap('lab')
  await tap('step')
  assert.equal(await sel('.twins img').count(),2)
  await tap('partner');await tap('filter:4');await tap('choose:77')
  assert.match(await sel('h2').textContent(),/星币国王/)
  await tap('similar');await tap('step');await snap('combo')
  await tap('step')
  console.log('PASS: flip, zoom, 4 reversals, 44 live position reads, pair selection & combination')
  async function respond(i,t,correct){
    const q=question(i,t)
    const txt=q.opts[correct?0:1].text
    const l=sel('.option').filter({hasText:txt})
    await l.evaluate(el=>el.scrollIntoView({block:'center'}));await l.tap()
    assert.equal(await sel('.option[disabled]').count(),3)
    assert.match(await sel('.note').innerText(),/答案解析/)
    await tap('advance')
  }
  await respond(0,0,false);await respond(0,1,true);await respond(0,2,true)
  assert.deepEqual((await state()).items[0].steps,[0,1,2,3])
  await tap('end');await tap('start:errors');await respond(0,0,true)
  assert.equal((await state()).errors['0-0'].fixed,true)
  await tap('end');await tap('start:single')
  for(let n=0;n<3;n++)await respond(0,n,true)
  await tap('tab:5')
  assert.equal((await state()).items[0].done,undefined)
  await snap('progress')
  await tap('finish')
  assert.equal(await sel('.meter b').textContent(),'1 / 78')
  await p.reload({waitUntil:'networkidle'})
  assert.match(await sel('h2').innerText(),/魔术师/)
  assert.equal(await sel('.meter b').textContent(),'1 / 78')
  await tap('deck');await snap('deck')
  let total=0
  for(let g=0;g<5;g++){await tap('filter:'+g);total+=await sel('.grid button').count()}
  assert.equal(total,78)
  await tap('choose:77');await fits();await tap('flip');await p.waitForTimeout(570);await snap('last')
  assert.ok(await sel('.reverse').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'card back too long')
  await tap('tab:5');assert.equal(await act('finish').count(),0)
  console.log('PASS: wrong answer, retry, completion gate, reload, deck 78, last card')
  await p.clock.setFixedTime(new Date('2026-12-06T04:00:00Z'));await p.reload({waitUntil:'networkidle'})
  await tap('tab:5');await tap('review');await sel('.recall summary').tap();await tap('rate:1')
  const st=await state()
  assert.equal(st.items[0].due,st.start+4)
  await p.clock.setFixedTime(new Date('2026-12-10T04:00:00Z'));await p.reload({waitUntil:'networkidle'})
  await tap('start:week')
  for(let i=0;i<10;i++)await respond(i,i%3,true)
  assert.equal((await state()).quizzes[0].score,10)
  assert.equal(await sel('.meter b').textContent(),'1 / 78')
  await p.clock.setFixedTime(new Date('2026-12-11T04:00:00Z'));await p.reload({waitUntil:'networkidle'})
  await tap('review');await sel('.recall summary').tap();await tap('rate:0')
  assert.equal((await state()).items[0].due,st.start+7)
  await p.clock.setFixedTime(new Date('2026-12-12T04:00:00Z'));await p.reload({waitUntil:'networkidle'})
  assert.match(await sel('h2').innerText(),/命运之轮/)
  console.log('PASS: dates, exam day, all 10 questions, review day, intervals, next week')
  for(const width of [320,360,390,430,768,1280]){
    await p.setViewportSize({width,height:width<390?650:844})
    for(let i=0;i<6;i++){await tap('tab:'+i);await fits()}
  }
  assert.deepEqual(errors,[])
  console.log('PASS: all six modules at six viewport widths; no JS/HTTP errors')
}finally{await b.close()}
