import type { ClientModule } from 'claude-code'

import {
  createWorld, paint, pointerDown, pointerMove, pointerUp, rectsOf, resizeWorld, step,
} from './world'
import type { World } from './world'

type Props = { isTerminal: boolean; resets: number }
type State = { world: World | null; resets: number }

const FRAME_MS = 80
const FLAKE = '#a9c4de'

const Snow: ClientModule<Props, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  const width = Math.floor(surface.columns)
  const height = Math.floor(surface.rows) * 2

  if (surface.state === undefined) {
    // Timers and listeners start once; they read the live state each time.
    const world = () => surface.state?.world ?? null
    const redraw = () => {
      if (surface.state) {
        surface.setState({ ...surface.state })
      }
    }
    surface.every(FRAME_MS, () => {
      const now = world()
      if (surface.columns < 1 || surface.rows < 1 || !surface.isWindowFocused) {
        return
      }
      if (now) {
        step(now, surface.isMotionReduced)
      }
      redraw()
    })
    surface.onPointer(event => {
      const now = world()
      if (!now) {
        return
      }
      const x = event.fine?.x ?? event.x + 0.5
      const y = (event.fine?.y ?? event.y + 0.5) * 2
      if (event.type === 'down' && event.button === 'left') {
        pointerDown(now, x, y)
      } else if (event.type === 'move') {
        pointerMove(now, x, y)
      } else if (event.type === 'up') {
        pointerUp(now)
      } else if (event.type === 'leave' && !now.held) {
        now.pointer = null
      }
      redraw()
    })
    surface.setState({ world: null, resets: props.resets })
  }

  const state = surface.state
  if (width < 1 || height < 2) {
    return <Box width="100%" height="100%" />
  }

  // The world is made at the first real size, and anew when asked to.
  let world = state?.world ?? null
  if (world === null || (state && state.resets !== props.resets)) {
    world = createWorld(width, height)
    if (state) {
      state.world = world
      state.resets = props.resets
    }
  } else if (world.width !== width || world.height !== height) {
    resizeWorld(world, width, height)
  }

  const pixels = paint(world)

  if (!props.isTerminal) {
    return (
      <Box width={width} height={height / 2} overflow="hidden">
        {world.flakes.map(flake => (
          <Box
            position="absolute"
            left={Math.round(flake.x * 10) / 10}
            top={Math.round(flake.y * 5) / 10}
            width={flake.mass > 0.9 ? 0.9 : 0.6}
            height={flake.mass > 0.9 ? 0.45 : 0.3}
            backgroundColor={FLAKE}
          />
        ))}
        {rectsOf(pixels).map(rect => (
          <Box
            position="absolute"
            left={rect.x}
            top={rect.y / 2}
            width={rect.w}
            height={rect.h / 2}
            backgroundColor={rect.color}
          />
        ))}
      </Box>
    )
  }

  for (const flake of world.flakes) {
    const row = pixels[Math.floor(flake.y)]
    const x = Math.floor(flake.x)
    if (row && row[x] === null) {
      row[x] = FLAKE
    }
  }

  // The terminal: two pixels to a cell, drawn as half blocks.
  const lines = []
  for (let y = 0; y < height; y += 2) {
    const runs: { top: string | null; low: string | null; count: number }[] = []
    for (let x = 0; x < width; x += 1) {
      const top = pixels[y]?.[x] ?? null
      const low = pixels[y + 1]?.[x] ?? null
      const last = runs.at(-1)
      if (last && last.top === top && last.low === low) {
        last.count += 1
      } else {
        runs.push({ top, low, count: 1 })
      }
    }
    lines.push(
      <Text wrap="clip">
        {runs.map(({ top, low, count }) =>
          top === null && low === null ? (
            ' '.repeat(count)
          ) : top === null ? (
            <Text color={low ?? undefined}>{'▄'.repeat(count)}</Text>
          ) : low === null ? (
            <Text color={top}>{'▀'.repeat(count)}</Text>
          ) : (
            <Text color={top} backgroundColor={low}>
              {'▀'.repeat(count)}
            </Text>
          ),
        )}
      </Text>,
    )
  }

  return <Box flexDirection="column">{lines}</Box>
}

export default Snow
