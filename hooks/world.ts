// The snow and everything on it. One unit is a pixel: a cell is one pixel
// wide and two tall. Nothing here draws; `paint` answers a grid of colors.
import { COLORS, FRIEND } from './scene'

/** A loose bit of snow: a flake, or a puff kicked up by the pointer. */
export type Flake = { x: number; y: number; vx: number; vy: number; mass: number }

/** A snowball (one radius) or a snowman (two: body, then head). */
export type Item = { balls: number[]; x: number; bottom: number; speed: number }

export type World = {
  width: number
  height: number
  depth: number[]
  flakes: Flake[]
  items: Item[]
  held: Item | null
  pointer: { x: number; y: number } | null
  tick: number
  hopAt: number
}

export type Pixels = (string | null)[][]

const MAX_BALL = 3.6
const MAX_HEAD = 2.5
const MIN_BALL = 1.3
const MAX_ITEMS = 8
const MAX_DEPTH = 3.5
const HOP_TICKS = 6
const FRIEND_LEFT = 3
const FRIEND_WIDTH = 14
const MIN_WIDTH_FOR_FRIEND = 44

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
const areaOf = (r: number) => Math.PI * r * r
const radiusOf = (area: number) => Math.sqrt(area / Math.PI)

export const createWorld = (width: number, height: number): World => ({
  width,
  height,
  depth: Array.from({ length: width }, (_, x) => 1.8 + Math.sin(x / 7) * 0.5),
  flakes: [],
  items: width < 24 ? [] : [{ balls: [3.4, 2.4], x: width - 9, bottom: height - 1.5, speed: 0 }],
  held: null,
  pointer: null,
  tick: 0,
  hopAt: 40,
})

/** Fits the world to a new size, keeping the snow and the snowmen. */
export const resizeWorld = (world: World, width: number, height: number) => {
  const old = world.depth
  const rise = height - world.height
  world.depth = Array.from({ length: width }, (_, x) => old[x] ?? 1.8)
  world.flakes = world.flakes.filter(flake => flake.x < width)
  for (const item of world.items) {
    item.x = clamp(item.x, 4, Math.max(4, width - 4))
    item.bottom += rise
  }
  world.width = width
  world.height = height
}

const depthAt = (world: World, x: number) =>
  world.depth[clamp(Math.floor(x), 0, world.width - 1)] ?? 0

const groundAt = (world: World, x: number) =>
  world.height - (depthAt(world, x - 1) + depthAt(world, x) + depthAt(world, x + 1)) / 3

const addSnow = (world: World, x: number, mass: number) => {
  const at = clamp(Math.floor(x), 0, world.width - 1)
  world.depth[at] = (world.depth[at] ?? 0) + mass
}

const spill = (world: World, x: number, mass: number, radius: number) => {
  const reach = Math.max(1, Math.ceil(radius))
  for (let dx = -reach; dx <= reach; dx += 1) {
    addSnow(world, x + dx, mass / (reach * 2 + 1))
  }
}

const itemHeight = (item: Item) => {
  const [body = 0, head] = item.balls

  return head === undefined ? body * 2 : body * 2 + head * 2 - 1
}

const itemAt = (world: World, x: number, y: number) =>
  world.items.findLast(
    item =>
      Math.abs(item.x - x) <= (item.balls[0] ?? 0) + 0.7 &&
      y <= item.bottom + 0.7 &&
      y >= item.bottom - itemHeight(item) - (item.balls.length > 1 ? 3 : 0.7),
  )

/** Pulls snow near the pointer into the ball in hand. */
const gather = (world: World) => {
  const { held, pointer } = world
  if (!held || !pointer || held.balls.length > 1) {
    return
  }
  let radius = held.balls[0] ?? 0
  const reach = 3 + radius
  for (let dx = -Math.floor(reach); dx <= reach && radius < MAX_BALL; dx += 1) {
    const x = Math.floor(pointer.x) + dx
    const depth = world.depth[x]
    if (depth === undefined || pointer.y < world.height - depth - reach) {
      continue
    }
    const taken = Math.min(depth, 0.35)
    world.depth[x] = depth - taken
    radius = radiusOf(areaOf(radius) + taken)
  }
  held.balls = [Math.min(radius, MAX_BALL)]
}

const carry = (world: World) => {
  const { held, pointer } = world
  if (held && pointer) {
    held.x = clamp(pointer.x, 1, world.width - 1)
    const middle = held.balls.length > 1 ? itemHeight(held) / 2 : (held.balls[0] ?? 0)
    held.bottom = Math.min(pointer.y + middle, world.height)
  }
}

export const pointerDown = (world: World, x: number, y: number) => {
  world.pointer = { x, y }
  const grabbed = itemAt(world, x, y)
  if (grabbed) {
    world.items = world.items.filter(item => item !== grabbed)
  }
  world.held = grabbed ?? { balls: [0], x, bottom: y, speed: 0 }
  gather(world)
  carry(world)
}

