# `ai-report-kit` 프로젝트 위키 (`WIKI.md`)

> 최종 업데이트: 2026-12-29  
> 프로젝트 경로: `C:\project\html_format\`  
> 반입 패키지 경로: `C:\project\html_format\ai-report-kit\`

---

## 1. 프로젝트 개요 및 핵심 원칙

`ai-report-kit`은 사외에서 사전 제작·검증한 **100% 오프라인 단일 HTML 템플릿 5종과 재사용 부품 카탈로그**를 사내로 반입하여, 사내 AI 에이전트가 데이터와 수식만 교체해도 일관된 고품질의 보고서·시뮬레이터·발표 자료·3D 쇼케이스·원페이저를 생성하도록 설계된 키트입니다.

1. **100% 오프라인 자체완결:** 외부 CDN, 웹폰트 링크, 외부 이미지 URL, 차트 라이브러리(Chart.js/D3 등), 빌드 도구 의존성 **0건**.
2. **`AI EDITABLE ZONE` 격리 계약:** 사내 AI는 `/* === AI EDITABLE ZONE START === */` ~ `/* === AI EDITABLE ZONE END === */` 내부의 JSON 데이터와 계산 함수만 수정하며, HTML/CSS/렌더러/인쇄 규칙은 건드리지 않습니다.
3. **수치 날조 방지:** 원문에 없는 수치는 추정하지 않고 `[데이터 확인 필요]`로 명시합니다.
4. **Anti-AI-Slop & 디자인 토큰 통일:**
   - 배경: 보고서 `#FFFFFF` / 슬라이드 라이트 `#FAFAFA` / 슬라이드 다크 `#0E1628`
   - 본문: 차콜 `#1F2937` (보조 `#6B7280`, 구분선 `#E5E7EB`)
   - 포인트: 딥 네이비 `#1E3A5F` (다크 모드 `#60A5FA`), 비교 기준 `#CBD5E1`
   - 상태색(최소 사용): 긍정 `#15803D` / 주의 `#B45309` / 이상 `#B91C1C`
   - 타이포그래피: `"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, sans-serif`, 모든 수치 `font-variant-numeric: tabular-nums`
   - 금지 요소: 보라·네온 그라데이션, 과도한 `box-shadow`, 둥근 SaaS 카드 남발, 이모지 아이콘, 대문자 트래킹 아이브로우 라벨

---

## 2. 패키지 디렉터리 구조 (`ai-report-kit/`, 총 23개 파일)

```text
ai-report-kit/
├── 01_report_static.html          # 정적 A4 인쇄·PDF 배포용 보고서 (웜그레이 에디토리얼 톤)
├── 02_report_scenario.html        # What-if 시나리오 워크벤치 (프리셋 3종·차트 5종·오프라인 CSV/JSON 다운로드)
├── 03_slides_deck.html            # 16:9 모던 테크 키노트 덱 (차트 전체 9종·2D 아키텍처·피규어 10종·오프라인 배경 5종 내장)
├── 04_slides_showcase_3d.html     # 다크 갤러리 16:9 360° 3D 쇼케이스 (EUV 포토레지스트 8종·실시간 공정 슬라이더·Dose Trade-off HUD·3D 주석 핀)
├── 05_onepage_exec_brief.html     # 임원 보고용 A4 1장 고정 원페이저 (BLUF·KPI·단일 차트·의사결정표·액션)
├── AI_GUIDE.md                    # 사내 AI용 1페이지 마스터 지침서
├── catalog_preview.html           # 차트 9종 + 2D 아키텍처 + 슬라이드 블록 4종 + Hairline 10종 + 오프라인 배경 5종 프리뷰
├── preflight_check.html           # AI 생성 HTML 산출물 오프라인 6항목 자동 프리플라이트 검수기
├── charts/                        # 순수 인라인 SVG 차트 모듈 (9종)
│   ├── grouped_bar.js
│   ├── dual_line.js
│   ├── bullet_kpi.js
│   ├── stacked_bar.js
│   ├── wafer_bin_map.js           # 반도체 다이 단위 웨이퍼 빈 맵
│   ├── spc_control.js             # FDC/SPC 관리도 (UCL/LCL + OOC)
│   ├── shap_flow.js               # AI 피처 기여도 흐름 (SHAP Sankey)
│   ├── yield_waterfall.js         # 수율·손익 단계별 증감 워터폴 차트
│   └── defect_pareto.js           # 결함 원인 빈도·누적% 파레토 차트
├── diagrams/                      # JSON 선언형 2D 아키텍처 엔진
│   └── arch_2d.js
├── figures/                       # 오프라인 아이소메트릭 Hairline 피규어 10종 모듈
│   └── hairline_pack.js
└── slide_blocks/                  # 16:9 슬라이드 스니펫 (스코프 .sb-* CSS + 글자 수 가이드)
    ├── kpi_3col.html
    ├── as_is_to_be.html
    ├── process_steps.html
    └── table_chart_split.html
```

