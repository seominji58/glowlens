# GlowLens 아키텍처 및 Multi-Agent 파이프라인 (`Architecture_Diagram`)

GlowLens는 **Stitch MCP(설계) → Antigravity Multi-Agent(병렬 구현·QA) → GitHub MCP & Actions(형상관리·자동검증) → Vercel Preview & Production(검수·운영배포)**의 end-to-end 파이프라인으로 개발됩니다.

---

## 1. 전체 시스템 & 파이프라인 흐름도

```mermaid
flowchart TD
    Human["Human Developer (서민지)<br/>요구사항 정의 · 최종 승인"]

    subgraph Stage12["Stage 01-02 · 기획 및 UI 프로토타입"]
        Brief["README.md & Agent_Plan.md<br/>(비의료 뷰티 큐레이션 정의)"]
        StitchMCP["Stitch MCP<br/>4개 화면 생성 & 디자인 시스템"]
        DesignMD["DESIGN.md<br/>컬러 · 타이포 · 컴포넌트 규칙"]
    end

    subgraph Stage34["Stage 03-04 · Antigravity Multi-Agent 병렬 구현"]
        Contract["Contract 확정<br/>src/types/curation.ts"]
        UIAgent["Agent 1: UI / Design Agent<br/>src/components/** · src/pages/**"]
        LogicAgent["Agent 2: Curation Logic Agent<br/>src/data/** · src/lib/** · src/hooks/**"]
    end

    subgraph Stage5["Stage 05 · 독립 QA 검증"]
        QAAgent["Agent 3: QA & Review Agent<br/>로컬 Build · Lint · 시나리오 · XSS 검증"]
    end

    subgraph Stage612["Stage 06-12 · GitHub CI/CD & Vercel 배포"]
        GitHubMCP["GitHub MCP (최소 권한)<br/>feat/* 브랜치 Push & PR 생성"]
        Actions["GitHub Actions CI<br/>npm ci · lint · tsc · build"]
        Preview["Vercel Preview URL<br/>PR 전용 격리 검토 환경"]
        HumanGate{"Human Review & Approval<br/>PR Diff + Preview 실사용 검수"}
        MainMerge["main Branch Merge"]
        Prod["Vercel Production URL<br/>최종 라이브 서비스"]
    end

    Human --> Brief --> StitchMCP --> DesignMD
    DesignMD --> Contract
    Contract --> UIAgent
    Contract --> LogicAgent
    UIAgent --> QAAgent
    LogicAgent --> QAAgent
    QAAgent --> GitHubMCP
    GitHubMCP --> Actions
    GitHubMCP --> Preview
    Actions --> HumanGate
    Preview --> HumanGate
    HumanGate -- "수정 필요 (같은 브랜치 재Push)" --> UIAgent
    HumanGate -- "승인 (Human Merge)" --> MainMerge --> Prod
```

---

## 2. 애플리케이션 내부 데이터 흐름 (Client-Side)

```mermaid
flowchart LR
    Quiz["4단계 뷰티 퀴즈 입력<br/>피부타입 · 고민 · 제형 · 예산"]
    Engine["Curation Engine<br/>src/lib/curation.ts<br/>가중치 매칭 스코어링 & 필터"]
    MockDB["Mock Product Dataset<br/>src/data/products.ts<br/>화장품 · 성분 · 루틴 정보"]
    Result["맞춤 큐레이션 결과 & 상세<br/>추천 점수(%) · 이유 태그 · AM/PM 가이드"]
    Sanitize["Input Validator & XSS Guard<br/>src/lib/sanitize.ts<br/>빈값 · 200자 제한 · HTML 이스케이프"]
    Pouch["My Pouch & Routine<br/>localStorage 영속 저장"]

    Quiz --> Engine
    MockDB --> Engine
    Engine --> Result
    Result --> Pouch
    Sanitize --> Pouch
```

---

## 3. 단계별 산출물 및 검증 포인트

| 단계 | 도구 / 주체 | 핵심 산출물 | 검증 기준 |
|---|---|---|---|
| **기획·설계** | Antigravity + Stitch MCP | `README.md`, `Agent_Plan.md`, Stitch 4화면, `DESIGN.md` | 비의료 범위 명확성, 3개 이상 화면 일관성 |
| **병렬 구현** | UI Agent + Logic Agent | `src/**` (디렉터리 분리 구현) | 타입 계약 준수, 충돌 없음 |
| **로컬 QA** | QA Agent | `docs/QA_Report.md` | `npm run build` 통과, XSS 방어 확인 |
| **CI & Preview** | GitHub Actions + Vercel | PR URL, Actions 초록 체크, Preview URL | 자동 빌드 통과, 운영 환경과 격리된 Preview 확인 |
| **최종 배포** | Human Approval | `main` Merge, Production URL | 라이브 데모 시나리오 정상 동작 |
