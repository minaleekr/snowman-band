// The snowfield where no surface module runs (a cloud session, a phone): one
// SVG, no script. Pointer events start SMIL animations that stay as they end,
// so touched snow flies over and the snowman grows.
import { COLORS, FRIEND, SNOWMAN, draw, rect } from './scene'

const WIDTH = 104
const HEIGHT = 23
const GROUND = 20
const MAN_LEFT = 44
const MAN_TOP = GROUND - SNOWMAN.length + 1
const INK = '#2f3542'
const BODY = '#e6eef7'
const SHADE = '#bccee1'
const DEEP = '#cddaea'

const only = (names: string) =>
  SNOWMAN.map(row => [...row].map(name => (names.includes(name) ? name : '.')).join(''))

// The snow alone: whatever is worn is filled in with snow, but the hat is not.
const SNOW_ONLY = SNOWMAN.map((row, y) =>
  y < 4 ? '.'.repeat(row.length) : row.replace(/[rdok]/g, 'w').replace(/t/g, '.'),
)
const FACE = SNOWMAN.map((row, y) => (y === 6 || y === 7 ? '......k....k......' : row.replace(/./g, '.')))
const BUTTONS = SNOWMAN.map((row, y) => (y > 9 ? row.replace(/[^k]/g, '.') : row.replace(/./g, '.')))
const HAT = SNOWMAN.map((row, y) => (y < 4 ? row : '.'.repeat(row.length)))
const SCARF = only('rd').map((row, y) => (y < 4 ? '.'.repeat(row.length) : row))

// Snow to gather: left edge of each mound.
const MOUNDS = [22, 28, 34, 66, 72, 78, 84, 96] as const
const MOUND = ['...ss...', '.swwwss.', 'swwwssss']
const RISE = 14 / MOUNDS.length

// Things to put on: art, how far it lies from its place, and where to touch it.
const WORN = [
  { name: 'hat', art: HAT, dx: 47, dy: 14, x: 95, y: 13, w: 12, h: 8 },
  { name: 'scarf', art: SCARF, dx: -31, dy: 5, x: 17, y: 14, w: 12, h: 7 },
  { name: 'nose', art: only('o'), dx: 34, dy: 8, x: 84, y: 14, w: 6, h: 6 },
  { name: 'arms', art: only('t'), dx: 23, dy: 5, x: 66, y: 13, w: 20, h: 7 },
] as const

const touch = (id: string, x: number, y: number, w: number, h: number) =>
  `<rect id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff" fill-opacity="0" pointer-events="all"/>`

// x, size, seconds to fall, seconds already fallen
const FLAKES = Array.from({ length: 20 }, (_, i) => ({
  x: (i * 37 + 5) % WIDTH,
  size: i % 3 === 0 ? 1 : 0.7,
  fall: 7 + (i % 5),
  begun: (i * 2.3) % 11,
}))

const flakes = FLAKES.map(
  ({ x, size, fall, begun }) =>
    `<rect class="flake" x="${x}" y="0" width="${size}" height="${size}" fill="#a9c4de" style="animation-duration:${fall}s;animation-delay:-${begun.toFixed(1)}s"/>`,
).join('')

// Loose snow in strips: a touch throws it up, then it slowly piles up again.
const STRIP = 4
const strips = Array.from({ length: WIDTH / STRIP }, (_, i) => {
  const x = i * STRIP
  const id = `g${i}`
  const top = GROUND - 1 - (i % 3 === 0 ? 1 : 0)
  const puff = [0, 1, 2]
    .map(
      n =>
        `<rect x="${x + n * 1.3}" y="${top}" width="0.8" height="0.8" fill="#a9c4de" opacity="0">` +
        `<animate attributeName="y" begin="${id}.mouseover" dur="0.9s" values="${top};${top - 4 - n};${top}"/>` +
        `<animate attributeName="opacity" begin="${id}.mouseover" dur="0.9s" values="1;1;0"/></rect>`,
    )
    .join('')

  return (
    `<g>${rect(x, top, STRIP, 1, BODY)}${rect(x, top + 1, STRIP, GROUND - top + 3, DEEP)}` +
    `<animateTransform attributeName="transform" type="translate" begin="${id}.mouseover" dur="9s" values="0 0;0 3;0 3;0 0" keyTimes="0;0.03;0.4;1"/></g>` +
    puff
  )
}).join('')
const stripTouch = Array.from({ length: WIDTH / STRIP }, (_, i) =>
  touch(`g${i}`, i * STRIP, GROUND - 3, STRIP, 6),
).join('')

