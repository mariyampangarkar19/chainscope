/** Pixel city skyline and brick street, drawn once as one SVG. Decorative. */

const BUILDINGS = [
  // x, width, height, body colour, window colour
  [0, 18, 34, '#3b2391', '#7ef2e6'],
  [20, 12, 52, '#4a2cb0', '#f5a8e8'],
  [34, 22, 26, '#3b2391', '#ffe27a'],
  [58, 10, 64, '#5a35d0', '#7ef2e6'],
  [70, 16, 40, '#3b2391', '#f5a8e8'],
  [90, 24, 30, '#4a2cb0', '#ffe27a'],
  [116, 12, 58, '#5a35d0', '#7ef2e6'],
  [130, 20, 36, '#3b2391', '#f5a8e8'],
  [152, 14, 48, '#4a2cb0', '#7ef2e6'],
  [168, 26, 28, '#3b2391', '#ffe27a'],
  [196, 10, 70, '#5a35d0', '#f5a8e8'],
  [208, 18, 44, '#4a2cb0', '#7ef2e6'],
  [228, 22, 32, '#3b2391', '#ffe27a'],
  [252, 12, 56, '#5a35d0', '#7ef2e6'],
  [266, 20, 38, '#3b2391', '#f5a8e8'],
  [288, 32, 30, '#4a2cb0', '#ffe27a'],
] as const

const GROUND = 80

/** The strip repeats sideways at a fixed pixel scale, so towers are never cropped. */
export function Skyline() {
  return (
    <div className="flex justify-center overflow-hidden" aria-hidden>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <SkylineTile key={i} />
      ))}
    </div>
  )
}

function SkylineTile() {
  return (
    <svg viewBox={`0 0 320 ${GROUND + 14}`} width={480} height={(GROUND + 14) * 1.5} className="pixelated block shrink-0">
      {BUILDINGS.map(([x, w, h, body, win]) => {
        const top = GROUND - h
        const windows = []
        for (let wy = top + 3; wy < GROUND - 3; wy += 5) {
          for (let wx = x + 2; wx < x + w - 2; wx += 4) {
            // A fixed pattern, so some windows are dark.
            if ((wx * 7 + wy * 3) % 5 !== 0) windows.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width={2} height={2} fill={win} />)
          }
        }
        return (
          <g key={x}>
            <rect x={x} y={top} width={w} height={h} fill={body} />
            <rect x={x} y={top} width={w} height={1} fill="#140b33" opacity={0.4} />
            {windows}
          </g>
        )
      })}
      {/* antenna on the tallest tower */}
      <rect x={200} y={GROUND - 78} width={2} height={8} fill="#7ef2e6" />
      {/* street */}
      <rect x={0} y={GROUND} width={320} height={14} fill="#6a45e0" />
      {Array.from({ length: 40 }, (_, i) => (
        <rect key={i} x={i * 8 + ((i % 2) * 4)} y={GROUND + 3} width={6} height={2} fill="#9b7cff" />
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <rect key={`b${i}`} x={i * 8 + 2} y={GROUND + 8} width={6} height={2} fill="#f5a8e8" opacity={0.6} />
      ))}
    </svg>
  )
}