export const pointerMove = (world: World, x: number, y: number) => {
  const from = world.pointer
  world.pointer = { x, y }
  if (world.held) {
    gather(world)
    carry(world)

    return
  }
  if (from === null || from.x === x) {
    return
  }
  // An empty hand ploughs: snow it brushes piles up ahead of it.
  const way = Math.sign(x - from.x)
  const steps = Math.min(40, Math.ceil(Math.abs(x - from.x)))
  for (let i = 1; i <= steps; i += 1) {
    const at = Math.floor(from.x + ((x - from.x) * i) / steps)
    const depth = world.depth[at]
    if (depth === undefined || y < world.height - depth - 2) {
      continue
    }
    const pushed = depth * 0.7
    world.depth[at] = depth - pushed
    addSnow(world, at + way * 2, pushed * 0.9)
    world.flakes.push({
      x: at + 0.5,
      y: world.height - depth - 1,
      vx: way * (0.2 + Math.random() * 0.4),
      vy: -0.5 - Math.random() * 0.5,
      mass: pushed * 0.1,
    })
  }
}

export const pointerUp = (world: World) => {
  if (world.held) {
    world.held.speed = 0
    world.items.push(world.held)
    world.held = null
  }
  while (world.items.length > MAX_ITEMS) {
    const oldest = world.items.shift()
    oldest?.balls.forEach(r => spill(world, oldest.x, areaOf(r) / 2, r * 2))
  }
}

/** What a ball does as it lands: crumbles, stacks into a snowman, or rests. */
const land = (world: World, item: Item) => {
  const [radius = 0] = item.balls
  if (item.balls.length > 1) {
    return
  }
  if (radius < MIN_BALL) {
    world.items = world.items.filter(one => one !== item)
    spill(world, item.x, areaOf(radius), radius)

    return
  }
  const other = world.items.find(
    one =>
      one !== item &&
      one.balls.length === 1 &&
      one.speed === 0 &&
      Math.abs(one.x - item.x) < ((one.balls[0] ?? 0) + radius) * 0.8,
  )
  if (!other) {
    return
  }
  const otherRadius = other.balls[0] ?? 0
  const body = Math.max(radius, otherRadius)
  const rest = Math.min(radius, otherRadius)
  const head = Math.min(rest, MAX_HEAD, Math.max(MIN_BALL, body * 0.8))
  other.balls = [body, head]
  world.items = world.items.filter(one => one !== item)
  spill(world, other.x, areaOf(rest) - areaOf(head), body + 2)
}

/** One step of time. With `isStill` nothing falls and lost snow just returns. */
export const step = (world: World, isStill: boolean) => {
  const { width, height } = world
  world.tick += 1
  const total = world.depth.reduce((sum, depth) => sum + depth, 0)
  const isFull = total > width * MAX_DEPTH

  if (isStill) {
    for (const flake of world.flakes) {
      addSnow(world, flake.x, flake.mass)
    }
    world.flakes = []
    if (!isFull) {
      world.depth = world.depth.map(depth => depth + 0.004)
    }
  } else if (Math.random() < width / 200) {
    world.flakes.push({
      x: Math.random() * width,
      y: -1,
      vx: 0,
      vy: 0.22 + Math.random() * 0.2,
      mass: isFull ? 0 : 0.6 + Math.random() * 0.6,
    })
  }

  world.flakes = world.flakes.filter(flake => {
    if (flake.vy < 0.22) {
      flake.vy += 0.1
    }
    flake.x += flake.vx + Math.sin((world.tick + flake.mass * 90) / 9) * 0.07
    flake.y += flake.vy
    if (flake.x < 0 || flake.x >= width) {
      flake.x = clamp(flake.x, 0, width - 0.01)
      flake.vx = 0
    }
    if (flake.vy > 0 && flake.y >= height - depthAt(world, flake.x)) {
      addSnow(world, flake.x, flake.mass)

      return false
    }

    return true
  })

  // Steep snow slides to its lower neighbour; a full field thaws a little.
  for (let x = 0; x < width - 1; x += 1) {
    const here = world.depth[x] ?? 0
    const beside = world.depth[x + 1] ?? 0
    const slide = here - beside
    if (Math.abs(slide) > 1.4) {
      const moved = (slide - Math.sign(slide) * 1.4) * 0.3
      world.depth[x] = here - moved
      world.depth[x + 1] = beside + moved
    }
  }
  if (isFull) {
    world.depth = world.depth.map(depth => depth * 0.998)
  }

  gather(world)
  carry(world)

  for (const item of [...world.items]) {
    const ground = groundAt(world, item.x) + 0.5
    if (item.bottom < ground - 0.6) {
      item.speed += 0.25
      item.bottom = Math.min(ground, item.bottom + item.speed)
      if (item.bottom < ground) {
        continue
      }
    }
    // Resting: rides the snow up and down.
    item.bottom = ground
    item.speed = 0
    land(world, item)
  }

  const isNearFriend =
    world.pointer !== null &&
    world.pointer.x >= FRIEND_LEFT &&
    world.pointer.x < FRIEND_LEFT + FRIEND_WIDTH
  if (!isStill && world.tick > world.hopAt + (isNearFriend ? 10 : 70)) {
    world.hopAt = world.tick
  }
}

