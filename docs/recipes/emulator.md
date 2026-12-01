# 에뮬레이터로 켜기 (선택)

실제 Firebase 프로젝트 대신 내 컴퓨터에서 Authentication · Firestore를 흉내 냅니다. `firestore.rules`를 고치며 바로 시험할 때 씁니다.

필요한 것 : Java 21 이상(Firestore 에뮬레이터), Firebase CLI(`npx firebase-tools`).

1. `.env.local` — Firebase 값 여섯이 모두 있어야 Firebase 구현으로 켜지므로(하나라도 비면 예시 데이터) 에뮬레이터에도 여섯을 적습니다. `PROJECT_ID`는 2의 `--project`와 같게, 나머지는 자리만 채운 demo 값입니다.
   ```
   VITE_FIREBASE_API_KEY=demo-key
   VITE_FIREBASE_AUTH_DOMAIN=demo-oz-starter.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=demo-oz-starter
   VITE_FIREBASE_STORAGE_BUCKET=demo-oz-starter.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=0
   VITE_FIREBASE_APP_ID=demo-app
   VITE_FIREBASE_EMULATOR=true
   ```
2. 터미널 하나 : `npx firebase-tools emulators:start --project demo-oz-starter` — `firebase.json`대로 Authentication 9099 · Firestore 8085, 규칙은 `firestore.rules`
3. 다른 터미널 : `npm run seed`(예시 데이터, 선택) 뒤 `npm run dev`

`demo-`로 시작하는 프로젝트 id는 실제 프로젝트에 연결하지 않아 로그인 없이 씁니다. 에뮬레이터를 끄면 데이터도 사라지므로, 다시 켜면 `npm run seed`부터 합니다.
