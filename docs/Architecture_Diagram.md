# GlowLens 시스템 아키텍처 및 Multi-Agent 파이프라인 (`Architecture_Diagram`)

GlowLens는 **Stitch MCP(디자인 설계) → Antigravity 3-Agent(병렬 구현·독립 QA) → GitHub Branch/PR & Actions CI(자동 검증) → Vercel Serverless & Production(운영 배포)** 파이프라인으로 구축되었으며, 현재 `https://glowlens-phi.vercel.app`에서 **실제 NAVER API HUB 4종과 Open-Meteo 실시간 API**를 연동해 운영 중입니다.

---

## 1. End-to-End Multi-Agent 개발 · CI/CD · 운영 배포 파이프라인

```mermaid
flowchart TD
    Human["Human Developer (서민지) - 요구사항 정의 · PR Diff 검토 · 최종 Merge 승인"]

    subgraph Stage12["Stage 01-02 · 기획 및 Stitch UI 설계"]
        Brief["README.md & docs/Agent_Plan.md (비의료 큐레이션 범위 확정)"]
        StitchMCP["Stitch MCP (Project 1566039322472549941 · 4개 화면 생성)"]
        DesignMD["DESIGN.md (Ivory #FAF7F2 · Rose Gold #C68B77 · Sage #7D9B84)"]
    end

    subgraph Stage34["Stage 03-04 · Antigravity Multi-Agent 병렬 구현"]
        Contract["Contract-First 스키마 확정 (src/types/curation.ts)"]
        UIAgent["Agent 1: UI / Design Agent (src/components/** · src/pages/** · src/index.css)"]
        LogicAgent["Agent 2: Curation Logic & API Agent (src/data/** · src/lib/** · src/hooks/** · api/**)"]
    end

    subgraph Stage5["Stage 05 · 독립 QA & 보안 감사"]
        QAAgent["Agent 3: QA & DevOps Review Agent (lint · tsc · build · XSS · 키 유출 0건 · Live API 검증)"]
    end

    subgraph Stage612["Stage 06-12 · GitHub CI/CD & Vercel 운영 배포"]
        GitHubBranch["Feature Branch Push & PR #1-#4 (main 직접 Push 금지)"]
        Actions["GitHub Actions CI (npm ci · eslint · tsc --noEmit · vite build)"]
        Preview["Vercel Preview URL (PR별 격리 검수 환경)"]
        HumanGate{"Human Review & Approval (PR Diff + 실화면 검수)"}
        MainMerge["main Branch Merge (Human Only)"]
        Prod["Vercel Production Live (https://glowlens-phi.vercel.app)"]
    end

    Human --> Brief --> StitchMCP --> DesignMD
    DesignMD --> Contract
    Contract --> UIAgent
    Contract --> LogicAgent
    UIAgent --> QAAgent
    LogicAgent --> QAAgent
    QAAgent --> GitHubBranch
    GitHubBranch --> Actions
    GitHubBranch --> Preview
    Actions --> HumanGate
    Preview --> HumanGate
    HumanGate -- "피드백 반영 (브랜치 재Push)" --> UIAgent
    HumanGate -- "최종 승인 (Human Merge)" --> MainMerge --> Prod
```

---

## 2. 실제 배포된 런타임 데이터 & API 프록시 아키텍처 (Production Runtime)

브라우저 클라이언트는 API 키를 일절 보유하지 않으며, Vercel Serverless Function(`/api/naver-insight`)이 암호화된 서버 환경변수(`NCP_API_KEY_ID`, `NCP_API_KEY`)로만 `NAVER API HUB`를 호출합니다.

```mermaid
flowchart LR
    subgraph Client["Browser Client (React 18 + TypeScript + Tailwind CSS)"]
        Quiz["5단계 뷰티 퀴즈 (피부타입 · 고민 · 제형 · 퍼스널컬러 · 예산)"]
        Catalog["실제품 카탈로그 134종 (naverKbeautyCatalog 24 + sephoraCatalog 110)"]
        Engine["Curation Engine (src/lib/curation.ts · 5대 축 투명 매칭 & 체크포인트)"]
        Pages["ResultsPage · DetailPage · CompareModal · PouchPage"]
        Auth["Member Auth (src/hooks/useAuth.ts · SHA-256 해시)"]
        Sanitize["XSS Guard (src/lib/sanitize.ts · 빈값/200자/이스케이프)"]
        Store["계정별 localStorage (파우치 PAO · AM/PM 루틴 · 피부 로그)"]
    end

    subgraph Serverless["Vercel Serverless Proxy (api/naver-insight.js)"]
        Proxy["/api/naver-insight (NCP_API_KEY_ID & NCP_API_KEY 서버 전용 주입)"]
    end

    subgraph ExternalAPIs["Live External APIs"]
        NaverShop["NAVER API HUB: 쇼핑인사이트 (mode=categories)"]
        NaverTrend["NAVER API HUB: 검색어트렌드 (mode=product)"]
        NaverBlog["NAVER API HUB: 블로그 검색 (mode=reviews)"]
        NaverImg["NAVER API HUB: 이미지 검색 (mode=discover)"]
        Weather["Open-Meteo API (서울 실시간 기온·습도)"]
    end

    Quiz --> Engine
    Catalog --> Engine
    Engine --> Pages
    Auth --> Store
    Sanitize --> Store
    Pages <--> Store
    Pages --> Proxy
    Proxy --> NaverShop
    Proxy --> NaverTrend
    Proxy --> NaverBlog
    Proxy --> NaverImg
    Pages --> Weather
```

---

## 3. 단계별 산출물 및 실제 검증 완료 현황

| 단계 | 도구 / 주체 | 핵심 산출물 | 실제 검증 결과 |
|---|---|---|---|
| **기획 · 설계** | Antigravity + Stitch MCP | `README.md`, `docs/Agent_Plan.md`, Stitch 4화면, `DESIGN.md` | 비의료 범위 준수, 4개 화면 디자인 토큰 일관성 확보 |
| **병렬 구현** | UI Agent + Logic/API Agent | `src/**`, `api/naver-insight.js`, `vite.config.ts` | Contract-First로 충돌 0건, 134종 실제품 + 4종 네이버 API 연동 |
| **보안 · QA** | QA Agent | `docs/QA_Report.md`, `.env.example`, `src/lib/sanitize.ts` | `eslint`·`tsc`·`build` 통과, XSS 방어, API 키 노출 0건 |
| **CI & PR** | GitHub Actions + Human | `.github/workflows/ci.yml`, PR #1 ~ #4 Merged | PR별 CI 자동 통과 및 Vercel Preview 검수 후 Human Merge |
| **운영 배포** | Vercel Production | https://glowlens-phi.vercel.app | 프로덕션 `/api/naver-insight` 전 모드 200 OK 실동작 확인 |