---

## 3. 템플릿 5종 상세 명세

### 3.1 `01_report_static.html` (정적 A4 보고서)
- **레퍼런스:** 컨설팅 펌 메모(BLUF) + 실무 리서치 노트 균형형
- **구성:** 문서 메타 헤더(문서번호·작성일·작성자), 핵심 요약(BLUF) 박스, 헤어라인 KPI 요약 띠, 본문 섹션 + 다열 데이터 표(열별 좌/우 정렬), 출처·각주
- **문서 밀도 프리셋 (`REPORT_DATA.meta.density`):**
  - `"executive"` (기본): 임원 보고용 여유 리듬 (본문 `15px`, 인쇄 `10.5pt`, 넓은 여백·표 패딩)
  - `"technical"`: 실무 검토용 고밀도 리듬 (본문 `13.5px`, 인쇄 `9.5pt`, 조밀한 여백·표 패딩)
- **표 내부 마이크로 시각화:**
  - 스파크라인: 셀 값 `{ trend: [58, 60, 61, 62.4] }` → `20px` 높이 인라인 SVG 추이선 + 끝점 강조 (유효 숫자 2개 미만 시 `"—"` 폴백)
  - 조건부 히트맵: 셀 값 `{ value: "14.2%", status: "good" | "warn" | "alert" }` → 절제된 글자색 + 연한 배경 음영
- **인쇄 (`@media print`):** `@page { size: A4 portrait; margin: 15mm; }`, BLUF·KPI·표·각주 `break-inside: avoid`, 대제목 `break-after: avoid`

### 3.2 `02_report_scenario.html` (What-if 시나리오 보고서)
- **레퍼런스:** Linear / Stripe Docs 스타일 2단 분석 워크벤치
- **화면 구성:**
  - 좌측 고정 컨트롤 패널: `REPORT_DATA.presets`(보수적/기준값/공격적) 원클릭 프리셋 + `REPORT_DATA.inputs` 기반 슬라이더·양방향 동기화 숫자 입력칸 + `기준값으로 초기화(Reset)` 버튼 + 오프라인 CSV/JSON 결과 다운로드 + `NaN`/범위 이탈 폴백(`"—"`)
  - 우측 메인 캔버스: Baseline vs Scenario KPI 및 `▲`/`▼` 증감 배지 → 인라인 SVG 차트 5종(`grouped-bar`·`dual-line`·`yield-waterfall`·`wafer-bin-map`·`spc-control`) → 세부 비교표
- **상태 표시:** 기준값과 달라지면 상단 `시나리오 조정됨 (What-if)` 배지 활성화 (템플릿 기본 예시는 추상 라벨 `입력값 X~Z`, `결과값 A~C` 사용)
- **인쇄 (`@media print`):** 좌측 컨트롤 패널 숨김 + `1fr` 1단 전환 + 최상단 `적용된 가정값 요약` 박스 자동 출력

### 3.3 `03_slides_deck.html` (16:9 발표용 프레젠테이션 덱)
- **레퍼런스:** Linear / Vercel 스타일 테크 키노트 (고정 3단 프레임: 상단 액션 타이틀 + 본문 슬롯 + 하단 출처·페이지)
- **레이아웃 & JSON 선언형 조립 (`SLIDES_DATA`):**
  - 기본 5종: `title`, `divider`, `keynote-visual`(기본 좌측 피규어 45% · 우측 텍스트 55%, `figurePosition: "right"`로 반전 가능), `comparison`, `summary`
  - 선언형 블록 & 분할: `split`(`splitRatio: "50:50" | "55:45" | "40:60"`), `kpi_3col`, `as_is_to_be`, `process_steps`, `block: "arch_2d"` (전체 차트 **9종** — `grouped_bar`·`dual_line`·`bullet_kpi`·`stacked_bar`·`wafer_bin_map`·`spc_control`·`shap_flow`·`yield_waterfall`·`defect_pareto` — 및 `arch_2d` 인라인 임베딩으로 별도 외부 파일 없이 즉시 마운트)
