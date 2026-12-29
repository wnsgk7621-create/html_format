# `ai-report-kit` 사내 AI 작성 지침서 (`AI_GUIDE.md`)

> **핵심 원칙:** 이 패키지의 HTML·CSS·렌더링 엔진·인쇄 규칙은 사전 검증되어 있습니다. 사내 AI는 **오직 `/* === AI EDITABLE ZONE START === */` ~ `/* === AI EDITABLE ZONE END === */` 내부의 데이터와 계산 함수만 교체**합니다.

---

## 1. 포맷 선택 라우터 (무엇을 쓸 것인가)

| 사용자 요청 유형 | 선택 파일 | 핵심 용도 |
| --- | --- | --- |
| 임원 보고서, 검토 메모, A4 PDF 배포 | `01_report_static.html` | BLUF 핵심 요약 + KPI + 본문·표 정적 A4 보고서 |
| 민감도 분석, 가정 변수 조정 시뮬레이터 | `02_report_scenario.html` | 좌측 슬라이더 조정 → 우측 KPI·SVG 차트·비교표 실시간 갱신 |
| 회의·경영진 보고용 16:9 발표 자료 | `03_slides_deck.html` | 16:9 키노트 + JSON `split` 조립 + `reveal` 단계 등장 + 가로 PDF |
| 소재·아키텍처 3D 인터랙티브 쇼케이스 | `04_slides_showcase_3d.html` | 다크 갤러리 16:9 + 360° 드래그·줌 3D 모델 6종(EUV 포토레지스트) + 실시간 공정 슬라이더·3D 주석 핀 |
| 임원 보고용 A4 1장 고정 원페이저 | `05_onepage_exec_brief.html` | BLUF + 핵심 KPI + 단일 차트 + 의사결정표 + 실행 과제를 A4 1페이지에 고정 압축 |

---

## 2. 절대 준수 및 금지 규칙

1. **격리 구역 외 수정 금지:** `<style>`, HTML 마크업, 하단 렌더러, `HairlineMini`, `AIReportCharts`, `@media print` 코드는 단 한 줄도 수정하지 않는다.
2. **수치 날조 금지 (No Hallucination):** 원문 데이터에 없는 수치·날짜·비율은 절대 추정하거나 지어내지 않고 **`[데이터 확인 필요]`**로 명시한다.
3. **100% 오프라인 유지:** 외부 CDN, 웹폰트 링크, 외부 이미지 URL(`http://`, `https://`) 삽입을 전면 금지한다.
4. **금지 표현 및 스타일:** 이모지 아이콘, 느낌표 남발, 과장 수식어(혁신적·완벽한 등), 스키마 키 이름 변경 금지.
5. **분량 권장 기준 (16:9 넘침 방어):** 액션 타이틀 1줄 35자 이내, 불릿 3~4개(각 2줄 이내), 표 6행 이내 권장. 불릿 5개 이상 또는 표 7행 이상 입력 시 `Auto-Compact`가 자동 적용된다.

---

## 3. 템플릿별 `AI EDITABLE ZONE` 스키마 요약

- **`01_report_static.html`:** `REPORT_DATA = { meta: { title, subtitle, date, author, docId, density: "executive"|"technical" }, executiveSummary: [...], kpis: [{ label, value, delta, tone: "positive"|"negative"|"neutral" }], sections: [{ heading, paragraphs, table?: { headers, align, rows } }], footnotes: [...] }`
  - **표 마이크로 시각화 (`01`, `03` 공통):** 일반 문자열 외에 `{ trend: [92, 94, 91, 96] }`(인라인 SVG 스파크라인, 2개 미만 시 `"—"`) 및 `{ value: "88.2%", status: "good"|"warn"|"alert" }`(조건부 히트맵 음영) 지원
