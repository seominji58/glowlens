# GlowLens Multi-Agent 역할 설계서 (`Agent_Plan`)

본 문서는 GlowLens 실서비스 개발 과정에서 **3개의 전문 Agent로 역할을 분리**하고, 파일 경계·계약 우선(Contract-First)·MCP 최소 권한·API 비밀키 격리 원칙을 통해 충돌과 보안 사고를 방지한 실제 실행 전략을 기록합니다.

---

## 1. Agent 역할 분리 및 독점 소유권 (Conflict Prevention)

| Agent | 핵심 역할 | 독점 소유 경로 | 사용 MCP / 권한 | 금지 사항 |
|---|---|---|---|---|
| **1. UI / Design Agent** | Stitch 4개 화면 프로토타입 생성·조회, `DESIGN.md` 토큰 체계화, 4개 메인 화면(`Quiz`, `Results`, `Detail`, `Pouch`) 및 모달·실시간 트렌드/후기 카드·전 뷰포트 반응형 레이아웃 구현 | `DESIGN.md`, `src/index.css`, `src/components/**` (`Header`, `AuthModal`, `CompareModal`, `ProductVisual`, `Naver*Card`, `NaverLiveCatalogSection`, `LiveWeatherBanner`), `src/pages/**`, `src/App.tsx` | **Stitch MCP** | 추천 점수 계산·API 프록시·스토리지 로직 직접 수정 금지 |
| **2. Curation Logic & API Agent** | 타입 계약 정의, 한국 실제품 카탈로그 134종(`naverKbeautyCatalog.json` 24종 + `sephoraCatalog.json` 110종), 5대 축 투명 매칭·체크포인트 엔진, NAVER API HUB 4종 서버리스 프록시(`/api/naver-insight`) 및 클라이언트 캐시, Open-Meteo 날씨 연동, SHA-256 회원 인증, 계정별 `localStorage` 영속화, XSS 방어 유틸 구현 | `src/types/**`, `src/data/**`, `src/lib/**`, `src/hooks/**`, `api/naver-insight.js`, `vite.config.ts` | 없음 (로컬·서버리스 로직 전담) | 화면 스타일·레이아웃 컴포넌트 직접 수정 금지 |
| **3. QA & DevOps Review Agent** | GitHub Actions CI 워크플로우 구성, `eslint`·`tsc`·`vite build` 검증, XSS 및 API 키 유출 0건 감사, 프로덕션 엔드포인트(`200 OK`) 검증, PR Diff 검수 및 문서 최신화 | `.github/workflows/ci.yml`, `.gitignore`, `.env.example`, `docs/QA_Report.md` | **GitHub MCP** (Read / Review 한정) | `main` 직접 Push, PR Merge 승인, Production 수동 배포 금지 |

---

## 2. 왜 3개 Agent로 분리하고 Contract-First를 적용했는가?

1. **관심사 분리(Separation of Concerns)**:
   - 실서비스 뷰티 앱은 **에디토리얼 UI·반응형 레이아웃 완성도**와 **추천 스코어링·외부 API 프록시·인증/보안 정확도**를 동시에 달성해야 합니다. UI와 로직·데이터 계층의 파일 경계를 물리적으로 분리해, 네이버 4종 API 및 회원가입을 추가하는 고도화 과정에서도 디자인 토큰이 깨지지 않았습니다.
2. **Contract-First 기반 충돌 0건 (Zero Merge Conflict)**:
   - 병렬 구현 전 `src/types/curation.ts`(`QuizProfile`, `BeautyProduct`, `ScoredProduct`, `MatchReport`, `PouchItem`, `DailySkinLog`)를 먼저 확정하고, 외부 API 응답 인터페이스를 `src/lib/naverInsight.ts`로 고정하여 UI Agent와 Logic Agent가 독립적으로 병렬 작업한 뒤 무충돌 통합을 완료했습니다.
3. **독립 검증(Independent QA)**:
   - 기능 구현을 담당한 Agent와 별도로 QA Agent가 정적 분석(`lint`, `tsc`), 번들 빌드(`vite build`), XSS 입력 테스트, 비밀키 유출 스캔(`Select-String`), 실운영 Vercel API `200 OK` 응답까지 독립 검증했습니다.

---

## 3. MCP 연결 목적 · 최소 권한 사다리 & 비밀키 통제 (Least Privilege)

13주차 권한 사다리(**Read → Review → Limited Write → Human Approval**)와 서버리스 비밀키 격리 원칙을 적용했습니다.

| 대상 | 연결 목적 | 허용 권한 범위 | 금지 범위 (Human / 서버 전용) |
|---|---|---|---|
| **Stitch MCP** | 4개 핵심 화면 프로토타입 및 디자인 시스템(`Ivory · RoseGold · Sage`) 생성·조회 | `list_projects`, `get_screen`, `generate_screen_from_text`, `create_design_system` | 최종 채택 판단 (Human 검수 필수) |
| **GitHub MCP** | 저장소 상태·PR 이력·브랜치·커밋 조회 및 Diff 검수 | `Read` (이슈·PR·커밋 조회) → `Review` (변경 검토) | **`main` 직접 Push, PR 생성/Merge 승인, 저장소 권한 변경** |
| **NAVER API HUB 키** | 쇼핑인사이트·검색어트렌드·블로그·이미지 4종 실시간 호출 | 로컬 `.env.local`(`.gitignore` 차단) 및 Vercel Server `Environment Variables`에서만 서버 프록시(`/api/naver-insight`)가 읽기 | 브라우저 클라이언트 번들(`VITE_*`) 노출, GitHub 커밋 포함 금지 |

---

## 4. Human-in-the-Loop 승인 시점 (4 Gates — 실제 이행 내역)

모든 핵심 전환점에서 개발자(**서민지**, GitHub `seominji58`)가 직접 검수·승인했습니다.

1. **Gate 1 — 기획 · 비의료 범위 · 한국 사용자 방향 확정**: 비의료 뷰티 큐레이션 스코프 확정 및 한국인 친숙 브랜드 중심·네이버 쇼핑 통합·투명 추천 근거 요구사항 직접 결정
2. **Gate 2 — Stitch UI & `DESIGN.md` 검수**: Stitch 4개 화면의 아이보리·로즈골드·세이지그린 톤과 가독성을 직접 검수 후 구현 착수
3. **Gate 3 — 로컬·Preview 실사용 검수 & 환경변수 등록**: 브라우저 실화면 검수 피드백(외부 영어 API 박스 제거, 카탈로그 개수 노출 제거, 반응형 깨짐 보완, 네이버 4종 API 확장) 반영 및 Vercel Production 환경변수(`NCP_API_KEY_ID`, `NCP_API_KEY`) 직접 등록
4. **Gate 4 — PR #1 ~ #4 Diff 검토 및 Human Merge**: 모든 PR에서 GitHub Actions CI 초록 체크를 확인한 뒤 개발자가 직접 `[Merge pull request]` 승인하여 Production(`https://glowlens-phi.vercel.app`) 자동 배포 완료
