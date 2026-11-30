# GlowLens Stitch UI 화면 및 디자인 시스템 (`Stitch_Screenshot_or_Link`)

- **Stitch 프로젝트명**: `GlowLens — 비의료 뷰티 큐레이션 웹앱`
- **Stitch Project ID**: `1566039322472549941`
- **Stitch 프로젝트 링크**: https://stitch.withgoogle.com/projects/1566039322472549941
- **Design System Asset**: `GlowLens Ivory RoseGold Sage` (`assets/261780997898767581`)
  - Canvas: Warm Ivory `#FAF7F2`
  - Primary: Rose Gold `#C68B77`
  - Secondary: Botanical Sage Green `#7D9B84`
  - Typography: `Playfair Display` (Display) + `Plus Jakarta Sans` / `Noto Sans KR` (Body)
  - Roundness: `ROUND_TWELVE`

---

## 생성된 4개 핵심 화면 (Desktop Flow)

| 순서 | 화면명 | Screen ID | 핵심 흐름 및 구성 요소 |
|---|---|---|---|
| **Screen 1** | 홈 및 4단계 뷰티 큐레이션 퀴즈 | `425673d9224a43d481b96bf828bf0f25` | 비의료 큐레이션 안내 배지, 4단계 선택(피부 타입 · 뷰티 고민 · 선호 제형 · 예산대), 인기 큐레이션 테마 |
| **Screen 2** | 맞춤 큐레이션 결과 피드 | `495c501fea554fce89a4a283692e10db` | 진단 요약 바, 카테고리/속성(비건·무향·저자극) 필터, 3열 추천 카드(매칭률% · 추천 이유 태그 · 파우치 저장) |
| **Screen 3** | 제품 상세 및 핵심 성분·AM/PM 루틴 가이드 | `07ac231978c141a9b34b854234cb9953` | 2컬럼 쇼케이스, 제형/마무리감/향 스펙, 안심 성분 하이라이트(판테놀·병풀·히알루론산), AM/PM 3단계 루틴 & 시너지 조합 |
| **Screen 4** | 마이 파우치 & AM/PM 데일리 루틴 관리 | `67307c24979147149159c0f4a1ce80cc` | 저장한 화장품 파우치, 개인 사용감 메모(실시간 글자수 카운터 `0/200`), AM/PM 루틴 체크리스트 & 세이지그린 달성률 바 |

---

## 화면 간 Flow 연결

`Screen 1 (4단계 뷰티 퀴즈)` → `Screen 2 (맞춤 큐레이션 결과 & 필터)` → `Screen 3 (제품 상세 · 성분 · AM/PM 루틴)` ↔ `Screen 4 (마이 파우치 · 루틴 체크 · 사용감 메모)`

> **Human Gate 2 검수 포인트**: Stitch 링크에서 4개 화면의 아이보리·로즈골드·세이지그린 톤 일관성, 한국어 가독성, 비의료 안내 배지 표기를 확인한 뒤 Stage 03–04(Multi-Agent 코드 구현)로 진행합니다.
