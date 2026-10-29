// 동기화 API: 동기화 코드 하나당 단어장 하나를 KV(WORDS 바인딩)에 저장한다.
// GET  /api/sync            -> 상태 확인
// GET  /api/sync?code=XXXX  -> 저장된 단어장
// PUT  /api/sync?code=XXXX  -> 단어장 저장 (body: { words: [...] })

const CODE_RE = /^[A-Za-z0-9]{6,32}$/;
const MAX_BYTES = 1_000_000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  if (!env.WORDS) return json({ ok: false, error: "KV 저장소(WORDS)가 연결되지 않았어요." }, 503);

  if (request.method === "GET" && !code) return json({ ok: true });
  if (!code || !CODE_RE.test(code)) return json({ ok: false, error: "동기화 코드가 올바르지 않아요." }, 400);

  const key = "words:" + code.toUpperCase();

  if (request.method === "GET") {
    const saved = await env.WORDS.get(key, "json");
    return json({ ok: true, data: saved || { words: [], updatedAt: 0 } });
  }

  if (request.method === "PUT") {
    const text = await request.text();
    if (text.length > MAX_BYTES) return json({ ok: false, error: "데이터가 너무 커요." }, 413);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ ok: false, error: "JSON 형식이 아니에요." }, 400);
    }
    if (!Array.isArray(body.words)) return json({ ok: false, error: "words 배열이 필요해요." }, 400);
    const data = { words: body.words, updatedAt: Date.now() };
    await env.WORDS.put(key, JSON.stringify(data));
    return json({ ok: true, updatedAt: data.updatedAt });
  }

  return json({ ok: false, error: "지원하지 않는 요청이에요." }, 405);
}
