import { upsertProperty, upsertMatch } from './supabase'
import { mockScore } from '../utils/scoreHelpers'

const KEY = import.meta.env.VITE_OPENROUTER_API_KEY

const scoreWithAI = async (client, property) => {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
    },
    body: JSON.stringify({
      model: 'anthropic/claude-sonnet-4-6',
      max_tokens: 1000,
      messages: [
        {
          role: 'system',
          content: "You are a property matching AI for an Australian buyer's agency. Analyse properties against buyer briefs and return structured JSON only. No markdown, no backticks, no explanation.",
        },
        {
          role: 'user',
          content: `Score this property against the buyer brief.\n\nBuyer Brief: ${JSON.stringify(client)}\n\nProperty: ${JSON.stringify(property)}\n\nReturn ONLY this exact JSON:\n{"match_score":<0-100>,"score_breakdown":{"location":<0-100>,"budget":<0-100>,"bedrooms":<0-100>,"bathrooms":<0-100>,"land_size":<0-100>,"property_type":<0-100>,"features":<0-100>},"strengths":["<max 4 strings>"],"considerations":["<max 4 strings>"],"red_flags":["<max 4 strings>"],"ai_commentary":"<2-3 sentence professional paragraph>"}`,
        },
      ],
    }),
  })
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`)
  const data = await res.json()
  const raw = data.choices[0].message.content.trim().replace(/```json\n?|```/g, '')
  return JSON.parse(raw)
}

export const runMatchingForClient = async (client, properties, onProgress) => {
  const results = []
  for (let i = 0; i < properties.length; i++) {
    const property = properties[i]
    onProgress?.({ index: i, total: properties.length, property })
    try {
      const saved = await upsertProperty({
        domain_listing_id: property.domain_listing_id,
        address: property.address,
        suburb: property.suburb,
        state: property.state,
        postcode: property.postcode,
        price: property.price,
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        car_spaces: property.car_spaces,
        land_size: property.land_size,
        property_type: property.property_type,
        features: property.features,
        description: property.description,
        images: property.images,
        listing_url: property.listing_url,
        days_on_market: property.days_on_market,
        fetched_at: new Date().toISOString(),
      })
      const ai = KEY ? await scoreWithAI(client, property) : mockScore(property)
      const match = await upsertMatch({
        client_id: client.id,
        property_id: saved.id,
        match_score: ai.match_score,
        score_breakdown: ai.score_breakdown,
        strengths: ai.strengths,
        considerations: ai.considerations,
        red_flags: ai.red_flags,
        ai_commentary: ai.ai_commentary,
        status: 'New',
      })
      results.push({ property: saved, match, ai })
    } catch (err) {
      console.error('Scoring error for', property.domain_listing_id, err)
    }
  }
  onProgress?.({ index: properties.length, total: properties.length, done: true })
  return results
}
