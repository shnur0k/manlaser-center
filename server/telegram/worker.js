const reply = (body, status, origin) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, Vary: 'Origin' },
});

// Получатель хранится только на сервере: посетитель не может подменить chat_id.
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim());
    if (!origin || !allowed.includes(origin)) return reply({ ok: false }, 403, 'null');
    if (request.method === 'OPTIONS') return new Response(null, {
      status: 204,
      headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' },
    });
    if (request.method !== 'POST') return reply({ ok: false }, 405, origin);
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID || !env.BOOKING_LIMITER) return reply({ ok: false }, 503, origin);
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip) return reply({ ok: false }, 403, origin);
    const { success } = await env.BOOKING_LIMITER.limit({ key: ip });
    if (!success) return reply({ ok: false }, 429, origin);
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({ ok: false }, 415, origin);
    let raw = '';
    try {
      const reader = request.body?.getReader();
      if (!reader) return reply({ ok: false }, 400, origin);
      const chunks = []; let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 12000) { await reader.cancel(); return reply({ ok: false }, 413, origin); }
        chunks.push(value);
      }
      const bytes = new Uint8Array(size); let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      raw = new TextDecoder().decode(bytes);
      const data = JSON.parse(raw);
      if (typeof data.message !== 'string' || !data.message.startsWith('Заявка с сайта manlaser\n') || data.message.length > 3500) return reply({ ok: false }, 400, origin);
      const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: `${env.TEST_MODE === 'true' ? 'ТЕСТОВАЯ ЗАЯВКА\n\n' : ''}${data.message}` }),
        signal: AbortSignal.timeout(10000),
      });
      const result = await response.json();
      return reply({ ok: response.ok && result.ok === true }, response.ok && result.ok === true ? 200 : 502, origin);
    } catch {
      // Не записываем телефоны, текст заявки и токен в журналы.
      return reply({ ok: false }, 502, origin);
    }
  },
};
