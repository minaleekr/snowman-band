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
  g: '#8fa3b8', // where the snowman will stand
}

export const SNOWMAN = [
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

export const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`

export const draw = (rows: readonly string[], left: number, top: number) =>
  rows
    .flatMap((row, y) =>
      // Each run of one color is one rect.
      [...row.matchAll(/([a-z])\1*/g)].map(run =>
        rect(left + run.index, top + y, run[0].length, 1, COLORS[run[0].charAt(0)] ?? 'none'),
      ),
    )
    .join('')
