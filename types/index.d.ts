export type IsHidden = boolean

declare module 'claude-code' {
  interface PluginState {
    'snowman-band': { isHidden: IsHidden }
  }
}
