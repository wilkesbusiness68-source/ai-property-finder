import { useEffect, useRef, useState } from 'react'
import { getScoreTier } from '../utils/scoreHelpers'

export default function MatchScoreRing({ score, size = 72 }) {
  const [filled, setFilled] = useState(false)
  const tier = getScoreTier(score)
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (circ * score) / 100

  useEffect(() => {
    const t = setTimeout(() => setFilled(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`rounded-full ${tier.glow ? 'animate-glow' : ''}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke="#F1F5F9" strokeWidth={5}
          />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={tier.ring} strokeWidth={5}
            strokeDasharray={circ}
            strokeDashoffset={filled ? offset : circ}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: 'stroke-dashoffset 600ms ease-out' }}
          />
          <text
            x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
            fill={tier.color} fontSize={size < 60 ? 13 : 17} fontWeight={800}
            fontFamily="Inter, sans-serif"
          >
            {score}
          </text>
        </svg>
      </div>
      <span className="text-[10px] font-semibold tracking-widest uppercase" style={{ color: tier.color }}>
        {tier.label}
      </span>
    </div>
  )
}
