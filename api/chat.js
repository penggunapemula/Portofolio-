// Vercel Function: API key hanya ada di server, tidak pernah dikirim ke browser.
import { systemPrompt } from '../server/knowledge.js'

const URL_GROQ = 'https://api.groq.com/openai/v1/chat/completions'
const hits = new Map()

// Pembatas sederhana per IP (berlaku per instance server).
function limited(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 500) hits.clear()
  return recent.length > 8
}

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request) {
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== request.headers.get('host')) return json({ error: 'forbidden' }, 403)

  const key = process.env.GROQ_API_KEY
  if (!key) return json({ error: 'not_configured' }, 503)
  if (limited(request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local')) return json({ error: 'busy' }, 429)

  let body
  try { body = await request.json() } catch { return json({ error: 'bad_request' }, 400) }
  const messages = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? 500 : 1500) }))
  if (messages.at(-1)?.role !== 'user') return json({ error: 'bad_request' }, 400)

  // Jika model utama gagal atau kuotanya habis, coba model berikutnya.
  const models = [process.env.GROQ_MODEL || 'openai/gpt-oss-20b', 'openai/gpt-oss-120b']
  let status = 502
  for (const model of models) {
    try {
      const response = await fetch(URL_GROQ, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt(body.lang) }, ...messages],
          temperature: 0.3,
          max_completion_tokens: 700,
          ...(model.startsWith('openai/gpt-oss') && { reasoning_effort: 'low', include_reasoning: false }),
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) {
        console.error('Groq', model, response.status, (await response.text()).slice(0, 300))
        status = response.status === 429 ? 429 : 502
        continue
      }
      const reply = (await response.json()).choices?.[0]?.message?.content?.trim()
      if (reply) return json({ reply })
    } catch (error) {
      console.error('Groq', model, error.message)
    }
  }
  return json({ error: status === 429 ? 'busy' : 'failed' }, status)
}
