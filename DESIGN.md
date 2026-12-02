# GlowLens Design System (`DESIGN.md`)

> **Brand Tone**: Warm Minimalist Editorial Clean Beauty — 차분하고 신뢰감 있는 아이보리 캔버스 위에 세련된 로즈골드 포인트와 보태니컬 세이지그린을 조화시킨 비의료 뷰티 큐레이션 디자인 시스템

---

## 1. Color Palette

### Core Brand & Surfaces
| Role | Token | Hex | Usage |
|---|---|---|---|
| **Background (Ivory)** | `--bg-canvas` | `#FAF7F2` | 기본 페이지 배경 (따뜻한 아이보리) |
| **Surface (Card)** | `--bg-card` | `#FFFFFF` | 제품 카드, 모달, 퀴즈 패널 |
| **Surface Muted (Sand)** | `--bg-muted` | `#F3ECE2` | 보조 섹션, 비선택 칩, 입력창 배경 |
| **Primary (Rose Gold)** | `--color-primary` | `#C68B77` | 핵심 CTA 버튼, 선택된 퀴즈 옵션, 강조 포인트 |
| **Primary Hover** | `--color-primary-hover` | `#B07460` | 버튼 Hover/Active 상태 |
| **Primary Soft (Blush)** | `--color-primary-soft` | `#F5E8E2` | 활성 탭 배경, 추천 이유 태그, 하이라이트 배지 |
| **Secondary (Sage Green)** | `--color-secondary` | `#7D9B84` | 매칭률(%) 배지, 비건/진정 성분 칩, 루틴 체크 완료 |
| **Secondary Soft** | `--color-secondary-soft` | `#EDF3EE` | 성분 하이라이트 칩, 비의료 안심 배지 배경 |
| **Secondary Deep** | `--color-secondary-deep` | `#4A6551` | 세이지 소프트 배경 위 텍스트 |

### Neutrals & Semantic
| Role | Token | Hex | Usage |
|---|---|---|---|
| **Text Primary** | `--text-primary` | `#2C2623` | 제목, 핵심 본문 (따뜻한 에스프레소 차콜) |
| **Text Secondary** | `--text-secondary` | `#6B6059` | 부제목, 제품 설명, 보조 정보 |
| **Text Muted** | `--text-muted` | `#9A8F87` | 캡션, 플레이스홀더, 면책 문구 |
| **Border / Hairline** | `--border-subtle` | `#E8DFD5` | 카드 외곽선, 구분선 |
| **Error / Validation** | `--color-error` | `#C75D5D` | 입력값 검증 오류 (빈 값, 글자수 초과 등) |

---

## 2. Typography

- **Display / Brand Wordmark**: `Playfair Display`, `Noto Sans KR`, serif (우아한 뷰티 에디토리얼 무드)
- **Body / UI / Labels**: `Plus Jakarta Sans`, `Pretendard`, `Noto Sans KR`, sans-serif (모바일·데스크톱 가독성 최우선)

| Scale | Size / Line-Height | Weight | Usage |
|---|---|---|---|
| `display-lg` | `32px / 40px` | `600` | 랜딩 히어로 타이틀, 브랜드 로고 |
| `headline-md` | `22px / 30px` | `600` | 화면 타이틀, 섹션 헤딩 |
| `title-md` | `16px / 24px` | `600` | 제품명, 카드 타이틀, 모달 헤더 |
| `body-md` | `14px / 22px` | `400` | 제품 설명, 루틴 가이드 본문 |
| `label-sm` | `12px / 16px` | `600` | 매칭률 배지, 성분 칩, 필터 태그 |
| `caption-xs` | `11px / 16px` | `400` | 비의료 큐레이션 안내 문구, 메타 정보 |

---

## 3. Shape, Spacing & Elevation

- **Corner Radius (`ROUND_TWELVE` 기반)**:
  - 버튼·입력창: `12px` (`rounded-xl`)
  - 제품 카드·모달: `18px`–`20px` (`rounded-2xl`)
  - 성분 태그·필터 칩·매칭률 배지: `9999px` (`rounded-full`)
- **Spacing Scale**: `4px` 그리드 기반 (`8px`, `12px`, `16px`, `20px`, `24px`, `32px`)
- **Elevation**: 과한 그림자 대신 `1px solid #E8DFD5` 헤어라인 보더 + 은은한 웜 섀도우(`0 8px 24px rgba(44, 38, 35, 0.05)`)

---

## 4. Core Component Rules

1. **Non-Medical Disclaimer Banner (필수 공통 요소)**
   - 아이보리/세이지 소프트 톤의 얇은 안내 바 (`#EDF3EE` 배경, `#4A6551` 텍스트)
   - 문구: *"본 추천은 피부 취향·제형·예산 기반 뷰티 큐레이션이며 의학적 진단이 아닙니다."*
2. **Beauty Quiz Option Cards**
   - 기본: `#FFFFFF` 배경 + `#E8DFD5` 1px 보더
   - 선택됨: `#F5E8E2` 배경 + `#C68B77` 1.5px 보더 + 우측 상단 로즈골드 체크 아이콘
3. **Product Curation Card**
   - 상단: 제품 카테고리 배지 + 세이지그린 매칭도 배지(`96% 매칭`) + 하트(파우치 저장) 버튼 (`right-14` 여백 확보로 좁은 화면 겹침 방지)
   - 중단: 브랜드명, 제품명(`line-clamp-2`), 가격대, 색조 퍼스널컬러 스워치 필, 핵심 추천 이유 태그
   - 하단: `비교 담기` 토글(2종 스펙 비교 모달 `CompareModal`) + `상세 · 리뷰 보기` 버튼
4. **Live Editorial Data Cards (NAVER API HUB & Weather)**
   - 추천 결과 상단 `NaverBeautyTrendCard`: 세이지/로즈골드 미니 막대 스파크라인으로 8주 뷰티 쇼핑 추이 표시
   - 제품 상세 `NaverProductTrendCard` & `NaverBlogReviewsCard`: 8주 검색 관심도 차트(모바일 가로 안전 스크롤) + 주제별 실제 블로그 후기 카드
   - 마이 파우치 `LiveWeatherBanner`: Open-Meteo 서울 실시간 기온·습도 배너
5. **Navigation & Auth (Responsive Web — 360px ~ 1440px+)**
   - 상단 헤더: `GlowLens` 세리프 워드마크 + 3개 핵심 탭(`큐레이션 퀴즈`, `추천 결과`, `마이 파우치` + 파우치 배지) + 회원 인증 버튼(`로그인`/`회원가입` 또는 `닉네임님`/`로그아웃`, `AuthModal`)
   - 768px 미만 모바일·분할 창에서는 탭 겹침 방지를 위해 전용 2단 필(Pill) 네비게이션으로 자동 전환, 전 영역 `word-break: keep-all` 및 `overflow-x-hidden` 적용
6. **Input & Validation UI (My Pouch Memo & Auth)**
   - 글자수 실시간 카운터(`0 / 200`), 빈 값·유효성 오류 시 `#C75D5D` 인라인 안내, HTML 특수문자 이스케이프 기반 안전한 텍스트 렌더링
