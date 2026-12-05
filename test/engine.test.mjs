import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import {
  cards, combination, groups, suit, img, topics, reversals, positions, reading, question,
  localDay, dateLabel, weekCards, schedule, ready, complete, dueCards, finish, review
} from '../engine.js'

const ids = Array.from({length:78}, (_,i) => i)
const steps = [0,1,2,3,4]
function content(value, label) {
  assert.equal(typeof value, 'string', label)
  assert.ok(value.trim(), label)
  assert.doesNotMatch(value, /undefined|null|TODO|待补|待完善|占位/, label)
}

test('78 张牌按韦特顺序排列，每张都有图案、四种逆位、四个场景和可跳转的相似牌', () => {
  const major = '愚人 魔术师 女祭司 皇后 皇帝 教皇 恋人 战车 力量 隐士 命运之轮 正义 倒吊人 死神 节制 恶魔 高塔 星星 月亮 太阳 审判 世界'.split(' ')
  const ranks = '王牌 二 三 四 五 六 七 八 九 十 侍从 骑士 王后 国王'.split(' ')
  assert.deepEqual(groups, ['大阿卡纳','权杖','圣杯','宝剑','星币'])
  assert.deepEqual(cards.map(c => c.name), [...major, ...groups.slice(1).flatMap(s => ranks.map(r => s+r))])
  assert.deepEqual(reversals, ['不足','过度','受阻','内化'])
  for (const field of ['name','en','visual','link']) {
    assert.equal(new Set(cards.map(c => c[field])).size, 78, field)
  }
  for (const [i,c] of cards.entries()) {
    assert.equal(suit(i), i < 22 ? 0 : groups.indexOf(c.name.slice(0,2)))
    for (const field of ['name','en','visual','link','contrast','pivot']) content(c[field], c.name+field)
    for (const [field,count] of [['keys',3],['rev',4],['more',2],['scenes',4]]) {
      assert.equal(c[field].length, count, c.name+field)
      assert.equal(new Set(c[field].map(x=>JSON.stringify(x))).size, count, c.name+field)
      for (const s of c[field].flat()) content(s, c.name+field)
    }
    assert.ok(c.more.every(pair => pair.length === 2), c.name)
    assert.ok(c.scenes.every(scene => scene.length === 3), c.name)
    assert.ok(cards.some(other => other !== c && other.name === c.contrast), c.name+' → '+c.contrast)
  }
})

test('78 张本地牌面均为独立的竖版 WebP 文件，容器与 VP8 帧头有效', () => {
  const hashes = new Set()
  for (const i of ids) {
    const path = img(i)
    const b = readFileSync(new URL('../'+path, import.meta.url))
    assert.equal(b.toString('ascii',0,4), 'RIFF', path)
    assert.equal(b.readUInt32LE(4)+8, b.length, path)
    assert.equal(b.toString('ascii',8,16), 'WEBPVP8 ', path)
    const size = b.readUInt32LE(16)
    assert.equal(20+size+(size%2), b.length, path)
    assert.equal(b.toString('hex',23,26), '9d012a', path)
    const width = b.readUInt16LE(26) & 0x3fff
    const height = b.readUInt16LE(28) & 0x3fff
    assert.ok(width >= 360 && height > width, path)
    hashes.add(createHash('sha256').update(b.subarray(20,20+size)).digest('hex'))
  }
  assert.equal(hashes.size, 78)
})

test('3,432 条解读均从本牌画面推导到对应场景、牌位和现实检验', () => {
  assert.deepEqual(topics, ['爱情','事业','财富','日运'])
  assert.deepEqual(positions, ['现状','过去','未来','原因','阻碍','助力','自己','对方','环境','建议','结果'])
  const all = new Set()
  for (const c of cards) {
    const prompts = new Set()
    const summaries = new Set()
    for (const [t,topic] of topics.entries()) {
      const results = new Set()
      const [why,example,action] = c.scenes[t]
      for (const [p,position] of positions.entries()) {
        const label = [c.name,topic,position].join(' / ')
        const r = reading(c,t,p)
        content(r.question,label)
        content(r.result,label)
        prompts.add(r.question)
        results.add(r.result)
        summaries.add(r.result)
        assert.equal(r.steps.length, 5, label)
        for (const [title,body] of r.steps) {
          content(title,label)
          content(body,label)
        }
        assert.ok(r.steps[0][1].includes(c.visual), label)
        assert.ok(r.steps[1][1].includes(c.link), label)
        const scene = r.steps[2].join('')
        assert.ok([topic,why,example].every(s => scene.includes(s)), label)
        const inference = r.steps[3].join('')
        assert.ok(inference.includes(position) && inference.includes(r.result), label)
        if (position === '建议') assert.ok(r.result.includes(action), label)
        all.add(JSON.stringify(r.steps))
      }
      assert.equal(results.size, 11, c.name+topic)
    }
    assert.equal(prompts.size, 44, c.name)
    assert.equal(summaries.size, 44, c.name)
  }
  assert.equal(all.size, 78*4*11)
})

