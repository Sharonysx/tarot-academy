import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, topics, positions, reading } from '../engine.js'
import { lessonFor, lookup, sides, roles, groupNames } from '../lab-content.js'
import major from '../data/lab-major.js'
import wc from '../data/lab-wc.js'
import sp from '../data/lab-sp.js'
import clues from '../data/lab-clues.js'
import conversions from '../data/lab-positions.js'

const cases = [...major, ...wc, ...sp]
const groupLayout = [
  ['时间', ['过去', '现在', '未来']],
  ['事件', ['现状', '原因', '阻碍', '建议', '结果']],
  ['人物', ['想法', '感受', '行动']]
]

function text(value, label) {
  assert.equal(typeof value, 'string', label)
  assert.match(value, /\p{Script=Han}/u, label)
  assert.doesNotMatch(value, /undefined|null|\[object Object\]|TODO|待补|待完善|占位/i, label)
}

function distinct(values, count, label) {
  assert.equal(values.length, count, label)
  for (const value of values) text(value, label)
  assert.equal(new Set(values).size, count, label)
}

test('78 张牌与课程牌序相符，正逆位共享画面细节但核心与推导各自独立', () => {
  assert.equal(cards.length, 78)
  assert.deepEqual(sides, ['正位', '逆位'])
  for (const data of [cases, conversions]) {
    assert.deepEqual(data.map(row => row[0]), cards.map(card => card.name))
  }
  assert.equal(clues.length, cards.length)
  for (const [id, card] of cards.entries()) {
    const label = card.name
    const [up, down] = sides.map((_, side) => lessonFor(id, side))
    distinct([up.core, down.core], 2, label)
    distinct([up.evidence, down.evidence], 2, label)
    assert.ok(up.evidence.includes(card.visual) && up.evidence.includes(card.link), label)
    assert.equal(down.evidence, cases[id][3], label)
    distinct(clues[id].map(row => row[0]), 2, label)
    for (const clue of clues[id]) distinct(clue.slice(1), 2, label)
    for (const [side, lesson] of [up, down].entries()) {
      assert.deepEqual([lesson.id, lesson.name, lesson.side], [id, label, side])
      assert.equal(lesson.core, cases[id][side + 1], label)
      assert.deepEqual(lesson.details, clues[id].map(row => [row[0], row[side + 1]]), label)
    }
  }
})

test('每张牌的四个案例覆盖四个场景和四种示范位置，可用同一问题对照正逆位', () => {
  assert.deepEqual(topics, ['爱情', '事业', '财富', '日运'])
  assert.deepEqual(roles, ['现状', '阻碍', '建议', '结果'])
  for (const [id, card] of cards.entries()) {
    const [up, down] = sides.map((_, side) => lessonFor(id, side))
    assert.equal(cases[id][4].length, 4, card.name)
    for (const lesson of [up, down]) {
      const { scenes, details } = lesson
      assert.deepEqual(scenes.map(s => s.topic), topics, card.name)
      distinct(scenes.map(s => s.question), 4, card.name)
      distinct(scenes.map(s => s.role), 4, card.name)
      for (const [t, scene] of scenes.entries()) {
        const label = [card.name, sides[lesson.side], scene.topic].join(' / ')
        const row = cases[id][4][t]
        assert.equal(row.length, 8, label)
        assert.equal(scene.question, row[0], label)
        distinct(scene.answers, 4, label)
        if (lesson.side) assert.deepEqual(scene.answers, row.slice(4), label)
        else {
          // Positive advice can be adapted to the case without changing the original lookup.
          const [status, block, , outcome] = scene.answers
          assert.deepEqual([status, block, outcome], row.slice(1, 4), label)
        }
        for (const key of ['image', 'inference', 'mapping', 'guide', 'path', 'response', 'next']) {
          text(scene[key], label + ' / ' + key)
        }
        assert.ok(details.some(([image, why]) => scene.image === image && scene.inference === why), label)
        assert.equal(scene.role, roles[scene.focus], label)
        assert.equal(scene.response, scene.answers[scene.focus], label)
        assert.notEqual(scene.next, scene.response, label)
      }
    }
    for (const [t, scene] of up.scenes.entries()) {
      const other = down.scenes[t]
      const label = card.name + topics[t]
      assert.equal(scene.image, other.image, label)
      assert.equal(scene.role, other.role, label)
      for (const key of ['inference', 'mapping', 'path', 'response']) assert.notEqual(scene[key], other[key], label)
      for (const [i, answer] of scene.answers.entries()) assert.notEqual(answer, other.answers[i], label + roles[i])
    }
  }
})

