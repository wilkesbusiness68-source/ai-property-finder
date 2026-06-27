import { useState } from 'react'
import { X } from 'lucide-react'

export default function TagInput({ label, value = [], onChange, placeholder = 'Type and press Enter' }) {
  const [input, setInput] = useState('')
  const add = () => {
    const t = input.trim()
    if (t && !value.includes(t)) onChange([...value, t])
    setInput('')
  }
  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div className="min-h-[42px] px-3 py-2 border border-bdr-strong rounded-btn bg-white
        focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-all">
        <div className="flex flex-wrap gap-1.5 mb-1.5">
          {value.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-primary-light
              text-primary text-[12px] font-medium rounded-pill border border-primary/20">
              {tag}
              <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))}
                className="hover:text-primary/60 transition-colors ml-0.5">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder={value.length === 0 ? placeholder : ''}
          className="w-full bg-transparent text-sm text-ink placeholder:text-ink-tertiary outline-none"
        />
      </div>
    </div>
  )
}
