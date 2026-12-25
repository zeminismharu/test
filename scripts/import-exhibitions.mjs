// data/exhibitions.json 의 '지금 하는 전시'를 사이트 전시관 정보에 넣습니다. (GitHub Actions 에서 실행)
// 운영시간·휴관일 같은 다른 정보는 그대로 두고 전시 목록만 바꿉니다. 구글 AI 는 쓰지 않습니다.
// 형식: { "checkedAt": "YYYY-MM-DD", "venues": [ { "venue": "가볼 곳 이름", "exhibitions": [ { "title", "artist", "period": "YYYY.MM.DD ~ YYYY.MM.DD", "desc" } ] } ] }
import { readFileSync } from 'node:fs';

const B = 'https://zeminism-archive.pages.dev';
const data = JSON.parse(readFileSync('data/exhibitions.json', 'utf8'));
const list = Array.isArray(data.venues) ? data.venues : [];
const checkedAt = String(data.checkedAt || '').slice(0, 10);
const str = (v, n) => String(v ?? '').trim().slice(0, n);

// 가볼 곳 이름과 맞춰 봅니다: "백남준아트센터 (용인)" → "백남준아트센터"
const base = (n) => String(n || '').replace(/\s*\(.*\)\s*$/, '').trim();
const key = (n) => base(n).replace(/\s+/g, '').toLowerCase();
const { todo = [] } = await (await fetch(`${B}/api/todo`)).json();
const known = new Map(todo.map((t) => [key(t.name), base(t.name)]));

const r = await fetch(`${B}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.ADMIN_PASSWORD || '' }) });
console.log('로그인', r.status);
if (!r.ok) process.exit(1);
const cookie = (r.headers.get('set-cookie') || '').split(';')[0];

const { venues = [] } = await (await fetch(`${B}/api/venues`)).json();
const byName = new Map(venues.map((v) => [v.name, v]));
const rows = [];
let bad = 0;
for (const v of list) {
  const name = known.get(key(v.venue));
  if (!name) { console.log(`  ✗ 가볼 곳에 없는 이름이라 건너뜀: ${JSON.stringify(v.venue)}`); bad++; continue; }
  const exhibitions = (Array.isArray(v.exhibitions) ? v.exhibitions : []).slice(0, 8)
    .map((e) => ({ title: str(e.title, 200), period: str(e.period, 100), artist: str(e.artist, 100), desc: str(e.desc, 300) }))
    .filter((e) => e.title);
  const old = byName.get(name);
  const info = { name, ...(old?.info || {}), exhibitions, exhibitionsCheckedAt: checkedAt };
  rows.push({ name, info: JSON.stringify(info), sources: JSON.stringify(old?.sources || []), updated_at: old?.updatedAt || Date.now() });
  console.log(`  ✓ ${name}: ${exhibitions.map((e) => e.title).join(' / ') || '(전시 없음)'}`);
}
if (!rows.length) { console.log('넣을 것이 없어요.'); process.exit(bad ? 1 : 0); }
const res = await fetch(`${B}/api/import`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ app: 'zeminism-archive', version: 1, tables: { venues: rows } }) });
console.log('넣기', res.status, await res.text());
if (!res.ok) process.exit(1);
