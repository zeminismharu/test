# 영단어 테스트

올린 영단어로 10문제씩 복습하는 PWA입니다. Cloudflare Pages + KV로 동작합니다.

- `public/` — 앱 화면 (index.html, manifest, service worker, 아이콘)
- `functions/api/sync.js` — 기기 간 동기화 API (KV 바인딩 이름: `WORDS`)

## Cloudflare Pages 배포 (GitHub 연결)

1. Cloudflare 대시보드 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → 이 저장소 선택
2. 빌드 설정
   - Production branch: `word-test`
   - Framework preset: `None`
   - Build command: 비움
   - Build output directory: `public`
3. **Save and Deploy**
4. 동기화용 KV 연결
   - **Storage & Databases → KV** → **Create namespace** (이름 예: `word-test-words`)
   - Pages 프로젝트 → **Settings → Bindings** → **Add → KV namespace**
     - Variable name: `WORDS`, 방금 만든 namespace 선택
   - **Deployments**에서 최신 배포를 **Retry deployment** (바인딩은 다시 배포해야 적용됨)
5. `https://<프로젝트>.pages.dev/api/sync` 가 `{"ok":true}` 를 돌려주면 완료

이후 `word-test` 브랜치에 푸시할 때마다 자동으로 다시 배포됩니다.