test('每张牌均能考察画面、四个场景与四种逆位，答案唯一且每项都有解析', () => {
  for (const i of ids) {
    const c = cards[i]
    const seen = new Set()
    // 题型每 3 次循环，场景和逆位角度每 4 次循环。
    for (let type=0; type<12; type++) {
      const {query,why,opts} = question(i,type)
      const t = (i+type)%4
      const kind = type%3
      const expected = [c.keys.join(' · '),c.scenes[t][1],c.rev[t]][kind]
      content(query,c.name)
      content(why,c.name)
      assert.ok(query.includes([c.visual,topics[t],reversals[t]][kind]), query)
      assert.ok(why.includes([c.link,c.scenes[t][0],c.rev[t]][kind]), query)
      assert.equal(opts.length, 3, query)
      assert.equal(new Set(opts.map(o => o.text)).size, 3, query)
      assert.deepEqual(opts.filter(o => o.correct).map(o => o.text), [expected], query)
      for (const o of opts) {
        content(o.text,query)
        content(o.reason,query)
      }
      seen.add(query)
    }
    assert.equal(seen.size, 9, c.name)
  }
})

test('前七周五天学新牌，第八周只发八张，随后巩固、考核、复习', () => {
  const dealt = []
  assert.deepEqual(schedule(-1), schedule(0))
  for (let w=0; w<8; w++) {
    const week = ids.slice(w*10, w*10+10)
    assert.deepEqual(weekCards(w), week)
    for (let day=0; day<7; day++) {
      const plan = schedule(w*7+day)
      const mode = day===6 ? '复习' : day===5 ? '考核' : (w===7 && day===4) ? '巩固' : '学习'
      const pair = mode==='学习' ? week.slice(day*2,day*2+2) : []
      assert.deepEqual(plan, {week:w,day,mode,pair})
      if (mode==='学习') assert.equal(plan.pair.length, 2)
      dealt.push(...plan.pair)
    }
  }
  assert.deepEqual(dealt, ids)
  for (const elapsed of [56,57,61,365]) {
    assert.equal(schedule(elapsed).mode,'复习')
    assert.deepEqual(schedule(elapsed).pair,[])
  }
})

test('按当地日历跨午夜计算，正确处理闰日、跨年和夏令时', () => {
  const old = process.env.TZ
  try {
    for (const zone of ['Asia/Shanghai','America/New_York']) {
      process.env.TZ = zone
      for (const [year,month,day] of [[2024,1,28],[2024,1,29],[2026,11,31],[2026,2,8],[2026,10,1]]) {
        const today = localDay(new Date(year,month,day,0,0))
        assert.equal(localDay(new Date(year,month,day,23,59,59)), today)
        assert.equal(localDay(new Date(year,month,day+1,0,0)), today+1)
        assert.equal(dateLabel(today), (month+1)+' 月 '+day+' 日')
      }
    }
  } finally {
    if (old === undefined) delete process.env.TZ
    else process.env.TZ = old
  }
})

test('五项缺任一项都不能完成，即使重复步骤或残留完成日期也不计入', () => {
  assert.equal(complete(undefined), false)
  for (let mask=0; mask<31; mask++) {
    const partial = steps.filter(n => mask & (1<<n))
    const x = {steps:[...partial,...partial]}
    const before = structuredClone(x)
    assert.equal(ready(x), false)
    assert.equal(finish(x,100), false)
    assert.deepEqual(x, before)
    const stale = {...x,done:98,due:99,level:0}
    assert.equal(complete(stale), false)
    assert.equal(review(stale,100,true), false)
    assert.deepEqual(dueCards({0:stale},100), [])
  }
  const item = {steps:[4,0,3,1,2]}
  assert.equal(ready(item), true)
  assert.equal(complete(item), false)
  assert.equal(finish(item,100), true)
  assert.equal(complete(item), true)
  assert.equal(finish(item,110), false)
  assert.deepEqual([item.done,item.due,item.level], [100,101,0])
})

test('复习间隔为 1、3、7、14、30 天，忘记后回到 1 天，不提前或重复推进', () => {
  const item = {steps:[...steps]}
  let day = 100
  finish(item,day)
  for (const gap of [1,3,7,14,30,30]) {
    assert.equal(item.due,day+gap)
    const before = structuredClone(item)
    assert.equal(review(item,item.due-1,true), false)
    assert.deepEqual(item,before)
    day = item.due
    assert.equal(review(item,day,true), true)
    assert.equal(review(item,day,true), false)
  }
  day = item.due+4
  assert.equal(review(item,day,false), true)
  assert.deepEqual([item.done,item.level,item.due],[100,0,day+1])
  assert.equal(review(item,day+1,true), true)
  assert.equal(item.due,day+4)
})

test('只列出已完成且到期的牌，最早到期的排在前面', () => {
  const items = {}
  for (const [id,day] of [[0,199],[77,190],[4,200],[9,195]]) {
    items[id]={steps:[...steps]}
    finish(items[id],day)
  }
  items[3]={steps:[0],done:140,due:141}
  items[5]={steps:[...steps],due:140}
  assert.deepEqual(dueCards(items,200),[77,9,0])
  review(items[77],200,true)
  assert.deepEqual(dueCards(items,201),[9,0,4])
})

test('312 个默认双牌场景例句互不重复，自选组合也可按四个主题解读', () => {
  const examples = new Set()
  for (const [i,c] of cards.entries()) {
    for (const [j,d] of cards.entries()) {
      if (i === j) continue
      for (const t of [0,1,2,3]) {
        const result = combination(i,j,t)
        content(result, c.name + d.name + topics[t])
        if (c.contrast === d.name) examples.add(result)
        else assert.ok(result.includes(c.scenes[t][0]) && result.includes(d.scenes[t][0]))
      }
    }
  }
  assert.equal(examples.size, 312)
})
