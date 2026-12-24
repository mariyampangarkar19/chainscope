import { Cloud, Moon, Star } from './Pixel'

/** Fixed background: stars, drifting pixel clouds and a moon. Purely decorative. */
export function NightSky() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-night-deep via-night to-dusk" />
      <Moon className="absolute left-[3%] top-[22%] opacity-90" />
      <Star className="twinkle absolute left-[12%] top-28" />
      <Star size={2} className="twinkle absolute left-[38%] top-16 [animation-delay:0.7s]" />
      <Star className="twinkle absolute right-[30%] top-44 [animation-delay:1.3s]" />
      <Star size={2} className="twinkle absolute left-[70%] top-[55%] [animation-delay:0.4s]" />
      <Star size={2} className="twinkle absolute left-[6%] top-[62%] [animation-delay:1.9s]" />
      <Cloud className="drift absolute -left-6 top-40 opacity-80" />
      <Cloud size={4} className="drift absolute right-[18%] top-[38%] opacity-70 [animation-delay:2s]" />
      <Cloud size={3} className="drift absolute left-[22%] top-[72%] opacity-60 [animation-delay:4s]" />
    </div>
  )
}
