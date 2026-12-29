import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { ALT, HEIGHT, SCENE, WIDTH } from './scene'

const isHidden = atom({ plugin: 'snowman-band', key: 'isHidden' } as const, false)
const resets = atom({ plugin: 'snowman-band', key: 'resets' } as const, 0)

const ROWS = 9
const MIN_ROWS = 7

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'snowman',
      description: '눈밭 보이기/숨기기, reset을 붙이면 새 눈밭으로 시작',
    })

    return next(e)
  })

  on('command.run', { command: 'snowman' }, async ($, e) => {
    if (e.args.trim() === 'reset') {
      await update($, resets, count => count + 1)
      await update($, isHidden, () => false)

      return { text: '새 눈밭이에요.' }
    }
    const wasHidden = await read($, isHidden)
    await update($, isHidden, () => !wasHidden)

    return { text: wasHidden ? '눈밭이 돌아왔어요.' : '눈밭을 숨겼어요.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, isHidden))) {
      return next(e)
    }
    const count = await read($, resets)

    if (e.surface === 'terminal') {
      const { Client } = $.ui.resolve(e)
      if (e.props.maxRows < MIN_ROWS) {
        return next(e)
      }

      return (
        <Client
          key="snow"
          module="./snow.tsx"
          props={{ isTerminal: true, resets: count }}
          width={e.props.bodyColumns}
          height={Math.min(ROWS, e.props.maxRows)}
        />
      )
    }

    if (e.surface === 'desktop') {
      const { Box, Client } = $.ui.resolve(e)

      return (
        <Box mono width="100%" height={ROWS}>
          <Client
            key="snow"
            module="./snow.tsx"
            props={{ isTerminal: false, resets: count }}
            width="100%"
            height={ROWS}
          />
        </Box>
      )
    }

    // VS Code and phones have no Client, so they keep the moving picture.
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt={ALT} width={WIDTH} height={HEIGHT} isInteractive />
  })
}
