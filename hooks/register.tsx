import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { ALT, HEIGHT, SCENE, WIDTH } from './scene'

const isHidden = atom({ plugin: 'snowman-band', key: 'isHidden' } as const, false)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'snowman',
      description: '입력창 위 눈사람 보이기/숨기기',
    })

    return next(e)
  })

  on('command.run', { command: 'snowman' }, async $ => {
    const wasHidden = await read($, isHidden)
    await update($, isHidden, () => !wasHidden)

    return { text: wasHidden ? '눈사람이 돌아왔어요.' : '눈사람을 숨겼어요.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, isHidden))) {
      return next(e)
    }

    // The terminal has no Svg, so it gets a small text drawing.
    if (e.surface === 'terminal') {
      const { Box, Text } = $.ui.resolve(e)

      return (
        <Box flexDirection="column">
          <Text>{'  *   ▄███▄  *'}</Text>
          <Text>{' ▐▛███▜▌ (•ᴗ•)  *'}</Text>
          <Text>{'  ▘▘ ▝▝ (  :  )'}</Text>
        </Box>
      )
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt={ALT} width={WIDTH} height={HEIGHT} isInteractive />
  })
}