const BODY = '#e6eef7'
const SHADE = '#bccee1'
const DEEP = '#cddaea'
const INK = COLORS.k ?? '#2f3542'

export const paint = (world: World): Pixels => {
  const { width, height } = world
  const pixels: Pixels = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => null),
  )
  const dot = (x: number, y: number, color: string) => {
    const row = pixels[Math.round(y)]
    const at = Math.round(x)
    if (row && at >= 0 && at < width) {
      row[at] = color
    }
  }

  world.depth.forEach((depth, x) => {
    const filled = Math.round(depth)
    for (let i = 0; i < filled; i += 1) {
      dot(x, height - 1 - i, i === filled - 1 ? BODY : i === 0 ? SHADE : DEEP)
    }
  })

  if (width >= MIN_WIDTH_FOR_FRIEND) {
    const since = world.tick - world.hopAt
    const hop = since < HOP_TICKS ? Math.round(Math.sin((since / HOP_TICKS) * Math.PI) * 2.4) : 0
    const middle = FRIEND_LEFT + FRIEND_WIDTH / 2
    const top = Math.round(groundAt(world, middle)) - FRIEND.length - hop
    FRIEND.forEach((row, y) =>
      [...row].forEach((name, x) => {
        const color = COLORS[name]
        if (color) {
          dot(FRIEND_LEFT + x, top + y, color)
        }
      }),
    )
    const isBlinking = world.tick % 50 < 2
    for (const x of [4, 9]) {
      dot(FRIEND_LEFT + x, top + 3, INK)
      if (!isBlinking) {
        dot(FRIEND_LEFT + x, top + 2, INK)
      }
    }
  }

  const ball = (cx: number, cy: number, radius: number) => {
    const reach = Math.ceil(radius)
    for (let dy = -reach; dy <= reach; dy += 1) {
      for (let dx = -reach; dx <= reach; dx += 1) {
        if (dx * dx + dy * dy <= radius * radius + 0.3) {
          dot(cx + dx, cy + dy, dx * 0.8 + dy * 0.6 > radius * 0.5 ? SHADE : BODY)
        }
      }
    }
  }

  for (const item of world.held ? [...world.items, world.held] : world.items) {
    const [body = 0, head] = item.balls
    const x = Math.round(item.x)
    const bodyY = Math.round(item.bottom - body)
    if (body < 0.4) {
      continue
    }
    ball(x, bodyY, body)
    if (head === undefined) {
      continue
    }
    const b = Math.floor(body)
    const h = Math.floor(head)
    const headY = bodyY - b - h
    for (const side of [-1, 1]) {
      dot(x + side * (b + 1), bodyY - 1, COLORS.t ?? INK)
      dot(x + side * (b + 2), bodyY - 2, COLORS.t ?? INK)
    }
    dot(x, bodyY, INK)
    dot(x, bodyY + 2, INK)
    ball(x, headY, head)
    for (let dx = -h; dx <= h; dx += 1) {
      dot(x + dx, headY + h, COLORS.r ?? INK)
      dot(x + dx, headY - h - 1, dx > -h && dx < h ? (COLORS.r ?? INK) : INK)
      dot(x + dx, headY - h, INK)
    }
    for (let dx = 1 - h; dx <= h - 1; dx += 1) {
      dot(x + dx, headY - h - 2, INK)
    }
    dot(x + 1, headY + h + 1, COLORS.d ?? INK)
    dot(x - 1, headY, INK)
    dot(x + 1, headY, INK)
    if (h > 1) {
      dot(x, headY + 1, COLORS.o ?? INK)
      dot(x + 1, headY + 1, COLORS.o ?? INK)
    }
  }

  return pixels
}

export type Rect = { x: number; y: number; w: number; h: number; color: string }

/** The painted grid as few rectangles: runs of a color, joined downwards. */
export const rectsOf = (pixels: Pixels): Rect[] => {
  const done: Rect[] = []
  let open = new Map<string, Rect>()
  pixels.forEach((row, y) => {
    const next = new Map<string, Rect>()
    for (let x = 0; x < row.length; ) {
      const color = row[x] ?? null
      let end = x + 1
      while (end < row.length && row[end] === color) {
        end += 1
      }
      if (color !== null) {
        const id = `${x}:${end}:${color}`
        const above = open.get(id)
        const rect = above ?? { x, y, w: end - x, h: 0, color }
        rect.h += 1
        next.set(id, rect)
        if (!above) {
          done.push(rect)
        }
      }
      x = end
    }
    open = next
  })

  return done
}