- **`02_report_scenario.html`:** `REPORT_DATA = { meta, chartType: "grouped-bar"|"dual-line"|"yield-waterfall"|"wafer-bin-map"|"spc-control", presets?: [{ label, values }], inputs: [{ id, label, min, max, step, default, unit }], baseline: { kpis, series } }` + `function recalculate(inputs)` (동일 구조 `{ kpis, series, rows }` 반환, 0 나눗셈·`NaN` 방어 필수). 프리셋 버튼(`보수적`·`기준값`·`공격적`) 원클릭 전환 및 오프라인 CSV/JSON 결과 다운로드 지원.
- **`03_slides_deck.html`:** `DECK_CONFIG = { theme: "light"|"dark", backdrop?: "none"|"circuit-pulse"|"chip-fanout"|"matrix-ripple"|"dot-scan"|"contour-wave" }` (`T` 키로 발표 중 토글, 인쇄 시 라이트 모드 강제 출력) + `SLIDES_DATA = [ ... ]`
  - 기본 5종 `type`: `"title"` | `"divider"` | `"keynote-visual"` | `"comparison"` | `"summary"`
  - 조립형 `type`: `"split"` (좌·우 2단 슬롯 조합) | `"kpi_3col"` | `"as_is_to_be"` | `"process_steps"`
  - 내장 차트·비주얼: **전체 차트 9종**(`grouped_bar`·`dual_line`·`bullet_kpi`·`stacked_bar`·`wafer_bin_map`·`spc_control`·`shap_flow`·`yield_waterfall`·`defect_pareto`) 및 `block: "arch_2d"`가 `03_slides_deck.html`에 인라인 내장되어 별도 스크립트 없이 즉시 사용 가능
  - 공통 옵션 및 발표 도구: `reveal: true` (항목 순차 등장, 인쇄 시 자동 전체 표시), `notes: "발표자 메모"` (`N`키 토글, 경과 타이머 내장), `G`키 슬라이드 오버뷰 그리드(전체 슬라이드 썸네일 점프), `figure: "hub" | "exploded" | "pipeline" | "loop" | "matrix" | "funnel" | "bridge" | "tree" | "vault" | "scale" | null`
  - **텍스트-비주얼 자동 양방향 연동:** `keynote-visual`(기본 좌측 피규어 45% · 우측 텍스트 55%, `figurePosition: "right"`로 반전 가능), `split`(`figure`+`bullets` 조합), 그리고 `split`(`bullets`+`block: "arch_2d"` 조합)에서 `bullets` 인덱스(`0, 1, 2, 3`)가 피규어 요소 또는 `arch_2d` 단계별 경로에 자동 매핑됩니다(선택적으로 `focusIndex` 지정 가능).
- **`04_slides_showcase_3d.html`:** 다크 갤러리 16:9 3D 쇼케이스 (EUV 포토레지스트 6종 모델). 실시간 공정 슬라이더(`Dose` · `Z축 단면 슬라이스` · `PEB 온도` · `모세관 응력`)로 3D 형상·상태를 즉시 조작하며, `주석(H)` 토글로 모델 회전을 추적하는 3D 핫스팟 핀(콜아웃)을 표시/숨김.
- **`05_onepage_exec_brief.html`:** `BRIEF_DATA = { meta, bluf, kpis, chart: { type: "yield_waterfall"|"grouped_bar"|"wafer_bin_map", ... }, decisionTable, actions, footerNote }` (임원 보고용 A4 1장 고정 원페이저, 인쇄 시 1페이지 엄격 맞춤)

