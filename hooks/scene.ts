// Pixel art: one character is one pixel, looked up in COLORS; '.' is empty.
export const COLORS: Record<string, string> = {
  w: '#f4f8fc', // snow
  s: '#c3d3e4', // snow in shade
  k: '#2f3542', // hat, eyes, buttons
  r: '#d9483b', // scarf, hat band
  d: '#a93129', // scarf in shade
  o: '#ee8a2c', // carrot
  t: '#7a5236', // twig arms
  b: '#b8704f', // the brown friend
  c: '#96573b', // the brown friend in shade
}

const SNOWMAN = [
  '......kkkkkk......',
  '......kkkkkk......',
  '......rrrrrr......',
  '....kkkkkkkkkk....',
  '.....wwwwwwws.....',
  '....wwwwwwwwss....',
  '....wwwwwwwwss....',
  '....wwwwooowss....',
  '....wwwwwwwwss....',
  '.....rrrrrrrd.....',
  't...wwwwwrrdss...t',
  '.t.wwwwwwrrdsss.t.',
  '..twwwwwwwrdssst..',
  '..wwwwwwkwwwwsss..',
  '..wwwwwwwwwwwsss..',
  '..wwwwwwkwwwwsss..',
  '...wwwwwwwwwsss...',
  '....sssssssss.....',
]

export const FRIEND = [
  '..bbbbbbbbbb..',
  '..bbbbbbbbbb..',
  '..bbbbbbbbbb..',
  'bbbbbbbbbbbbbb',
  'bbbbbbbbbbbbbb',
  '..rrrrrrrrrd..',
  '..bbbbbbrrdb..',
  '..cccccccrdc..',
  '...c.c..c.c...',
  '...c.c..c.c...',
]

const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`

const draw = (rows: readonly string[], left: number, top: number) =>
  rows
    .flatMap((row, y) =>
      // Each run of one color is one rect.
      [...row.matchAll(/([a-z])\1*/g)].map(run =>
        rect(left + run.index, top + y, run[0].length, 1, COLORS[run[0].charAt(0)] ?? 'none'),
      ),
    )
    .join('')

const eyes = (left: number, right: number, y: number, name: string) =>
  `<g class="${name}">${rect(left, y, 1, 2, '#2f3542')}${rect(right, y, 1, 2, '#2f3542')}</g>`

// x, size, seconds to fall, seconds already fallen
const FLAKES = [
  [2, 1, 7, 1], [8, 0.7, 9, 6], [14, 1, 8, 3.5], [21, 0.7, 10, 8],
  [25, 1, 7.5, 5], [31, 0.7, 9.5, 2], [37, 1, 8.5, 7], [44, 0.7, 7, 4], [49, 1, 9, 0.5],
] as const

const flakes = FLAKES.map(
  ([x, size, fall, begun]) =>
    `<rect class="flake" x="${x}" y="0" width="${size}" height="${size}" fill="#a9c4de" style="animation-duration:${fall}s;animation-delay:-${begun}s"/>`,
).join('')

const STYLE = `
.flake { animation: fall linear infinite; }
.blink { animation: blink 4s step-end infinite; transform-box: fill-box; transform-origin: center; }
.late { animation-delay: -1.7s; }
.hop { animation: hop 3s ease-in-out infinite; }
@keyframes fall { 0% { transform: translate(0, -2px); opacity: 0; } 12% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translate(2px, 20px); opacity: 0; } }
@keyframes blink { 0% { transform: scaleY(1); } 94% { transform: scaleY(0.3); } 98% { transform: scaleY(1); } }
@keyframes hop { 0%, 70%, 100% { transform: translateY(0); } 85% { transform: translateY(-2px); } }
@media (prefers-reduced-motion: reduce) { .flake, .blink, .hop { animation: none; } }
`

export const WIDTH = 156
export const HEIGHT = 63
export const ALT = '눈 내리는 날의 눈사람과 갈색 친구'

export const SCENE =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 21" width="${WIDTH}" height="${HEIGHT}" shape-rendering="crispEdges"><style>${STYLE}</style>` +
  flakes +
  rect(1, 19, 50, 1, '#dce7f1') +
  rect(3, 20, 46, 1, '#c3d3e4') +
  `<g class="hop">${draw(FRIEND, 6, 9)}${eyes(10, 15, 11, 'blink late')}</g>` +
  draw(SNOWMAN, 28, 1) +
  eyes(34, 39, 6, 'blink') +
  '</svg>'