- **텍스트 ↔ 피규어 / `arch_2d` 양방향 연동:**
  - `bullets` 배열 인덱스(`0, 1, 2, 3`)가 Hairline 피규어 요소 또는 `split` 슬라이드 내 `block: "arch_2d"` 단계별 경로에 자동 매핑 (`focusIndex` 선택적 오버라이드 지원)
  - `reveal: true` + `→` 키 순차 등장, 불릿 호버/클릭, 피규어·`arch_2d` 요소 클릭 모두 양방향 동기화
  - 비활성 피규어 요소는 면의 `fill: var(--hairline-plate)`(불투명 100%)을 유지하고 `stroke`만 연하게 낮춰 Occlusion(차폐) 보존
- **다크 키노트 모드 (`DECK_CONFIG.theme` + `T` 키 토글):**
  - `"light"`(`#FAFAFA`) / `"dark"`(`#0E1628`) 전환 시 `--hairline-plate`, Hairline 선 색상, 내장 SVG 차트 9종·`arch_2d`, 스파크라인·히트맵이 일관 반전
  - `@media print` 시 다크 모드 상태여도 잉크 절약을 위해 라이트 팔레트로 강제 전환 출력
- **표지·간지 오프라인 움직이는 배경 (`DECK_CONFIG.backdrop` / 슬라이드별 `backdrop`, 5종):**
  - `"none"`(기본) | `"circuit-pulse"`(정적 1px SVG 우측 절반 전역 36가닥 평행 PCB 배선 다발 + 60fps Canvas 2D 펄스 7개, 라이트 시안 기반) | `"chip-fanout"`(정적 1px SVG 우측 중앙 실리콘 IC 다이·4면 핀 패드 32개·사방 45°/90° 팬아웃 32가닥 + 60fps Canvas 2D 펄스 8개, 다크 시안 기반) | `"matrix-ripple"`(DPR Canvas 2D 24px `+` 격자 + 우측 중앙 최대 반지름 38% 5겹 동심원 파동 클러스터) | `"dot-scan"`(DPR Canvas 2D 미세 도트 매트릭스 + 횡단 스캔 빔) | `"contour-wave"`(DPR Canvas 2D 저대비 등고선·파형 곡선 흐름)
  - `title`·`divider` 슬라이드에만 적용(본문 슬라이드 자동 무시), 정적 GPU 좌측 스크림(`--backdrop-scrim`)으로 텍스트 보호, 비활성 슬라이드·백그라운드 탭(`document.hidden`) 시 Canvas 루프 자동 일시정지, `T` 키 다크 모드 동기화, `hairline` 피규어 공존 시 불투명도 `0.78` 자동 조정, `@media print` 숨김 및 `prefers-reduced-motion: reduce` 정적 1프레임 폴백 내장
- **발표 편의 & 자동 방어:**
  - 최상단 2px 진행률 바(`transform: scaleX`), `Auto-Compact`(불릿 5개↑ 또는 표 7행↑ 자동 축소)
  - 단축키: `←`/`→`/`Space`(단계·슬라이드), `Shift+→`(단계 무시 다음 슬라이드), `Home`/`End`, `T`(테마), `G`(슬라이드 오버뷰 그리드 토글·클릭 점프), `N`(발표자 노트 오버레이 + 발표 경과 타이머)
  - 인쇄: `@page { size: 16in 9in; margin: 0; }`, `[data-step]` 강제 표시(`opacity: 1 !important`), Hairline 정적 프레임 출력

