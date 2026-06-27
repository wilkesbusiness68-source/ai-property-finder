export const getScoreTier = (score) => {
  if (score >= 80) return { label: 'EXCELLENT FIT', color: '#16A34A', bg: '#F0FDF4', ring: '#16A34A', glow: true }
  if (score >= 65) return { label: 'STRONG FIT',    color: '#CA8A04', bg: '#FEFCE8', ring: '#CA8A04', glow: false }
  if (score >= 45) return { label: 'POSSIBLE MATCH',color: '#EA580C', bg: '#FFF7ED', ring: '#EA580C', glow: false }
  return               { label: 'POOR FIT',        color: '#DC2626', bg: '#FEF2F2', ring: '#DC2626', glow: false }
}

export const scoreLabel = (score) => getScoreTier(score).label

export const mockScore = (property) => {
  // Deterministic pseudo-random based on listing ID
  const seed = String(property.domain_listing_id || property.id || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const rand = (min, max) => min + ((seed * 1103515245 + 12345) % (max - min + 1))
  const base = 40 + (seed % 55)
  return {
    match_score: Math.min(98, Math.max(20, base)),
    score_breakdown: {
      location: Math.min(100, base + rand(-10, 10)),
      budget:   Math.min(100, base + rand(-15, 15)),
      bedrooms: Math.min(100, base + rand(-10, 20)),
      bathrooms:Math.min(100, base + rand(-10, 10)),
      land_size:Math.min(100, base + rand(-20, 10)),
      property_type: Math.min(100, base + rand(-5, 20)),
      features: Math.min(100, base + rand(-15, 15)),
    },
    strengths: [
      'Located in a highly sought-after growth corridor',
      'Well within the specified budget range',
      'Bedrooms meet the minimum requirement',
      'Strong rental yield potential for investors',
    ].slice(0, 2 + (seed % 3)),
    considerations: [
      'Land size slightly below preferred minimum',
      'Older property may require cosmetic updates',
      'Single car space may not suit all buyers',
    ].slice(0, 1 + (seed % 2)),
    red_flags: base < 50 ? ['Price at upper limit of budget', 'Location outside preferred suburbs'] : [],
    ai_commentary: `This property presents a ${base >= 70 ? 'compelling' : 'reasonable'} opportunity for the buyer based on their stated brief. The location aligns ${base >= 70 ? 'strongly' : 'moderately'} with preferred suburbs, and the property configuration meets core requirements. ${base >= 70 ? 'Recommended for immediate inspection.' : 'Worth considering alongside other options.'}`,
  }
}
