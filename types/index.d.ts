export type IsHidden = boolean
export type Resets = number

declare module 'claude-code' {
  interface PluginState {
    'snowman-band': { isHidden: IsHidden; resets: Resets; isScriptless: boolean }
  }
}
