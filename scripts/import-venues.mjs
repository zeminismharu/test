// data/venues.json 의 전시관 정보(운영시간·휴관일)를 사이트에 넣습니다. (GitHub Actions 에서 실행)
// AI 한도 때문에 전시관 정보가 비어 있을 때, 사람이 확인한 정보로 채우는 용도입니다.
import { readFileSync } from 'node:fs';

const B = 'https://zeminism-archive.pages.dev';
const list = JSON.parse(readFileSync('data/venues.json', 'utf8'));
const r = await fetch(`${B}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.ADMIN_PASSWORD || '' }) });
const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
console.log('로그인', r.status);
const now = Date.now();
const rows = list.map(({ sources = [], ...info }) => ({
  name: info.name,
  info: JSON.stringify({ exhibitions: [], ...info }),
  sources: JSON.stringify(sources.map(([uri, title]) => ({ uri, title }))),
  updated_at: now,
}));
const res = await fetch(`${B}/api/import`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ app: 'zeminism-archive', version: 1, tables: { venues: rows } }) });
console.log('넣기', res.status, await res.text());
const { venues = [] } = await (await fetch(`${B}/api/venues`)).json();
for (const v of venues) console.log(`  ${v.name} | 휴관: ${v.info?.closed}`);
