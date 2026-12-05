import pairsMajor from './data/pairs-major.js'
import pairsWC from './data/pairs-wc.js'
import pairsSP from './data/pairs-sp.js'
import lenses from './data/lenses.js'
import major from './data/major.js'
import wc from './data/wc.js'
import sp from './data/sp.js'

export const cards = [...major, ...wc, ...sp]
const pairs = [...pairsMajor, ...pairsWC, ...pairsSP]
export function combination(first,second,topic){
  const a=cards[first], b=cards[second]
  if(a.contrast===b.name) return pairs[first][topic]
  const [theme]=a.scenes[topic], [response]=b.scenes[topic]
  return a.name+'先点出眼下的动力。'+theme+'。再借'+b.name+'换个角度看，'+response+'。把两张牌放在一起，试着在看见「'+a.keys[0]+'」的同时，为「'+b.keys[0]+'」留出空间'
}
export const groups = ['大阿卡纳','权杖','圣杯','宝剑','星币']
export const suit = i => i < 22 ? 0 : 1 + Math.floor((i - 22)/14)
export const img = i => 'cards/' + String(i).padStart(2,'0') + '.webp'
export const topics = ['爱情','事业','财富','日运']
export const reversals = ['不足','过度','受阻','内化']
export const positions = ['现状','过去','未来','原因','阻碍','助力','自己','对方','环境','建议','结果']
const subjects = ['两人的相处','项目推进','收支安排','今天的节奏']
const questions = [
 ['最近一次互动里，谁先做出了回应','哪些接触让你形成了今天的期待','下次见面时，关系可能有什么变化','什么需求推动了这次靠近或疏远','你们在哪一步最容易失去默契','哪种互动值得继续','你带着怎样的期待参与这段关系','对方有什么可以观察的反应','两人之外有哪些条件在影响相处','下一次对话可以怎么开始','什么迹象能说明相处模式已经改变'],
 ['团队目前如何推进任务','哪个早期决定还在影响进度','下一轮协作可能出现什么变化','问题为什么会在这个环节出现','哪一步最可能拖住交付','可以借助哪种工作方式','你在团队中承担了什么角色','合作者的行为释放了什么信号','团队制度提供了怎样的条件','下一步可以做什么','到交付时，怎样判断这套做法的成效'],
 ['现在的钱主要流向哪里','以前的哪个习惯影响了眼下的安排','下个账期可能发生什么变化','支出背后想满足什么需要','什么让预算难以执行','什么习惯有助于稳住收支','你怎样看待手里的资源','共同支出中，另一方有哪些实际行动','外部条款如何影响可用的钱','今天能核对哪一笔账','到结算时，账单能验证什么'],
 ['今天的注意力放在哪里','昨天有什么事延续到了今天','稍后可能出现怎样的转折','是什么牵动了今天的状态','哪个环节容易打乱计划','什么能让今天顺利一些','你正以什么态度过今天','身边人的哪些举动值得留意','周围的节奏如何影响你','眼下可以先做什么','睡前可以用什么事实复盘']
]
// Each spread position has a different inference rule and an observable check.
export function reading(c, t, p) {
  const [why,example,action] = c.scenes[t]
  const context = subjects[t]
  const [outcome,environment,help]=lenses[cards.indexOf(c)]
  const [rule,result,check] = [
    ['现状位描述眼下的行动。对照画面，先找已经发生的细节',example,'对照最近一次具体经历，看看这个描述是否贴切'],
    ['回到形成当前局面的早期经历，找出重复的模式','回看早先的一幕，'+example+'。当时的选择也许仍在影响'+context,'再看当时的选择怎样延续到了现在'],
    ['将当下的动力往前推一步，保留条件和变数','如果沿着「'+c.keys[0]+'」的方向继续，'+outcome+'。眼下的线索是，'+example,'留意下一次的实际变化，条件一变就要重读'],
    ['从外在表现往回追，寻找可能的动机','从「'+c.keys[0]+'」这条线索看，'+why,'如果观察到“'+example+'”，再核实背后的需要'],
    ['找出原本的动力在哪一步变成了限制',c.rev[2]+'。具体到'+context+'，'+example,action],
    ['寻找画面里可以主动调动的资源',help+'。具体到'+context+'，'+action,'做完后观察原来的局面是否松动'],
    ['把画中主体的姿态投向自己，观察自己的选择','用「'+c.keys[0]+'」观察自己在'+context+'里的选择。'+why,'问问自己是否促成了这种情形：'+example],
    ['把牌意当作对另一方行为的假设，再用事实核对','先看另一方在这件事里做了什么。'+example+'。留意能否从实际回应里看见「'+c.keys[0]+'」','用开放式提问确认对方的意思，别替对方下结论'],
    ['把个人感受放到一边，观察外部条件','先核实一个外部条件。'+environment+'。再看它怎样影响'+context+'。'+example,'找出一项促成它的外部条件，想想去掉这个条件会怎样'],
    ['把画面里的动作转成一个可以马上尝试的小步骤',action,'做完后回看原来的情形有没有变化：'+example],
    ['沿用这套做法推到阶段末，用看得见的变化检验','以「'+c.keys[1]+'」为线索，'+outcome+'。复盘'+context+'时，可以对照「'+example+'」看变化','回看起点，判断“'+why+'”这一解释是否依旧成立']
  ][p]
  return {question:questions[t][p]+'？', result, rule, steps:[
    ['画面依据',c.visual],['象征推导',c.link],['放入'+topics[t]+'场景',why+'。例如，'+example],
    [positions[p]+'位的作用',rule+'。'+result],['回到现实',check]]}
}
export const localDay = (d=new Date()) => Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
export const dateLabel = d => {const x=new Date(d*86400000);return (x.getUTCMonth()+1)+' 月 '+x.getUTCDate()+' 日'}
export const weekCards = w => cards.map((_,i)=>i).slice(10*w,10*w+10)
export function schedule(elapsed) {
  let week=Math.min(7,Math.floor(Math.max(0,elapsed)/7))
  const day=Math.max(0,elapsed)%7
  const ids=weekCards(week)
  const mode=elapsed>=56?'复习':day===5?'考核':day===6?'复习':day===4&&week===7?'巩固':'学习'
  return {week,day,mode,pair:mode==='学习'?ids.slice(day*2,day*2+2):[]}
}
export const intervals=[1,3,7,14,30]
export const ready = item => [0,1,2,3,4].every(n=>item?.steps?.includes(n))
export const complete = item => ready(item)&&Number.isInteger(item.done)
export const dueCards = (items,now) => cards.map((_,i)=>i).filter(i=>complete(items[i])&&items[i].due<=now).sort((a,b)=>items[a].due-items[b].due)
export function finish(item,now) {
  if (!ready(item)||complete(item)) return false
  Object.assign(item,{done:now,due:now+1,level:0})
  return true
}
export function review(item,now,remember) {
  if(!complete(item)||item.due>now) return false
  item.level=remember?Math.min(item.level+1,intervals.length-1):0
  item.due=now+intervals[item.level]
  return true
}
export function question(id,type) {
  const c=cards[id],near=cards.findIndex(d=>d.name===c.contrast)
  const t=(id+type)%4
  const kind=type%3
  const query=[
    '看到「'+c.visual+'」，最贴切的牌意是哪一组？',
    c.name+'在'+topics[t]+'中出现时，哪种情况最符合它的核心动力？',
    c.name+'逆位时，哪一种描述更接近「'+reversals[t]+'」？'
  ][kind]
  function choice(n){return [cards[n].keys.join(' · '),cards[n].scenes[t][1],c.rev[n]][kind]}
  const ids=kind===2?[t,(t+1)%4,(t+3)%4]:[id,near,(id+17)%78===near?(id+37)%78:(id+17)%78]
  const why=[c.link,c.link+'。放到'+topics[t]+'里，'+c.scenes[t][0],['原本该有的动力偏弱','这股动力用得太猛','已有意愿，但外部条件或行动环节卡住了','这股力量转向了内心体验'][t]+'。'+c.rev[t]][kind]
  return {query,why,opts:ids.map((n,k)=>({text:choice(n),correct:k===0,reason:kind===2?'这里更像「'+reversals[n]+'」':'这是'+cards[n].name+'的线索。'+cards[n].link}))}
}
