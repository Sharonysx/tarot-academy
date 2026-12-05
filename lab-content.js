import { cards, topics, positions, reading } from './engine.js'
import major from './data/lab-major.js'
import wc from './data/lab-wc.js'
import sp from './data/lab-sp.js'
import conversions from './data/lab-positions.js'
import clues from './data/lab-clues.js'

const lessons = [...major, ...wc, ...sp]
export const sides = ['正位','逆位']
export const roles = ['现状','阻碍','建议','结果']
export const groupNames = [
  ['时间',['过去','现在','未来']],
  ['事件',['现状','原因','阻碍','建议','结果']],
  ['人物',['想法','感受','行动']]
]
// The new cases use specific settings. Only adapt wording here, never in the shared course.
const advice = {
  '愚人事业':'先用新方法试做一个小样，再核对难度',
  '倒吊人事业':'先暂停补写说明，跟着一位新用户走完整个流程',
  '权杖四爱情':'一起定个待客惯例，比如一人备餐、一人收拾',
  '宝剑七爱情':'直接说周末想独处，也告诉伴侣何时再联系'
}
const roleGuides = [
  '现状位先停在已经发生的动作上',
  '读阻碍位，先找出画中动作容易忽略的条件',
  '建议位要把眼前的难处变成可以尝试的动作',
  '结果位要把现有趋势向前推一步，条件改变时也要重读'
]
const sectionRules = [
  ['把同一动作放回起点、当下与下一步。未来只是一种延伸', '沿时间找出从哪一步开始失衡，再看这种模式延续下去会怎样'],
  ['先辨认局面与成因，再找限制、可行的一步和可能的落点', '先看哪里偏离了原意，再区分卡点、修正办法和可能的后果'],
  ['想法看关注点，感受看情绪，行动只看能观察到的举动', '分开看心里怎么想、情绪如何起伏、行为怎样偏离本意。别替他人下定论']
]
export function lessonFor(id,side) {
  const c=cards[id]
  const [name,up,down,inverse,rows]=lessons[id]
  const [label,...orientations]=conversions[id]
  if(name!==c.name||label!==name) throw new Error('牌序不一致 '+c.name)
  const lines=orientations[side]
  const core=side?down:up
  const evidence=side?inverse:c.visual+'。'+c.link
  const details=clues[id].map(([picture,positive,negative])=>[picture,side?negative:positive])
  const scenes=rows.map(([question,now,barrier,outcome,reverse,block,adjust,consequence],i)=>{
    const answers=side?[reverse,block,adjust,consequence]:[now,barrier,advice[name+topics[i]]??c.scenes[i][2],outcome]
    const [image,inference]=details[[1,0,0,1][i]]
    const [status,limit,action]=answers
    // The same dilemma can be revisited on either face. Rotate the highlighted role.
    const focus=(i+id)%4
    const path=[
      '在这件事里，「'+status+'」就是能观察到的信号。还要核实「'+limit+'」这一点，才能继续判断',
      '「'+status+'」是事情的表象。从画面的提醒回到实际条件，真正要核对的是「'+limit+'」',
      '把「'+status+'」和「'+limit+'」放在一起看。要改变局面，先处理后一个条件，这就是建议的来由',
      '眼下是「'+status+'」。把「'+limit+'」看作转折点，'+(side?'推想这个问题继续存在的影响':'再看这个条件得到处理后会出现什么变化')
    ][focus]
    return {
      topic:topics[i], question, answers, image, inference,
      mapping:side?limit:c.scenes[i][0],
      focus, role:roles[focus], guide:roleGuides[focus], path,
      // An open-ended question still gets a practical response, even when the chosen position is descriptive.
      response:answers[focus], next:focus===2?limit:action
    }
  })
  const byGroup=[lines.slice(0,3),lines.slice(3,8),lines.slice(8)]
  const groups=groupNames.map(([title,labels],i)=>({
    title,labels,values:byGroup[i],rule:sectionRules[i][side],
    evidence:i===1?evidence:details[i===0?0:1].join('，')
  }))
  return {id,side,name,core,evidence,details,scenes,groups,lines}
}

// Keep the original 11-position lookup separate from the 3 teaching groups.
export function lookup(lesson,t,p) {
  const {id,side,scenes,lines,evidence}=lesson
  const original=reading(cards[id],t,p)
  if(!side)return original
  const scene=scenes[t]
  const [now,block,action,outcome]=scene.answers
  const [rule,result,check]=[
    ['把失衡之处落到当下的行为',now,'用一次真实经历检查，是否出现了「'+block+'」'],
    ['向前追溯这种模式的起点','回看早先是否已有类似迹象。'+lines[0]+'。例如，'+now,'找出当时尚未处理、如今仍有影响的一件事'],
    ['把目前的倾向往下一步推','如果「'+block+'」持续，'+outcome,'若出现新的证据，就重新评估走向'],
    ['从局面追问背后的动机或条件',lines[4]+'。具体到这件事，'+block,'核实这个因素是否真的早于问题出现'],
    ['找让行动难以继续的限制',block,action],
    ['寻找能让失衡缓下来的资源或做法','可以借力的地方在于「'+lines[6]+'」。具体可以这样做，'+action,'观察最初卡住的地方有没有变化'],
    ['把焦点放回自己的判断和反应','留意自己是否「'+lines[8]+'」，进而出现「'+now+'」','把自己的需要和猜测分开写'],
    ['只把牌面当作观察他人的线索','在「'+now+'」的情境中，观察对方是否也有「'+lines[10]+'」的表现','用提问核实对方的意愿，不把推测当成事实'],
    ['把局面放进周围的安排和条件中','从「'+block+'」入手，检查哪些外部安排正在限制选择','若换一个环境仍然如此，再检查个人习惯'],
    ['把受阻之处换成一个可以尝试的动作',action,'做完后，检查「'+block+'」是否有所缓解'],
    ['沿用当前做法，推到这一阶段结束',outcome,'回看「'+now+'」是否持续，条件变化时重新判断']
  ][p]
  return {question:scene.question+'？',result,rule,steps:[
    ['画面依据',evidence],['逆位推导',scene.image+'。'+scene.inference],
    ['放入'+topics[t]+'场景',now+'。'+block],[positions[p]+'位的作用',rule+'。'+result],['回到现实',check]
  ]}
}