### 3.4 `04_slides_showcase_3d.html` (다크 갤러리 16:9 3D 쇼케이스)
- **구성:** 100% 오프라인 순수 Vanilla 3D 투영·셰이딩 엔진 기반 EUV 포토레지스트 6종 모델 + 3단계 공정 카드 카메라 연동
- **실시간 인터랙션:** 360° 드래그 회전·줌·분해·선화 토글, 실시간 공정 슬라이더(`Dose` · `Z축 단면 슬라이스` · `PEB 온도` · `모세관 응력`), 3D 회전 추적 핫스팟 핀(`주석(H)` 토글)

### 3.5 `05_onepage_exec_brief.html` (임원 보고용 A4 1장 고정 원페이저)
- **구성:** `BRIEF_DATA = { meta, bluf, kpis, chart: { type: "yield_waterfall"|"grouped_bar"|"wafer_bin_map", ... }, decisionTable, actions, footerNote }`
- **인쇄:** BLUF·핵심 KPI·단일 차트·의사결정표·실행 과제를 A4 1페이지에 고정 압축하여 넘침 없이 단일 장으로 출력

---

## 4. 재사용 부품 카탈로그 요약

### 4.1 오프라인 인라인 SVG 차트 (`charts/*.js`, `window.AIReportCharts.*`)
| 파일 / 함수 (`snake_case` 기본, `camelCase` 별칭 지원) | 용도 | 주요 옵션 (Knobs) |
| --- | --- | --- |
| `charts/grouped_bar.js` (`grouped_bar`) | 항목별 기준 vs 현재 비교 | `unit`, `targetLine`, `highlightIdx`, `showDelta`, `height` |
| `charts/dual_line.js` (`dual_line`) | 기간별 기준선(점선) vs 실적(실선) 추이 | `unit`, `yMin`, `yMax`, `targetLine`, `calloutIdx`, `height` |
| `charts/bullet_kpi.js` (`bullet_kpi`) | 3단계 구간·목표선 대비 KPI 달성도 | `unit`, `higherIsBetter`, `height: "auto"` |
| `charts/stacked_bar.js` (`stacked_bar`) | 100% 구성비 변화 (10% 미만 숫자 숨김) | `orientation` (`horizontal`/`vertical`), `highlightSeriesIdx`, `showPercent` |
| `charts/wafer_bin_map.js` (`wafer_bin_map`) | 반도체 다이 단위 웨이퍼 빈 맵 (212 다이) | `pattern` (`edge-ring`/`scratch`/`cluster`/`center`), `defectSummary` |
| `charts/spc_control.js` (`spc_control`) | FDC/SPC 관리도 (UCL/CL/LCL + OOC 마킹) | `ucl`, `cl`, `lcl`, `unit`, `height` |
| `charts/shap_flow.js` (`shap_flow`) | AI 피처 기여도 흐름 (SHAP Sankey 리본) | `targetLabel`, `targetValue`, `height`, `width` |
| `charts/yield_waterfall.js` (`yield_waterfall`) | 수율·손익 단계별 증감 브리지 (워터폴) | `unit`, `yMin`, `yMax`, `width`, `height` |
| `charts/defect_pareto.js` (`defect_pareto`) | 결함 원인 빈도 막대 + 누적% 파레토 | `unit`, `threshold` (기본 `80`), `sortDescending`, `width`, `height` |
| `diagrams/arch_2d.js` (`AIReportDiagrams.arch_2d`) | JSON 선언형 2D 아키텍처 (단계별 경로 점등) | `groups`, `nodes`, `edges`, `feedback`, `setFocus(stepIdx)` |

### 4.2 16:9 슬라이드 블록 (`slide_blocks/*.html`)
- `kpi_3col.html`: `data-columns="2|3|4"`, `data-tone="positive|negative|neutral"`
- `as_is_to_be.html`: `data-split="50:50|40:60"`, 중앙 `arrowLabel` 슬롯
- `process_steps.html`: `data-steps="3|4|5"`, `.is-active` 단계 강조
- `table_chart_split.html`: `data-split="50:50|55:45"`, `data-density="normal|compact"`, `#sb-chart-slot`