### 표지·간지 움직이는 배경 (`backdrop`)
- **스키마:** `DECK_CONFIG.backdrop` (덱 전역) 또는 개별 슬라이드 `backdrop`: `"none" | "circuit-pulse" | "chip-fanout" | "matrix-ripple" | "dot-scan" | "contour-wave"` (기본값 `"none"`)
- **허용 슬라이드 타입:** `type: "title"` 및 `type: "divider"` 전용 (본문 가독성 보호를 위해 콘텐츠 슬라이드에서는 자동 무시됨)
- **`circuit-pulse`:** 정적 1px SVG(우측 절반 전역 36가닥 평행 PCB 배선 다발 + 오픈 중앙 여백) + 60fps Canvas 2D 펄스 7개 (라이트 시안 기반)
- **`chip-fanout`:** 정적 1px SVG(우측 중앙 실리콘 IC 다이 + 4면 핀 패드 32개 + 사방 45°/90° 팬아웃 32가닥) + 60fps Canvas 2D 펄스 8개 (다크 시안 기반)
- **`matrix-ripple`:** DPR 대응 Canvas 2D 기반 24px `+` 격자와 우측 중앙 최대 반지름 38% 5겹 동심원 파동 클러스터
- **`dot-scan`:** DPR 대응 Canvas 2D 기반 미세 도트 매트릭스 위로 부드러운 스캔 빔이 횡단하며 노드 휘도를 변조하는 웨이퍼/계측 스캔 배경
- **`contour-wave`:** DPR 대응 Canvas 2D 기반 저대비 등고선·파형 곡선이 완만하게 호흡하듯 흐르는 지형·공정 맵 배경
- **내장 안전장치:** 정적 GPU 좌측 스크림(`--backdrop-scrim`)으로 텍스트 영역 가독성 보호 · 비활성 슬라이드/백그라운드 탭(`document.hidden`) 시 Canvas 루프 자동 일시정지 · `T` 키 다크 모드 전환 시 SVG/Canvas 색상 실시간 동기화 · `hairline` 피규어 공존 시 불투명도 `0.78` 자동 조정 · `@media print` 시 숨김 · `prefers-reduced-motion: reduce` 환경에서 정적 1프레임 렌더링

---

## 4. 재사용 부품 카탈로그 (`charts/` 9종 · `diagrams/` 1종 · `figures/` 10종 · `slide_blocks/` 4종)

### A. 인라인 SVG 차트 (`charts/*.js`, 전체 9종 `03_slides_deck.html` 인라인 내장)
시그니처: `window.AIReportCharts.<chartType>(el, data, options)` (JSON `split`에서는 `chartType`만 지정)

| `chartType` | 용도 | `data` 구조 | 주요 `options` (Knobs) |
| --- | --- | --- | --- |
| `grouped_bar` | 항목별 기준 vs 현재 비교 | `[{ label, baseline, current }]` | `unit`, `targetLine`, `highlightIdx`, `showDelta`, `height` |
| `dual_line` | 기간별 기준선 vs 실적 추이 | `[{ x, baseline, current }]` | `unit`, `yMin`, `yMax`, `targetLine`, `calloutIdx`, `height` |
| `bullet_kpi` | 구간·목표선 대비 달성도 | `[{ label, value, target, ranges: [r1,r2,r3] }]` | `unit`, `higherIsBetter`, `height: "auto"` |
| `stacked_bar` | 100% 구성비 변화 | `{ categories: [...], series: [{ name, values }] }` | `orientation` (`"horizontal"\|"vertical"`), `highlightSeriesIdx`, `showPercent` |
| `wafer_bin_map` | 다이 단위 웨이퍼 결함 맵 | `{ yieldPct, pattern: "edge-ring"\|"scratch"\|"cluster"\|"center", dies? }` | `defectSummary` |
| `spc_control` | FDC/SPC 관리도 (OOC 마킹) | `[{ x, value }]` | `ucl`, `cl`, `lcl`, `unit`, `height` |
| `shap_flow` | AI 피처 기여도 흐름 (SHAP) | `{ targetLabel, targetValue, features: [{ name, share, tone }] }` | `height`, `width` |
| `yield_waterfall` | 수율·손익 단계별 증감 브리지 | `[{ label, value, type?: "total"\|"delta" }]` | `unit`, `yMin`, `yMax`, `width`, `height` |
| `defect_pareto` | 결함 원인별 빈도 + 누적% 파레토 | `[{ label, count }]` | `unit`, `threshold` (기본 `80`), `sortDescending`, `width`, `height` |

### A-2. JSON 선언형 2D 아키텍처 엔진 (`diagrams/arch_2d.js`)
시그니처: `window.AIReportDiagrams.arch_2d(el, { groups, nodes, edges, feedback }, opts)` → `{ setFocus(stepIdx), reset() }` 반환 (구역 박스·직교 연결선·프로토콜 배지·단계별 경로 점등 지원)

