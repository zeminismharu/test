# 영단어 테스트

올린 영단어로 10문제씩 복습하는 PWA입니다. Cloudflare Pages + KV로 동작합니다.

- `public/` — 앱 화면 (index.html, manifest, service worker, 아이콘)
- `functions/api/sync.js` — 기기 간 동기화 API (KV 바인딩 이름: `WORDS`)

## 배포

`word-test` 브랜치에 올리면 GitHub Actions(`.github/workflows/deploy.yml`)가 자동으로 Cloudflare Pages(프로젝트 `word-test`)에 배포합니다.
저장소에 있는 `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID` 비밀값을 쓰고, 동기화 저장소(KV `word-test-words`)는 없으면 만들어 `WORDS` 로 연결합니다.

- 주소: https://word-test.pages.dev (이름이 이미 쓰이고 있으면 Actions 로그의 '주소 확인'에 나온 주소)
- `/api/sync` 가 `{"ok":true}` 를 돌려주면 동기화까지 정상
