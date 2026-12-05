// In an isolated browser, exercise an existing course record and every lab card.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { cards, img, suit } from '../engine.js'
import { lessonFor } from '../lab-content.js'

const url=process.argv[2]||'http://127.0.0.1:8743/'
const safari=process.env.WEBKIT==='1'
const browser=safari?await webkit.launch():await chromium.launch({channel:'chrome'})
const key='rws-study-v1'
const problems=[]
try{
  const p=await browser.newPage({...devices['iPhone 13'],timezoneId:'Asia/Shanghai',locale:'zh-CN'})
  p.setDefaultTimeout(30000)
  p.setDefaultNavigationTimeout(90000)
  p.on('pageerror',e=>problems.push(e.message))
  p.on('response',r=>{if(r.status()>=400)problems.push(r.url())})
  const old=JSON.stringify({start:20792,items:{0:{steps:[0,1,2,3,4],level:2,due:20816,done:20798},13:{steps:[0,1]}},errors:{'13-1':{id:13,t:1,day:20797,wrong:cards[12].scenes[2][1],fixed:false}},quizzes:{0:{score:7,total:10}}})
  await p.addInitScript(({key,old})=>{if(!localStorage.getItem(key))localStorage.setItem(key,old)},{key,old})
  await p.goto(url,{waitUntil:'networkidle'})
  const stored=()=>p.evaluate(key=>localStorage.getItem(key),key)
  assert.equal(await stored(),old)
  await p.locator('nav [data-act="tab:2"]').tap()
  await p.locator('.lab-head').waitFor()
  for(const width of [320,375,390,430,768,1280]){
    await p.setViewportSize({width,height:width<375?640:844})
    const widths=[]
    for(let i=0;i<78;i++){
      const results=await p.evaluate(async({i,group})=>{
        const el=s=>document.querySelector(s)
        const act=a=>el('[data-act="'+a+'"]').click()
        act('deck');act('filter:'+group);act('choose:'+i)
        await new Promise(resolve=>requestAnimationFrame(resolve))
        const result=[]
        for(let side=0;side<2;side++){
          el('[data-lab=side][value="'+side+'"]').click()
          const overflow=[...document.querySelectorAll('.lab,.lab .switch,.lab .switch button,.lab summary,.lab-group,.lab-intro')]
            .some(x=>x.scrollWidth>x.clientWidth+1)
          const face=el('.lab-art img')
          result.push({core:el('.lab-intro p').textContent,source:face.getAttribute('src'),
            groups:[...document.querySelectorAll('.lab-group dd')].map(d=>d.textContent),
            overflow:overflow||document.documentElement.scrollWidth>innerWidth+1,
            height:el('.lab-head').offsetHeight,open:document.querySelectorAll('.lab details[open]').length})
        }
        return result
      },{i,group:suit(i)})
      for(const [side,r] of results.entries()){
        const l=lessonFor(i,side)
        assert.equal(r.core,l.core+'。')
        assert.deepEqual(r.groups,l.lines)
        assert.equal(r.open,0)
        assert.equal(r.source,img(i))
        assert.equal(r.overflow,false,[width,i,side].join('/'))
        widths.push(r.height)
      }
    }
    console.log(width+'px · 78 cards × both sides · no overflow · sticky height ≤ '+Math.max(...widths))
  }
  assert.equal(await stored(),old)
  await p.reload({waitUntil:'networkidle'})
  assert.equal(await stored(),old)
  assert.equal(await p.locator('.meter b').innerText(),'1 / 78')
  assert.deepEqual(problems,[])
  console.log('PASS: original progress, due date, mistakes and weekly exams intact across reload')
}finally{await browser.close()}
