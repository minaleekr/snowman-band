import { expect, test } from 'claude-code/testing'

import {
  createWorld, pointerDown, pointerMove, pointerUp, step,
} from '../hooks/world'
import type { World } from '../hooks/world'

const BAND = {
  plugin: 'snowman-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const RUN = {
  command: 'snowman',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

const total = (world: World) => world.depth.reduce((sum, depth) => sum + depth, 0)

const roll = (world: World, from: number, to: number, dropAt: number) => {
  pointerDown(world, from, 16)
  for (let x = from; x <= to; x += 1) {
    pointerMove(world, x, 16)
  }
  pointerMove(world, dropAt, 5)
  pointerUp(world)
  for (let i = 0; i < 40; i += 1) {
    step(world, false)
  }
}

test('snow falls and piles up, and stays bounded', () => {
  const world = createWorld(80, 18)
  const before = total(world)
  for (let i = 0; i < 600; i += 1) {
    step(world, false)
  }
  expect(total(world)).toBeGreaterThan(before + 20)
  for (let i = 0; i < 20000; i += 1) {
    step(world, false)
  }
  expect(total(world)).toBeLessThan(80 * 4)
  expect(world.flakes.length).toBeLessThan(80)
})

test('brushing pushes snow; two rolled balls make a snowman', () => {
  const world = createWorld(80, 18)
  world.items = []
  const before = world.depth[30] ?? 0
  pointerMove(world, 26, 17)
  pointerMove(world, 32, 17)
  expect(world.depth[30] ?? 0).toBeLessThan(before)

  roll(world, 20, 40, 60)
  expect(world.items.map(item => item.balls.length)).toEqual([1])
  roll(world, 40, 58, 60)
  expect(world.items.map(item => item.balls.length)).toEqual([2])
})

test('a click that gathers little leaves no ball', () => {
  const world = createWorld(80, 18)
  world.items = []
  pointerDown(world, 30, 2)
  pointerUp(world)
  for (let i = 0; i < 40; i += 1) {
    step(world, false)
  }
  expect(world.items).toEqual([])
})

test('the field runs under the pointer on terminal and desktop', async $ => {
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    await ui.resize({ columns: 80, rows: 9 })
    await ui.advance(4000)
    await ui.pointer({ type: 'down', x: 30, y: 8, button: 'left' })
    for (let x = 30; x < 50; x += 1) {
      await ui.pointer({ type: 'move', x, y: 8, button: 'left' })
    }
    await ui.pointer({ type: 'up', x: 50, y: 4, button: 'left' })
    await ui.advance(2000)
    await ui.resize({ columns: 30, rows: 9 })
    await ui.advance(1000)
    const drawn = await ui.findAll({ type: surface === 'terminal' ? 'Text' : 'Box', in: 'snow' })
    expect(drawn.length).toBeGreaterThan(8)
    await ui.unmount()
  }
})

test('other surfaces keep the picture, and /snowman hides it', async $ => {
  for (const surface of ['vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
  await $.command.run({ ...RUN, args: '' })
  const hidden = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await hidden.find({ type: 'Client' })).toBeUndefined()
  await hidden.unmount()
  await $.command.run({ ...RUN, args: 'reset' })
  const shown = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await shown.find({ type: 'Client' })).toBeDefined()
  await shown.unmount()
})

test('where the page runs no module, the scriptless field is drawn', async ($, on) => {
  on('state.get', { plugin: 'snowman-band', key: 'isScriptless' }, () => ({
    value: { value: true, version: 1 },
  }))
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Client' })).toBeUndefined()
  const before = (await ui.find({ type: 'Svg' }))?.props.source
  expect(before).toBeDefined()
  await ui.press({ key: 'again' })
  expect((await ui.find({ type: 'Svg' }))?.props.source === before).toBe(false)
  await ui.unmount()
})