### 4.3 Hairline 아이소메트릭 피규어 10종 (`figures/hairline_pack.js` · `03_slides_deck.html` 내장)
- `hub`: 중앙 코어 + 외곽 노드 4개 (인덱스 `0~3` 외곽 노드 매핑)
- `exploded`: 4계층 분리 스택 + 도트 코드 (인덱스 `0~3` 계층 매핑)
- `pipeline`: 바닥 가이드 레일(활성 구간 강조) + 4단계 게이트/필터 플레이트 (인덱스 `0~3` 게이트 매핑)
- `loop`: 중심 코어 + 시계 방향 4개 순환 피드백 구간·궤도 (인덱스 `0~3` 구간 매핑)
- `matrix`: 직교 점선 축 위 2×2 전략 매트릭스 사분면 타일 (인덱스 `0~3` 4사분면 매핑)
- `funnel`: 상단(넓음)→하단(좁음) 4단 계단식 축소 전환 깔때기 (인덱스 `0~3` 단계 매핑)
- `bridge`: 좌(As-Is)→우(To-Be) 연결 계단식 전환 교각 + 진행 레일 (인덱스 `0~3` 구간 매핑)
- `tree`: 후방 루트 프리즘 → 바닥 분기선 → 전방 3개 하위 노드 확산 (인덱스 `0` 루트, `1~3` 하위 분기)
- `vault`: 3중 계단식 보안 방벽 + 후방 보호 코어 (인덱스 `0~2` 방벽, `3` 코어)
- `scale`: 중앙 피벗 위 균형 빔 + 좌/우 트레이 기울기 반응 (인덱스 `0` 좌, `1` 피벗, `2` 우, `3` 균형)

### 4.4 오프라인 프리플라이트 검수기 (`preflight_check.html`)
- 사내 AI가 생성한 단일 HTML 산출물(`01`, `02`, `03` 기반)을 브라우저에 드래그·드롭하여 100% 오프라인으로 6개 핵심 품질 항목(격리 구역 무결성, 외부 네트워크 URL 0건, JS 구문/스키마, 금지 스타일·이모지, 분량·넘침 위험 등)을 자동 판정(`PASS`/`WARN`/`FAIL`)하는 단일 파일 검수 도구입니다.

---

## 5. 품질 검증 이력

| 검증 항목 | 결과 |
| --- | --- |
| 오프라인 무의존성 검사 (`ai-report-kit/` 13개 파일) | 외부 네트워크 URL **0건** |
| Hallmark `sloplint` 정적 감사 (`01`, `02`, `03`, `catalog_preview`) | 전 파일 **`0 FAIL`, `0 WARN`** (`03_slides_deck.html`은 `0 REFLEX` 완전 무결) |
| 모의 사내 AI 테스트 (3종 템플릿 각 1회) | `AI EDITABLE ZONE` 외부 수정 **0바이트**, `[데이터 확인 필요]` 및 PDF 정상 출력 |
| A4 / 16:9 PDF & 다크 모드 강제 라이트 인쇄 검증 | 헤드리스 Chrome 육안 검수 완료 |

---

## 6. 주요 변경 이력 (Changelog)

