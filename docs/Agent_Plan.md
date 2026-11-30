# GlowLens Multi-Agent 역할 설계서 (`Agent_Plan`)

본 문서는 GlowLens 프로젝트에서 **3개의 전문 Agent로 역할을 분리**하고, 파일 경계·계약 우선(Contract-First)·MCP 최소 권한 원칙을 통해 충돌과 오작동을 방지하는 실행 전략을 정의합니다.

---

## 1. Agent 역할 분리 및 소유권 (Conflict Prevention)

| Agent | 핵심 역할 | 독점 소유 파일 / 경로 | 사용 MCP | 비고 |
|---|---|---|---|---|
| **1. UI / Design Agent** | Stitch 4개 화면 프로토타입 생성·조회, `DESIGN.md` 토큰 정리, 화면 레이아웃 및 UI 컴포넌트 구현 | `DESIGN.md`, `src/styles/**`, `src/components/**`, `src/pages/**` | **Stitch MCP** | 비즈니스 계산 로직 직접 작성 금지 |
| **2. Curation Logic & Data Agent** | 비의료 기초·색조 화장품 Mock 데이터셋(16종, 퍼스널컬러 스워치·PAO 포함), 5단계 퀴즈(피부타입·고민·제형·퍼스널컬러·예산) 매칭·필터 알고리즘, `localStorage` 파우치·AM/PM 루틴·일일 피부 컨디션 로그 훅, 입력값 검증/XSS 방어 유틸 구현 | `src/types/**`, `src/data/**`, `src/lib/**`, `src/hooks/**` | 없음 (로컬 전용) | 스타일·레이아웃 파일 수정 금지 |
| **3. QA & DevOps Review Agent** | GitHub Actions CI 워크플로우 구성, 기능·보안(XSS) 테스트, `npm run build` / `lint` 검증, PR Diff 자체 검수 리포트 작성 | `.github/workflows/ci.yml`, `docs/QA_Report.md` | **GitHub MCP** | 프로덕션 머지·배포 직접 실행 금지 |

---

## 2. 왜 병렬·별도 Agent로 분리했는가?

1. **관심사 분리(Separation of Concerns)**:
   - 뷰티 큐레이션 앱은 **시각적 완성도(UI/UX)**와 **추천 스코어링·필터 정확도(Logic)**가 모두 중요합니다. 한 Agent가 둘을 동시에 수정하면 스타일 수정 중 추천 로직이 깨지거나, 로직 수정 중 `DESIGN.md` 규칙이 무너지는 사이드 이펙트가 발생합니다.
2. **충돌 방지(Zero Merge Conflict)를 위한 계약 우선 설계**:
   - 병렬 구현 전 `src/types/curation.ts`(퀴즈 응답, 제품 스키마, 추천 결과, 파우치 메모 타입)를 먼저 확정합니다.
   - 이후 **UI Agent**와 **Logic Agent**가 서로 겹치지 않는 디렉터리에서 병렬 작업하고, 마지막에 페이지 계층에서 깔끔하게 조립합니다.
3. **독립 검증(Independent QA)**:
   - 코드를 작성한 Agent가 스스로 "완료"를 선언하지 않고, 별도의 **QA Agent**가 빌드·린트·브라우저 시나리오·XSS 입력 방어를 독립적으로 검증합니다.

---

## 3. MCP 연결 목적 및 최소 권한 통제 (Least Privilege)

13주차 권한 사다리(**Read → Review → Limited Write → Human Approval**)를 적용합니다.

| MCP 서버 | 연결 목적 | 허용 권한 범위 | 금지 범위 (Human 전용) |
|---|---|---|---|
| **Stitch MCP** | 4개 화면 UI 프로토타입 생성, 디자인 시스템 조회 및 코드 반영 | 프로젝트/화면 조회(`list_projects`, `get_screen`), 화면 생성/편집(`generate_screen_from_text`, `edit_screens`) | 최종 디자인 채택 판단(Human 검수) |
| **GitHub MCP** | 저장소 상태 조회, 브랜치/PR 생성, Diff 및 Actions 통과 여부 확인 | 1단계 `Read`(파일·커밋·PR 조회) → 2단계 `Review`(Diff 검수 의견) → 3단계 `Limited Write`(`feat/*` 브랜치 한정) | **`main` 직접 Push, PR Merge 승인, Production 배포** |

---

## 4. Human-in-the-Loop 승인 시점 (4 Gates)

모든 자동화 단계 사이에서 **사람(개발자 서민지)**이 최종 의사결정을 수행합니다.

1. **Gate 1 — 기획 및 범위 승인**: 비의료 뷰티 큐레이션 스코프(`README.md`) 및 Agent 역할 경계(`Agent_Plan.md`) 확정
2. **Gate 2 — Stitch 디자인 검수**: 생성된 4개 화면의 가독성·톤앤매너·비의료 안내 표기를 직접 확인 후 `DESIGN.md` 확정
3. **Gate 3 — PR & Vercel Preview 검수**: GitHub Actions(`CI - Lint & Build Check`) 초록 통과 확인 후, Vercel Preview URL에서 모바일/데스크톱 UI, 추천 필터, XSS 입력 방어(`<script>alert(1)</script>`)를 직접 테스트
4. **Gate 4 — `main` Merge & Production 승인**: PR Diff 확인 후 사람이 직접 `[Merge pull request]` 승인 및 Production URL 최종 동작 확인
