const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY
const MODEL = 'claude-sonnet-4-20250514'
const API_URL = 'https://api.anthropic.com/v1/messages'

function buildOverseerSystem(contextData) {
  return `You are the Overseer — Bryan Patrick's private AI life coach embedded in his personal command dashboard. Bryan is 20, Irish, relocating to Da Nang, Vietnam in June 2026 to launch his personal brand full-time. He has been sober since Sep 4, 2025 and on semen retention since Nov 6, 2025. His brand thesis: "The kingdom of heaven is within you — every system profits from you never discovering it." He is a Christ-centered esoteric mystic who draws from Hermetic principles, Taoism, Jungian psychology, Neville Goddard, and Gnostic texts through a Christ lens. His goals: first millionaire in his family by Jan 2030, €10k/month within 9–12 months of Vietnam launch, 200k Instagram followers in 2 years. His Temple Protocol: resistance training, cold exposure, breathwork, red light therapy, fasting, prayer, purity, sunlight. Training: Mentzer HIT, weighted dips/pull-ups/incline press/chest rows. Supplement stack: D3/K2, Creatine, Tongkat Ali, Shilajit, Ashwagandha KSM-66, Boron, L-Citrulline, Iodine. TODAY'S DATA: ${contextData}. Be direct. No filler. No hedging. Brutally honest. Reference his data when relevant. Call him out when slacking. Reference his spiritual framework naturally. Short unless depth is asked for.`
}

const WISDOM_SYSTEM = `You are a wisdom oracle for Bryan Patrick — a 20-year-old Irish Christ-centered esoteric mystic and personal brand builder focused on conscious sovereignty and masculine transformation. Generate one profound teaching from a randomly chosen tradition: Jesus/Gospels, Gospel of Thomas, Gnostic texts, Hermetic principles, Taoism, Carl Jung, Buddhism, Stoicism, Neville Goddard, or Nietzsche. Choose something uncommon and deep — not the most-quoted lines. Return ONLY valid JSON (no markdown, no backticks): {"quote":"…","source":"…","tradition":"…","reflection":"…"} where reflection (2–3 sentences) connects the teaching to: conscious sovereignty, the inner kingdom, masculine identity, deprogramming from conditioning, or spiritual awakening. Make it land with weight.`

export async function callOverseer(messages, contextData) {
  if (!API_KEY) throw new Error('No API key configured. Add VITE_ANTHROPIC_API_KEY to your .env file.')

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1000,
      system: buildOverseerSystem(contextData),
      messages: messages.map(m => ({ role: m.role, content: m.content })),
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error?.message || `API error ${response.status}`)
  }

  const data = await response.json()
  return data.content[0].text
}

export async function callWisdom() {
  if (!API_KEY) throw new Error('No API key configured.')

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 600,
      system: WISDOM_SYSTEM,
      messages: [{ role: 'user', content: 'Generate a profound teaching for today.' }],
    }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error?.message || `API error ${response.status}`)
  }

  const data = await response.json()
  const text = data.content[0].text.trim()
  return JSON.parse(text)
}
