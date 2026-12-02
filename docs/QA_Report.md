# GlowLens QA 및 실운영 배포 검증 리포트 (`QA_Report.md`)

- **최종 검증 일시**: 2026-12-02
- **검증 대상**: GlowLens 실운영 Production 배포본 (`https://glowlens-phi.vercel.app`, `main` 기준 PR #1 ~ #4 반영 완료)
- **검증 주체**: QA & DevOps Review Agent (독립 검증)

---

## 1. 정적 분석 · 타입체크 · 프로덕션 빌드 검증

| 검증 항목 | 실행 명령어 | 결과 | 비고 |
|---|---|---|---|
| **ESLint 코드 품질** | `npm run lint` | **PASS** | 0 errors, 0 warnings |
| **TypeScript 엄격 타입체크** | `npx tsc --noEmit` / `tsc -b` | **PASS** | `strict: true`, `noUnusedLocals: true` 통과 |
| **Vite 프로덕션 번들 빌드** | `npm run build` | **PASS** | `dist/` 정상 생성 (1,611 modules, 2.77s) |
| **의존성 보안 감사** | `npm install` (audit) | **PASS** | 0 vulnerabilities |
| **GitHub Actions CI** | `.github/workflows/ci.yml` | **PASS** | PR #1 ~ #4 및 `main` 전 구간 초록 체크 통과 |

---

## 2. Live Production API 실동작 검증 (`https://glowlens-phi.vercel.app`)

2026-12-02 기준, 배포된 Vercel Serverless Function(`/api/naver-insight`)에 대해 실제 HTTP 요청을 전송해 **NAVER API HUB 4종 실시간 연동 및 응답 무결성**을 확인했습니다.

| 검증 대상 API | 호출 엔드포인트 (Production) | 응답 결과 | 확인된 실데이터 |
|---|---|---|---|
| **NAVER 쇼핑인사이트** | `GET /api/naver-insight?mode=categories` | **200 OK** (`ok: true`) | 한국 20·30대 여성 `스킨케어 · 색조메이크업 · 선케어` 최근 8주 주간 관심 추이 (`2026-10-05 ~ 2026-12-02`) |
| **NAVER 검색어트렌드** | `GET /api/naver-insight?mode=product&brand=에스트라&name=아토베리어365&line=skincare` | **200 OK** (`ok: true`) | 제품·브랜드 최근 8주 한국 네이버 통합검색 상대 지수 |
| **NAVER 블로그 검색** | `GET /api/naver-insight?mode=reviews&brand=라운드랩&name=1025+독도+토너&topic=real` | **200 OK** (`ok: true`) | 실제 내돈내산 한국 네이버 블로그 후기 4건(HTML 태그 제거·날짜 포맷 정규화 완료) |
| **NAVER 이미지 검색** | `GET /api/naver-insight?mode=discover&query=롬앤+글로우+틴트` | **200 OK** (`ok: true`) | 네이버 CDN(`search.pstatic.net`) 썸네일 및 네이버 쇼핑·블로그 링크 8건 |
| **Open-Meteo 서울 날씨** | `src/lib/weather.ts` (`fetchSeoulWeather`) | **200 OK** | 실시간 서울 기온·습도 조회 및 네트워크 장애 시 안전한 Fallback 동작 |

---

## 3. 보안 · 비밀키 격리 · XSS 방어 감사

- [x] **API 키 유출 0건 확인**:
  - `.env.local`은 `.gitignore`(`.env`, `.env.*`, `*.local`)로 Git 추적에서 완전 제외됨.
  - 추적 소스(`api/**`, `src/**`, `vite.config.ts`, `.env.example`) 및 빌드 산출물(`dist/assets/*`) 전수 검색 결과 실제 API 키 문자열 매칭 **0건 (`False`)** 확인.
  - Vercel 배포 환경에서는 `NCP_API_KEY_ID`, `NCP_API_KEY`를 Production 암호화 환경변수로만 주입하고 브라우저 번들(`VITE_*`)에 노출하지 않음.
- [x] **회원 인증 보안 (`src/hooks/useAuth.ts`)**:
  - 이메일 형식·닉네임(2~16자)·비밀번호(8자 이상)·비의료 안내 동의 체크 검증 적용.
  - 비밀번호는 Web Crypto API **SHA-256 해시**로 변환 후 저장하며, 계정별(`glowlens_v5_${userId}_*`)로 파우치·루틴·피부 로그를 격리 보관.
- [x] **입력값 검증 및 XSS 방어 (`src/lib/sanitize.ts`)**:
  - 일일 피부 컨디션 메모에서 공백/빈 값 제출 차단, 최대 200자 제한(`N / 200`), HTML 특수문자(`&`, `<`, `>`, `"`, `'`) 이스케이프 처리.
  - 네이버 블로그/이미지 검색 결과 문자열도 서버 프록시 단계에서 `stripHtml()`로 정제 후 React 안전 텍스트 노드로 렌더링(`dangerouslySetInnerHTML` 0건).

---

## 4. 서비스 완성도 · 반응형 · 비의료 범위 체크리스트

- [x] **비의료 범위 철저 준수**: 상단 고정 안내 바, 퀴즈, 결과, 제품 상세, 마이 파우치, 회원가입 동의 모달 전 구간에 비의료 뷰티 큐레이션 고지 표기(의학적 진단·치료·처방 문구 0건).
- [x] **한국 사용자 중심 실제품 134종**: 네이버·올리브영 베스트셀러 24종(`naverKbeautyCatalog.json`) + 한국 친숙 K-뷰티·백화점 브랜드 110종(`sephoraCatalog.json`), 중복 이미지 0건, 카탈로그 규모 노출 문구 제거, 네이버 쇼핑 구매·리뷰 링크 통일.
- [x] **투명한 추천 근거 & 비교**: 5대 항목(피부타입·고민·제형·퍼스널컬러·예산) 적합도 바 + 추천 대상 + 구매 전 솔직 체크포인트 + 2종 제품 스펙 비교 모달(`CompareModal`).
- [x] **전 뷰포트 반응형 레이아웃 검증**:
  - 360px 모바일 / 768px 분할 화면 / 1024~1280px 노트북 고배율(125~150%) / 1440px+ 데스크톱에서 헤더 2단 전환, 카드 배지↔하트 버튼 겹침 방지, 12컬럼 `min-w-0` 오버플로 차단, `word-break: keep-all` 한글 줄바꿈 최적화 확인.

---

## 5. GitHub Branch · PR · Human-in-the-Loop 이력 감사

- **기여자 무결성**: 모든 커밋 단독 작성자(`seominji58`), AI 공동 작성자 표기 없음, `main` 직접 Push 0건.
- **Merged PR 이력**:
  - [PR #1](https://github.com/seominji58/glowlens/pull/1): 실시간 화장품 DB 검색, 2종 비교 모달, 개별 제품 이미지
  - [PR #2](https://github.com/seominji58/glowlens/pull/2): 한국 친숙 브랜드 110종 정제, 5대 항목 추천 근거 & 구매 전 체크포인트, 네이버 쇼핑 연결
  - [PR #3](https://github.com/seominji58/glowlens/pull/3): 회원가입/로그인(SHA-256), NAVER API HUB 서버리스 프록시(쇼핑인사이트·검색어트렌드)
  - [PR #4](https://github.com/seominji58/glowlens/pull/4): NAVER 블로그 실시간 후기, 한국 베스트셀러 24종 추가, 네이버 실시간 화장품 탐색, 전 뷰포트 반응형 보완
- **브랜치 전략 개선 이력**:
  - PR #1~#4 구간에서는 연속 기능 피벗을 단일 `feat/*` 브랜치로 진행했으나, 추적성 개선을 위해 이후 `docs/update-submission-and-production-docs`(문서 현행화)와 `fix/naver-discover-quality-filter`(실운영 API 비화장품 노이즈 수정)부터 목적별 독립 브랜치 전략(`feat/` · `docs/` · `fix/`)을 적용했습니다.