const mounds = MOUNDS.map((x, i) => {
  const begin = `m${i}.mouseover`
  const to = `${MAN_LEFT + 5 - x} -4`

  return (
    `<g>${draw(MOUND, x, GROUND - 4)}` +
    `<animateTransform attributeName="transform" type="translate" begin="${begin}" dur="0.6s" values="0 0;${(MAN_LEFT + 5 - x) / 2} -11;${to}" fill="freeze" restart="never"/>` +
    `<animate attributeName="opacity" begin="${begin}" dur="0.7s" values="1;1;0" keyTimes="0;0.8;1" fill="freeze" restart="never"/></g>`
  )
}).join('')
const moundTouch = MOUNDS.map(
  (x, i) =>
    `${touch(`m${i}`, x, GROUND - 5, 6, 6).replace('/>', '>')}<set attributeName="display" to="none" begin="m${i}.mouseover+0.05s" restart="never"/></rect>`,
).join('')

// The snowman shows through a window that each gathered mound raises.
const grow = (attribute: string, by: number) =>
  MOUNDS.map(
    (_, i) =>
      `<animate attributeName="${attribute}" by="${by}" additive="sum" begin="m${i}.mouseover+0.55s" dur="0.3s" fill="freeze" restart="never"/>`,
  ).join('')
const snowman =
  `<clipPath id="grown"><rect x="${MAN_LEFT}" y="${GROUND + 1}" width="18" height="0">${grow('y', -RISE)}${grow('height', RISE)}</rect></clipPath>` +
  `<g opacity="0.16">${draw(
    SNOW_ONLY.map(row => row.replace(/[ws]/g, 'g')),
    MAN_LEFT,
    MAN_TOP,
  )}</g>` +
  `<g clip-path="url(#grown)">${draw(SNOW_ONLY, MAN_LEFT, MAN_TOP)}${draw(FACE, MAN_LEFT, MAN_TOP)}${draw(BUTTONS, MAN_LEFT, MAN_TOP)}</g>`

const worn = WORN.map(
  ({ name, art, dx, dy }) =>
    `<g transform="translate(${dx} ${dy})">${draw(art, MAN_LEFT, MAN_TOP)}` +
    `<animateTransform attributeName="transform" type="translate" begin="${name}.mouseover" dur="0.7s" values="${dx} ${dy};${dx / 2} -3;0 0" fill="freeze" restart="never"/></g>`,
).join('')
const wornTouch = WORN.map(
  ({ name, x, y, w, h }) =>
    `${touch(name, x, y, w, h).replace('/>', '>')}<set attributeName="display" to="none" begin="${name}.mouseover+0.05s" restart="never"/></rect>`,
).join('')

const friendTop = GROUND - FRIEND.length
const eyes = [4, 9].map(x => rect(3 + x, friendTop + 2, 1, 2, INK)).join('')
const friend =
  `<g>${draw(FRIEND, 3, friendTop)}<g class="blink">${eyes}</g>` +
  `<animateTransform attributeName="transform" type="translate" begin="friend.mouseover" dur="0.5s" values="0 0;0 -5;0 0"/></g>`

const STYLE = `
.flake { animation: fall linear infinite; }
.blink { animation: blink 4s step-end infinite; transform-box: fill-box; transform-origin: center; }
@keyframes fall { 0% { transform: translate(0, -2px); opacity: 0; } 12% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translate(2px, 20px); opacity: 0; } }
@keyframes blink { 0% { transform: scaleY(1); } 94% { transform: scaleY(0.3); } 98% { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { .flake, .blink { animation: none; } }
`

export const PLAY_ALT = '눈밭: 눈더미와 모자, 목도리, 당근, 나뭇가지를 건드리면 눈사람이 만들어져요'

const FIELD =
  `<style>${STYLE}</style>${flakes}${snowman}${friend}` +
  // The whole layer deepens as it snows.
  `<g>${strips}<animateTransform attributeName="transform" type="translate" dur="90s" values="0 0;0 -2" fill="freeze"/></g>` +
  rect(0, GROUND + 1, WIDTH, HEIGHT - GROUND - 1, SHADE) +
  mounds +
  worn +
  touch('friend', 3, friendTop - 1, 14, 9) +
  stripTouch +
  moundTouch +
  wornTouch

/** The field, fresh: another `round` is another drawing, so it starts over. */
export const playScene = (round: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" id="round${round}" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH * 6}" height="${HEIGHT * 6}" shape-rendering="crispEdges">${FIELD}</svg>`
