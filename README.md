# GlowLens — 비의료 한국형 기초·색조 퍼스널 뷰티 큐레이션 & 데일리 루틴 웹앱

> **"추천 이유를 투명하게 설명하고, 네이버 실시간 트렌드·블로그 실사용 후기·일일 피부 루틴 기록까지 하나로 연결하는 비의료 통합 뷰티 큐레이션 실서비스"**

- **Live Production URL**: https://glowlens-phi.vercel.app
- **GitHub Repository**: https://github.com/seominji58/glowlens
- **Stitch UI Prototype**: https://stitch.withgoogle.com/projects/1566039322472549941
- **Merged Pull Requests**: [PR #1](https://github.com/seominji58/glowlens/pull/1) · [PR #2](https://github.com/seominji58/glowlens/pull/2) · [PR #3](https://github.com/seominji58/glowlens/pull/3) · [PR #4](https://github.com/seominji58/glowlens/pull/4)

> [!NOTE]
> **비의료 범위 안내 (Non-Medical Scope)**  
> GlowLens는 의학적 피부 질환 진단·치료·처방을 제공하지 않습니다. 피부 취향, 화장품 제형·성분 특성, 퍼스널컬러 톤, 예산, 일일 사용 컨디션을 바탕으로 **기초·색조 화장품 추천과 데일리 루틴 기록**을 돕는 비의료 뷰티 큐레이션 웹앱입니다.

---

## 1. 문제 정의 & 기존 뷰티 플랫폼 대비 차별화

국내 주요 뷰티 플랫폼들은 강점이 뚜렷하지만 **기초 성분(화해) · 색조 퍼스널컬러(잼페이스) · 실구매 리뷰/트렌드(네이버) · 보유 화장품 루틴 기록**이 서로 단절되어 있고, 단순 별점 랭킹만으로는 *"왜 이 제품이 내 피부·톤에 맞는지 / 구매 전 주의할 점은 무엇인지"* 한눈에 판단하기 어렵습니다.

| 플랫폼 | 핵심 강점 | 사용자 페인포인트 | GlowLens 실서비스 해결책 |
|---|---|---|---|
| **화해 (Hwahae)** | 기초 성분 분석 | 색조 퍼스널컬러·일일 루틴 기록과 단절 | 기초 성분 하이라이트 + **색조 퍼스널컬러 스워치** 통합 제공 |
| **글로우픽 (Glowpick)** | 대중 랭킹 · 평점 | 내 피부·톤·예산 기준 추천 근거가 불명확 | **5대 항목 투명 매칭 분석(%) + 구매 전 솔직 체크포인트** |
| **잼페이스 (Zamface)** | 퍼스널컬러 추천 | 기초 루틴·실시간 쇼핑 트렌드·실사용 후기 단절 | **NAVER API HUB 4종 실시간 연동**(트렌드·블로그 후기·탐색) |
| **커머스 앱(올리브영/쇼핑)** | 즉시 구매 | 미입점 브랜드 누락, 보유 화장품 PAO·루틴 기록 불가 | **네이버 쇼핑 통합 연결 + 계정별 마이 파우치(PAO) & AM/PM 루틴 로그** |

---

## 2. 실제 배포된 서비스 핵심 기능 (Mockup이 아닌 Live Production 기준)

현재 `https://glowlens-phi.vercel.app`에 배포되어 동작하는 실제 기능 목록입니다.

### ① 한국인 친숙 실제품 큐레이션 & 투명한 추천 근거
- **실제품 카탈로그 134종** (전 제품 실제 공식/네이버 CDN 제품 이미지 적용, 중복 0건):
  - **한국 네이버·올리브영 베스트셀러 24종** (`src/data/naverKbeautyCatalog.json`): 라운드랩, 아누아, 넘버즈인, 구달, 마녀공장, 코스알엑스, 달바, 메디힐, 웰라쥬, 파넬, 헤라, 정샘물, 클리오, 바닐라코, 롬앤, 페리페라, 어뮤즈, 라카, 퓌(fwee), 힌스, 데이지크
  - **국내 백화점·K-뷰티 친숙 브랜드 110종** (`src/data/sephoraCatalog.json`): 에스트라, 아비브, 조선미녀, 라네즈, 설화수, 토리든, 이니스프리, 디올, 입생로랑, 나스, 맥, 크리니크, 바비브라운, 샬롯틸버리, 에스티로더, 랑콤, 아르마니 뷰티 등
- **5대 항목 투명 매칭 리포트** (`src/lib/curation.ts`): 피부 타입 · 고민 · 제형 · 퍼스널컬러 · 예산 5개 축별 적합도(%)와 근거 문장을 상세 공개하고, **"이런 분께 특히 추천해요"**와 **"구매 전 솔직 체크 포인트(향료·예산 초과·제형 주의)"**를 함께 제공합니다.
- **2종 제품 스펙 비교 모달** (`CompareModal.tsx`): 관심 제품 2종을 가격·매칭률·제형·핵심 성분·퍼스널컬러·클린 속성 기준으로 나란히 비교합니다.

### ② NAVER Cloud Platform (`NAVER API HUB`) 4종 + Open-Meteo 실시간 API 연동
Vercel Serverless Proxy([api/naver-insight.js](./api/naver-insight.js))를 통해 API 키 노출 없이 4개의 네이버 공식 API를 실시간으로 연동합니다.

| 연동 API | 프록시 엔드포인트 | GlowLens 화면 반영 기능 |
|---|---|---|
| **NAVER 쇼핑인사이트** | `GET /api/naver-insight?mode=categories` | 추천 결과 상단 **한국 20·30대 여성 최근 8주 뷰티 관심 추이**(스킨케어·색조·선케어) 및 원클릭 필터 (`NaverBeautyTrendCard.tsx`) |
| **NAVER 검색어트렌드** | `GET /api/naver-insight?mode=product` | 제품 상세 페이지 **최근 8주 한국 네이버 통합검색 관심도 그래프** 및 전주 대비 상승/유지 배지 (`NaverProductTrendCard.tsx`) |
| **NAVER 블로그 검색** | `GET /api/naver-insight?mode=reviews` | 제품 상세 페이지 **실제 한국 사용자 네이버 블로그 후기** (`전체 · 내돈내산 · 민감성·사용감 · 지속력·발색` 주제별 실시간 조회, `NaverBlogReviewsCard.tsx`) |
| **NAVER 이미지 검색** | `GET /api/naver-insight?mode=discover` | 추천 결과 하단 **네이버 판매 인기 한국 화장품 실시간 탐색** + 카드별 인라인 블로그 실후기 & 네이버 쇼핑 바로가기 (`NaverLiveCatalogSection.tsx`) |
| **Open-Meteo 날씨 API** | `src/lib/weather.ts` | 마이 파우치 상단 **실시간 서울 기온·습도** 조회 및 습도별 데일리 보습·유분 케어 팁 제공 (`LiveWeatherBanner.tsx`) |

### ③ 회원 계정 시스템 & 계정별 마이 파우치 · 일일 루틴 기록
- **회원가입 / 로그인 / 데모 체험 / 로그아웃** (`src/hooks/useAuth.ts`, `AuthModal.tsx`): 이메일·닉네임·8자 이상 비밀번호 검증, 비의료 서비스 동의 확인, Web Crypto **SHA-256 비밀번호 해싱** 적용.
- **계정별 독립 데이터 영속화** (`src/hooks/useGlowLensStore.ts`): 로그인 계정별(`glowlens_v5_${userId}_*`)로 프로필·마이 파우치(PAO 개봉 권장기한 D-day 자동 계산 및 개봉일 수정)·AM/PM 루틴 체크리스트·일일 피부 컨디션 로그(수분·유분·화장 밀착도 + 연속 스트릭)를 분리 저장합니다.
- **입력값 검증 및 XSS 방어** (`src/lib/sanitize.ts`): 공백/빈 값 제출 차단, 200자 글자수 제한 및 실시간 카운터, HTML 특수문자 이스케이프(`&`, `<`, `>`, `"`, `'`)로 `<script>` 인젝션을 원천 차단합니다.

### ④ 전 뷰포트 반응형 레이아웃
- 모바일(360px), 분할 화면/태블릿(768px), 노트북 125~150% 배율(1024~1280px), 와이드 데스크톱(1440px+)에서 헤더 2단 전환, 카드 배지 겹침 방지, 8주 차트 가로 안전 영역, `word-break: keep-all` 한글 가독성 최적화가 적용되어 있습니다.

---

## 3. 핵심 화면 흐름 (4 Screens Flow)

Stitch 디자인 시스템([DESIGN.md](./DESIGN.md): Warm Ivory `#FAF7F2` · Rose Gold `#C68B77` · Botanical Sage Green `#7D9B84`)을 전 화면에 일관 적용했습니다.

| 화면 | 경로 / 컴포넌트 | 핵심 구성 요소 |
|---|---|---|
| **1. 홈 & 5단계 퍼스널 뷰티 퀴즈** | `src/pages/QuizPage.tsx` | 비의료 안내 배지, 5단계 선택(피부 타입·고민·제형·퍼스널컬러·예산), 인기 테마 원클릭 프리셋 3종 |
| **2. 맞춤 큐레이션 결과 피드** | `src/pages/ResultsPage.tsx` | 프로필 요약 바, **NAVER 쇼핑인사이트 8주 트렌드 카드**, 키워드/라인/카테고리/클린/퍼스널컬러 필터, 2종 비교 모달, **NAVER 실시간 한국 화장품 탐색** |
| **3. 제품 상세 · 성분 · 실시간 후기** | `src/pages/DetailPage.tsx` | 스펙·스워치, **5대 항목 매칭 근거 & 구매 전 솔직 체크포인트**, **NAVER 8주 검색 트렌드**, **NAVER 블로그 주제별 실사용 후기**, 핵심 성분·AM/PM 루틴·시너지 페어링, 네이버 쇼핑 최저가/실리뷰 링크 |
| **4. 마이 파우치 & 데일리 루틴 로그** | `src/pages/PouchPage.tsx` | 회원 상태/로그인 연동, **Open-Meteo 실시간 서울 날씨 팁**, 파우치 PAO D-day 관리, 3초 피부 컨디션 로그(XSS 방어 메모), AM/PM 루틴 체크리스트 & 연속 스트릭 |

---

## 4. GitHub Branch · PR · CI/CD 이력 (Human-in-the-Loop 검증)

모든 변경사항은 `main` 직접 Push 없이 기능 브랜치(`feat/*`, `docs/*`)에서 GitHub Actions CI(`lint` → `tsc --noEmit` → `vite build`) 및 Vercel Preview 검증을 거쳐 개발자(`seominji58`)가 직접 PR Diff 검토 후 Merge했습니다.

| PR | 상태 | 주요 변경 내용 |
|---|---|---|
| [**PR #1**](https://github.com/seominji58/glowlens/pull/1) | Merged | 실시간 화장품 DB 검색 연동, 기초·색조 **2종 제품 비교 모달(`CompareModal`)**, 개별 제품 이미지 및 TS 빌드 안정화 |
| [**PR #2**](https://github.com/seominji58/glowlens/pull/2) | Merged | 한국인 친숙 K-뷰티·백화점 브랜드 110종 정제, **5대 항목 투명 추천 근거 & 구매 전 솔직 체크포인트**, 네이버 쇼핑 링크 연결 |
| [**PR #3**](https://github.com/seominji58/glowlens/pull/3) | Merged | **회원가입·로그인(SHA-256)** 및 계정별 파우치 분리 저장, **NAVER API HUB 서버리스 프록시(`/api/naver-insight`)** + 쇼핑인사이트·검색어트렌드 연동 |
| [**PR #4**](https://github.com/seominji58/glowlens/pull/4) | Merged | **NAVER 블로그 실시간 후기**, 한국 베스트셀러 24종 추가(`naverKbeautyCatalog.json`), **NAVER 실시간 한국 화장품 탐색**, 전 뷰포트 반응형 레이아웃 보완 |
| **`docs/update-submission-and-production-docs`** | 분리 진행 | 실제 운영 배포 상태 및 14주차 제출 요건 기준 Git 문서 6종 현행화 (`docs/*` 독립 브랜치) |
| **`fix/naver-discover-quality-filter`** | 분리 진행 | 실운영 QA 중 발견된 NAVER 이미지 탐색 비화장품(보고서·비쇼핑 도메인) 노이즈 필터링 핫픽스 (`fix/*` 독립 브랜치) |

> **브랜치 전략 회고 및 개선**: 초기 프로토타입에서 실데이터·네이버 API로 빠르게 연속 피벗(PR #1~#4)할 때는 단일 `feat/*` 브랜치에서 단계별 PR·CI·Preview 검증을 수행했습니다. 이후 변경 단위 추적성을 높이기 위해 머지 완료된 기존 `feat/*` 브랜치를 정리하고, 문서 현행화(`docs/*`)와 실운영 버그 수정(`fix/*`)부터는 **목적별 독립 브랜치 생성 → CI/Preview 검수 → Human Merge → 브랜치 삭제** 전략으로 개선했습니다.

---

## 5. 기술 스택 & 환경변수 보안 구조

- **Frontend**: React 18, TypeScript 5 (`strict: true`), Vite 6, Tailwind CSS 3, `lucide-react`
- **Serverless API Proxy**: Vercel Functions (`api/naver-insight.js`) + Vite Dev Middleware (`vite.config.ts`)
- **External APIs**: NAVER Cloud Platform `NAVER API HUB` 4종 (`Shopping Insight`, `Search Trend`, `Blog Search`, `Image Search`), Open-Meteo Weather API
- **Design & Agentic DevOps**: Google Stitch MCP + `DESIGN.md`, Antigravity 3-Agent 병렬 개발, GitHub MCP(최소 권한), GitHub Actions CI (`.github/workflows/ci.yml`), Vercel Preview & Production
- **Secret Management**:
  - 로컬 키는 `.env.local`에만 보관하며 [.gitignore](./.gitignore)로 GitHub 업로드를 원천 차단합니다.
  - 배포 환경 키(`NCP_API_KEY_ID`, `NCP_API_KEY`)는 Vercel Project Settings → `Environment Variables`(Production 암호화)에만 등록하고, 클라이언트 번들(`VITE_*`)에는 절대 노출하지 않습니다.
  - 저장소에는 빈 템플릿([.env.example](./.env.example))만 제공합니다.

### 로컬 실행 방법
```bash
npm install
cp .env.example .env.local   # .env.local에 NAVER API HUB Client ID / Secret 입력
npm run dev                  # http://localhost:5173 (또는 npx vite --host 127.0.0.1 --port 3000)
npm run lint                 # ESLint 검사
npm run build                # TypeScript 검사(tsc -b) + 프로덕션 번들 빌드
```

---

## 6. 14주차 필수 제출물 8종 & 평가 기준 충족 체크리스트

| # | 필수 제출물 | 위치 / 링크 | 상태 |
|---|---|---|---|
| 1 | `Project_Brief (README.md)` | [README.md](./README.md) | 완료 |
| 2 | `Stitch_Screenshot_or_Link` | [docs/Stitch_Screens.md](./docs/Stitch_Screens.md) ([Stitch 프로젝트](https://stitch.withgoogle.com/projects/1566039322472549941)) | 완료 |
| 3 | `DESIGN.md` | [DESIGN.md](./DESIGN.md) | 완료 |
| 4 | `Agent_Plan` | [docs/Agent_Plan.md](./docs/Agent_Plan.md) | 완료 |
| 5 | `GitHub_URL` | https://github.com/seominji58/glowlens | 완료 |
| 6 | `PR_URL` | [PR #1](https://github.com/seominji58/glowlens/pull/1) · [PR #2](https://github.com/seominji58/glowlens/pull/2) · [PR #3](https://github.com/seominji58/glowlens/pull/3) · [PR #4](https://github.com/seominji58/glowlens/pull/4) | 완료 |
| 7 | `Vercel_URL` | https://glowlens-phi.vercel.app | 완료 |
| 8 | `Architecture_Diagram` | [docs/Architecture_Diagram.md](./docs/Architecture_Diagram.md) | 완료 |

- **추가 품질 증빙**: [docs/QA_Report.md](./docs/QA_Report.md) (정적 분석·빌드·XSS 방어·Live Production API 200 OK 검증 결과 기록)