test('时间、事件、人物三组共十一项，顺序、依据和正逆位读法均匹配', () => {
  assert.deepEqual(groupNames, groupLayout)
  for (const [id, card] of cards.entries()) {
    const [up, down] = sides.map((_, side) => lessonFor(id, side))
    for (const lesson of [up, down]) {
      const label = card.name + sides[lesson.side]
      assert.deepEqual(lesson.groups.map(g => [g.title, g.labels]), groupLayout, label)
      distinct(lesson.lines, 11, label)
      assert.deepEqual(lesson.lines, conversions[id][lesson.side + 1], label)
      assert.deepEqual(lesson.groups.flatMap(g => g.values), lesson.lines, label)
      for (const group of lesson.groups) {
        assert.equal(group.values.length, group.labels.length, label + group.title)
        text(group.rule, label + group.title)
        text(group.evidence, label + group.title)
      }
    }
    for (const [i, group] of up.groups.entries()) {
      const other = down.groups[i]
      assert.notEqual(group.evidence, other.evidence, card.name + group.title)
      assert.notEqual(group.rule, other.rule, card.name + group.title)
      for (const [j, value] of group.values.entries()) {
        assert.notEqual(value, other.values[j], card.name + group.labels[j])
      }
    }
  }
})

test('穷举 6,864 个进阶查询，保留原有 3,432 个正位结果和完整推导', () => {
  assert.deepEqual(positions, ['现状', '过去', '未来', '原因', '阻碍', '助力', '自己', '对方', '环境', '建议', '结果'])
  const chains = new Set()
  for (const [id, card] of cards.entries()) {
    const [up, down] = sides.map((_, side) => lessonFor(id, side))
    for (const [t, topic] of topics.entries()) {
      const scene = down.scenes[t]
      const summaries = [[], []]
      for (const [p, position] of positions.entries()) {
        const label = [card.name, topic, position].join(' / ')
        const original = reading(card, t, p)
        const positive = lookup(up, t, p)
        const negative = lookup(down, t, p)
        assert.deepEqual(positive, original, label)
        assert.equal(negative.question, scene.question+'？', label)
        assert.notEqual(negative.result, positive.result, label)
        for (const [side, result] of [positive, negative].entries()) {
          for (const field of ['question', 'result', 'rule']) text(result[field], label + field)
          summaries[side].push(result.result)
          assert.equal(result.steps.length, 5, label)
          for (const step of result.steps) {
            assert.equal(step.length, 2, label)
            for (const part of step) text(part, label)
          }
          const [, , context, inference] = result.steps
          assert.ok(context[0].includes(topic), label)
          assert.ok(inference[0].includes(position), label)
          assert.ok(inference[1].includes(result.rule) && inference[1].includes(result.result), label)
          chains.add(JSON.stringify(result.steps))
        }
        assert.ok(negative.steps[0][1].includes(down.evidence), label)
        for (const clue of [scene.image, scene.inference]) assert.ok(negative.steps[1][1].includes(clue), label)
        for (const fact of scene.answers.slice(0, 2)) assert.ok(negative.steps[2][1].includes(fact), label)
        if (roles.includes(position)) assert.equal(negative.result, scene.answers[roles.indexOf(position)], label)
      }
      for (const results of summaries) distinct(results, 11, card.name + topic)
    }
  }
  assert.equal(chains.size, 6864)
})