### B. 16:9 슬라이드 블록 (`slide_blocks/*.html` / JSON 선언형)

| `block` / `type` | 용도 | 핵심 속성 (Knobs) |
| --- | --- | --- |
| `kpi_3col` | 핵심 수치 2~4개 강조 | `columns: 2\|3\|4`, `items: [{ label, value, delta, tone, desc }]` |
| `as_is_to_be` | 현행 vs 개선 대비 | `splitRatio: "50:50"\|"40:60"`, `arrowLabel`, `asIs: { title, items }`, `toBe: { title, items }` |
| `process_steps` | 3~5단계 가로 흐름도 | `steps: [{ title, desc }]`, `activeStep: 1~5` |
| `table` + `chart` (`split`) | 좌 표 + 우 차트 분할 | `splitRatio: "50:50"\|"55:45"\|"40:60"`, `left: { block: "table", ... }`, `right: { block: "chart", chartType, data, options }` |

### C. Hairline 아이소메트릭 피규어 10종 선택 라우터 (`figures/hairline_pack.js` / `03` 내장)

| 발표 문맥 키워드 | 추천 `figure` | 시각 메타포 |
| --- | --- | --- |
| 통합 게이트웨이, API 허브, 중앙 거버넌스 | `hub` | 중앙 코어 + 4개 외곽 노드 |
| 플랫폼 아키텍처, 계층 분리, 인프라~UI 스택 | `exploded` | 4계층 분리 스택 |
| 데이터 파이프라인, 품질 검사, 승인 게이트 | `pipeline` | 4단계 게이트/필터 + 진행 레일 |
| PDCA, MLOps, 모니터링-대응 지속 개선 | `loop` | 중심 코어 + 4구간 순환 고리 |
| 우선순위, 영향도×난이도, 리스크 4사분면 | `matrix` | 직교 축 위 2×2 사분면 타일 |
| 고객 전환율, 채용·심사 단계, 압축·필터링 | `funnel` | 4단 계단식 축소 깔때기 |
| 레거시→클라우드 전환, 갭 해소 로드맵 | `bridge` | As-Is→To-Be 연결 교각 |
| 전략→KPI 캐스케이딩, 장애 원인(RCA), 멀티채널 | `tree` | 루트→하위 3분기 확산 |
| 정보보안, 망분리, Zero Trust, 3중 방어선 | `vault` | 3중 방벽 + 내부 보호 코어 |
| 비용 vs 성능, 속도 vs 안정성, 트레이드오프 | `scale` | 균형 저울(피벗 + 양측 트레이) |

### D. `03_slides_deck.html` JSON `split` + `reveal` 조립 예시
```javascript
{
  type: "split",
  eyebrow: "추진 절차 및 정량 비교",
  title: "표준 파이프라인 전환으로 핵심 항목 효율 +4.4%p 개선",
  splitRatio: "50:50",
  reveal: true,
  notes: "좌측 3단계 중 현재 2단계 검증 진행 중임을 강조하고 우측 차트로 연결합니다.",
  left: { block: "process_steps", activeStep: 2, steps: [{ title: "수집", desc: "원천 자동 추출" }, { title: "검증", desc: "결측·이상치 필터" }, { title: "배포", desc: "단일 HTML 배포" }] },
  right: { block: "chart", chartType: "grouped_bar", data: [{ label: "항목 A", baseline: 91.2, current: 94.6 }], options: { unit: "%", targetLine: 94.0, showDelta: true } }
}
```

---

> **배포 전 오프라인 검수 (`preflight_check.html`):** AI가 생성한 HTML 산출물을 `preflight_check.html`에 드래그·드롭하면 오프라인 6개 항목(격리 구역 무결성, 외부 URL 0건, JS 구문, 금지 스타일, 분량·넘침 위험 등)을 즉시 자동 검증할 수 있습니다.
