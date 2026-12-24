// Small pixel-art pieces drawn from grids, so they stay crisp at any size.

type Grid = string[] // each character is one pixel; '.' is empty

function PixelGrid({ grid, colors, size, className }: { grid: Grid; colors: Record<string, string>; size: number; className?: string }) {
  const w = grid[0].length
  const h = grid.length
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w * size} height={h * size} className={`pixelated ${className ?? ''}`} aria-hidden>
      {grid.flatMap((row, y) =>
        [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={colors[c]} />)),
      )}
    </svg>
  )
}

const CLOUD: Grid = [
  '.......pppp...........',
  '.....pppppppp...pp....',
  '...ppppyyyypppppppp...',
  '..pppyyyyyyyyppppppp..',
  'ppppyyyyyyyyyyyypppppp',
  'llllllllllllllllllllll',
  '..llllllllllllllllll..',
]

export function Cloud({ size = 5, className }: { size?: number; className?: string }) {
  return <PixelGrid grid={CLOUD} colors={{ p: '#f29bd8', y: '#ffb38a', l: '#8a6cf0' }} size={size} className={className} />
}

const STAR: Grid = ['..y..', '..y..', 'yyyyy', '..y..', '..y..']

export function Star({ size = 3, className }: { size?: number; className?: string }) {
  return <PixelGrid grid={STAR} colors={{ y: '#ffe27a' }} size={size} className={className} />
}

const MOON: Grid = [
  '....yyyy....',
  '..yyyyyyyy..',
  '.yyyyyyyyyy.',
  '.yyyyyyyyoy.',
  'yyyyyyyyyyyy',
  'yyyoyyyyyyyy',
  'yyyyyyyyyyyy',
  'yyyyyyyoyyyy',
  '.yyyyyyyyyy.',
  '.yyyyyyyyyy.',
  '..yyyyyyyy..',
  '....yyyy....',
]

export function Moon({ size = 6, className }: { size?: number; className?: string }) {
  return <PixelGrid grid={MOON} colors={{ y: '#ffe27a', o: '#f2c94c' }} size={size} className={className} />
}

/** A pixel block with a chain link: ChainScope's mark. */
const BLOCK: Grid = [
  '..kkkkkk..',
  '.kccccccK.',
  'kccccccckK',
  'kcwcccccKK',
  'kccccccckK',
  'kccccccckK',
  '.kkkkkkkk.',
]

export function BlockIcon({ size = 3, className }: { size?: number; className?: string }) {
  return <PixelGrid grid={BLOCK} colors={{ k: '#140b33', K: '#140b33', c: '#7ef2e6', w: '#ffffff' }} size={size} className={className} />
}
