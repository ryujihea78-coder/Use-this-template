# 배포 — Vercel

## 올리기 전

- [ ] `npm run check` 통과
- [ ] Firebase 콘솔 Firestore 규칙 탭의 내용이 `firestore.rules`와 같음(고쳤으면 다시 게시)
- [ ] Authentication에서 이메일/비밀번호 사용 설정
- [ ] `.env.local`이 git에 없음 — `git status`에 보이지 않아야 함
- [ ] 개인정보 처리방침에 방문 통계(Google Analytics)를 적음 — GA를 쓸 때(README 4장)

## Vercel

1. GitHub에 올린 저장소를 vercel.com → Add New → Project에서 Import
2. Framework는 Vite로 잡힘 — Build Command `npm run build`, Output `dist`
3. Environment Variables에 `.env.local`의 값을 같은 이름으로 넣음 — `VITE_FIREBASE_…` 여섯과 `VITE_GA_MEASUREMENT_ID`(README 2장의 표)
4. Deploy → 받은 주소에서 회원가입 · 글쓰기 · 앨범 만들기를 확인. 화면 맨 위에 「비어 있는 환경 변수가 있습니다」 알림이 보이면 거기 적힌 키를 3에 더하고 다시 배포(값은 빌드할 때 들어감)
5. GA를 넣었으면 GA 보고서의 실시간(Realtime)에서 방문이 보이는지 확인(README 4장)

`vercel.json`은 어느 주소로 들어와도 `index.html`을 돌려줍니다. React Router가 주소를 보고 화면을 고르므로 `/posts/…`를 새로고침해도 열립니다.

## 다른 길 — Firebase Hosting

`firebase.json`에 hosting 칸(`"public": "dist"`, 모든 주소를 `/index.html`로)을 더하고 `npm run build` 뒤 `npx firebase-tools deploy --only hosting`. 수업 login-tailwind(DAY 34 · 35)의 `firebase.json`과 같은 모양입니다.