- **2026-12-26:** Phase 1~3 핵심 템플릿 3종(`01`, `02`, `03`) 구축 및 A4/16:9 인쇄 검증 완료
- **2026-12-27 (오후):** 재사용 부품 카탈로그(`charts/` 4종, `slide_blocks/` 4종, `catalog_preview.html`) 구축 및 `03_slides_deck.html` JSON `split`·`reveal`·`Auto-Compact`·발표자 노트·진행률 바 업그레이드, `AI_GUIDE.md` 작성 및 3종 모의 AI 테스트 완료
- **2026-12-27 (저녁):** `03_slides_deck.html` 좌측 피규어 기본 배치, 텍스트↔피규어 양방향 연동, `pipeline`·`loop` Hairline 도형 2종 추가 및 `pipeline` 불투명 Occlusion·활성 구간 레일 수정
- **2026-12-27 (야간):** `01`·`03` 표 내부 스파크라인·조건부 히트맵 추가, `03` 다크 키노트 모드(`T` 키 토글 + 인쇄 시 라이트 강제) 및 `01` 문서 밀도 프리셋(`executive`/`technical`) 구현 완료
- **2026-12-27 (확장):** Hairline 피규어 6종(`matrix`, `funnel`, `bridge`, `tree`, `vault`, `scale`) 추가 및 `figures/hairline_pack.js` 모듈화(총 10종), `03_slides_deck.html` 인라인 동기화, `catalog_preview.html` 단일 소스 연동 및 `AI_GUIDE.md` 문맥→피규어 라우터표 반영 완료
- **2026-12-27 (Unslop 마감 & 도메인 확장):** 4개 독립 에이전트 병렬 실행으로 전 포맷 AI 티 제거(`01` 웜그레이 종이 톤·상단 컬러 바/KPI 칩 제거·BLUF 대시 리듬, `02` 둥근 카드 제거→풀-블리드 워크벤치, `03` 설명 어투 카피 제거·무테 인쇄·대시 불릿) 및 반도체/AI 도메인 비주얼 4종(`wafer_bin_map`, `spc_control`, `shap_flow`, `diagrams/arch_2d`) 통합 완료 (총 18개 파일)
- **2026-12-27 (표지·간지 오프라인 배경 추가):** `03_slides_deck.html` 및 `catalog_preview.html`에 표지(`title`)·간지(`divider`) 전용 오프라인 움직이는 배경 3종(`circuit-pulse`·`chip-fanout`·`matrix-ripple`) 추가 및 다크 모드(`T` 키) 동기화·인쇄 숨김·`prefers-reduced-motion` 대응 완료
- **2026-12-28 (60fps 펄스 엔진 전환 & 최종 `/unslop` 마감):** CSS `stroke-dashoffset` + `mask-image` CPU 리페인트 버벅거림을 정적 1px SVG + 60fps Canvas 2D 펄스 레이어 + 정적 GPU 좌측 스크림(`--backdrop-scrim`) 3계층으로 교체하고, 1·2페이지 배선(`circuit-pulse` 36가닥 · `chip-fanout` 32핀 32가닥) 전역 확장, `/unslop` 타이포(`font-weight: 600` · `--font-mono` 인덱스 · 짧은 부제목 마침표 제거) 마감 및 `AI_GUIDE.md`·`WIKI.md` 최종 동기화 완료
- **2026-12-29 (Wave-1 업그레이드 — 총 21개 파일):** `03_slides_deck.html`에 반도체/AI 비주얼 4종(`wafer_bin_map`, `spc_control`, `shap_flow`, `block: "arch_2d"`) 인라인 임베딩·`split` 슬라이드 `bullets ↔ arch_2d` 자동 양방향 연동·`G`키 슬라이드 오버뷰 그리드·`N`키 발표자 노트 경과 타이머 추가, 신규 차트 2종(`charts/yield_waterfall.js`, `charts/defect_pareto.js`) 및 오프라인 6항목 자동 검수기(`preflight_check.html`) 추가 완료
- **2026-12-29 (EUV 포토레지스트 3D 갤러리 쇼케이스 — 총 22개 파일):** 다크 갤러리 16:9 360° 인터랙티브 3D 쇼케이스 템플릿 `04_slides_showcase_3d.html` 신규 구축 (100% 오프라인 순수 Vanilla 3D 투영·셰이딩 엔진, `코팅→노광·현상 메커니즘` · `일반 CAR vs PAG-Bound 비교` · `PAG-Bound Polymer` · `MOR Sn-Oxo 나노클러스터` · `초미세 Fin 패턴 붕괴` · `EUV RLS 3D 스펙 공간` 6종, 드래그 회전·줌·분해·선화·3단계 공정 카드 카메라 연동)
- **2026-12-29 (Wave-2 최종 확장 — 총 23개 파일):** 임원 보고용 A4 1장 고정 원페이저 `05_onepage_exec_brief.html` 신규 추가, `02_report_scenario.html` 프리셋 3종(`보수적`/`기준값`/`공격적`)·오프라인 CSV/JSON 다운로드·차트 5종(`yield-waterfall`·`wafer-bin-map`·`spc-control` 추가) 확장, `03_slides_deck.html` 전체 차트 9종 인라인 내장 및 오프라인 배경 2종(`dot-scan`·`contour-wave`, 총 5종, `catalog_preview.html` 동기화) 추가, `04_slides_showcase_3d.html` 실시간 공정 슬라이더 4종(`Dose`·`Z축 단면 슬라이스`·`PEB 온도`·`모세관 응력`) 및 3D 추적 핫스팟 핀(`주석(H)`) 추가 완료
