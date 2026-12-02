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

## 1. Stitch로 생성한 4개 핵심 프로토타입 화면 (Desktop Flow)

| 순서 | 화면명 | Screen ID | Stitch 초기 프로토타입 구성 | 실제 배포본(`glowlens-phi.vercel.app`) 고도화 반영 |
|---|---|---|---|---|
| **Screen 1** | 홈 및 퍼스널 뷰티 큐레이션 퀴즈 | `425673d9224a43d481b96bf828bf0f25` | 비의료 안내 배지, 4단계 선택(피부·고민·제형·예산), 인기 테마 | **퍼스널컬러 톤(5종 스워치)** 단계 추가(5단계 퀴즈) + 3종 원클릭 테마 프리셋 |
| **Screen 2** | 맞춤 큐레이션 결과 피드 | `495c501fea554fce89a4a283692e10db` | 진단 요약 바, 카테고리/클린 필터, 3열 추천 카드 | **NAVER 쇼핑인사이트 8주 트렌드 카드**, 한국 베스트셀러 포함 134종 실제품, 2종 비교 모달, **NAVER 실시간 화장품 탐색** 추가 |
| **Screen 3** | 제품 상세 및 핵심 성분·AM/PM 루틴 가이드 | `07ac231978c141a9b34b854234cb9953` | 2컬럼 쇼케이스, 제형 스펙, 핵심 성분, AM/PM 루틴 & 시너지 | **5대 축 투명 매칭 근거 & 구매 전 솔직 체크포인트**, **NAVER 8주 검색 트렌드**, **NAVER 블로그 주제별 실사용 후기**, 네이버 쇼핑 최저가·리뷰 연결 |
| **Screen 4** | 마이 파우치 & AM/PM 데일리 루틴 관리 | `67307c24979147149159c0f4a1ce80cc` | 저장한 파우치, 사용감 메모(`0/200`), AM/PM 루틴 체크리스트 | **회원가입/로그인(SHA-256)** 계정별 분리 저장, **Open-Meteo 실시간 서울 날씨 팁**, PAO D-day 수정, 3초 피부 컨디션 로그 & 연속 스트릭 |

---

## 2. 화면 간 실제 서비스 Flow 연결

`Screen 1 (5단계 퍼스널 퀴즈)` → `Screen 2 (맞춤 추천 · 네이버 쇼핑인사이트 트렌드 · 2종 비교 · 네이버 실시간 탐색)` → `Screen 3 (5대 추천 근거 · 네이버 검색 트렌드 · 블로그 실후기 · 성분/루틴)` ↔ `Screen 4 (계정별 마이 파우치 · PAO · 서울 날씨 팁 · AM/PM 루틴 & 일일 로그)`

> **Human Gate 2 검수 결과**: Stitch 링크에서 4개 화면의 Warm Ivory · Rose Gold · Sage Green 톤 일관성, 한국어 가독성, 비의료 안내 배지를 확인한 뒤 전 기능 고도화(PR #1 ~ #4)까지 동일한 디자인 시스템([DESIGN.md](../DESIGN.md))을 유지하며 운영 배포를 완료했습니다.
