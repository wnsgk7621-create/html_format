# TASKS_CATALOG: `ai-report-kit` 재사용 부품 카탈로그 구축 지시서

## 1. 목표 및 폴더 구조

사내 AI가 HTML/CSS/SVG 좌표를 직접 가공하지 않고, 검증된 부품 파일만 골라 데이터와 옵션(Knobs)만 채워 넣을 수 있도록 `charts/` 4종과 `slide_blocks/` 4종을 독립 모듈로 구축한다.

```text
ai-report-kit/
├── AI_GUIDE.md                    # 부품 목차 및 조립 규칙 업데이트
├── catalog_preview.html           # 8개 부품 오프라인 검수·인쇄 테스트용 프리뷰
├── charts/                        # 순수 인라인 SVG 차트 부품 (각 60~100줄 내외)
│   ├── grouped_bar.js
│   ├── dual_line.js
│   ├── bullet_kpi.js
│   └── stacked_bar.js
└── slide_blocks/                  # 16:9 슬라이드 장표 스니펫 (JSON 선언형 조립용)
    ├── kpi_3col.html
    ├── as_is_to_be.html
    ├── process_steps.html
    └── table_chart_split.html
```

## 2. 공통 절대 제약 (Guardrails)

1. **100% 오프라인 무의존성:** 외부 CDN, 차트 라이브러리(Chart.js/D3 등), 웹폰트 링크, 빌드 도구 전면 금지. 순수 Vanilla JS + Inline SVG + CSS만 사용한다.
2. **디자인 토큰 통일:**
   * 배경: `#FFFFFF` (보고서) / `#FAFAFA` (슬라이드)
   * 본문·축: `#1F2937` (차콜), 보조 텍스트 `#6B7280`, 구분선 `#E5E7EB`
   * 메인 포인트: `#1E3A5F` (딥 네이비), 비교 기준(Baseline): `#CBD5E1` (쿨 그레이)
   * 상태 색상(최소 사용): 긍정 `#15803D`, 부정 `#B91C1C`
   * 금지: 그라데이션, 네온 글로우, 과도한 `box-shadow`, 이모지 아이콘
3. **타이포그래피:** `"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, sans-serif` 및 모든 수치에 `font-variant-numeric: tabular-nums` 적용.
4. **방어 로직:** 데이터가 비어 있거나 `NaN`/`Infinity`가 들어오면 크래시 없이 `"—"` 또는 빈 상태 안내로 안전 폴백한다.
5. **추상 샘플 데이터:** 모든 예시·프리뷰는 실제 사내 공식이 아닌 추상 라벨(`항목 A~D`, `지표 X`, `목표치`)로 작성한다.

## 3. Phase A. `charts/` 4종 구현

### 공통 JS 인터페이스 규격

* 단일 HTML `<script>`에 여러 차트를 함께 붙여넣어도 전역 충돌이 없도록 `window.AIReportCharts = window.AIReportCharts || {};` 네임스페이스 아래 등록한다.
* 모든 함수는 동일한 시그니처를 따른다:
  ```javascript
  window.AIReportCharts.<chartName>(containerEl, data, options = {})
  ```
* 모든 출력 `<svg>`는 `viewBox="0 0 W H"`와 `width="100%"`를 명시해 A4 PDF 인쇄 및 16:9 슬라이드 확대 시 깨지지 않게 한다.

### 구현 체크리스트

* [x] **`charts/grouped_bar.js` (그룹 막대 차트)**
  * **용도:** 항목별 Baseline vs Scenario(또는 목표 vs 실적) 나란히 비교
  * **데이터:** `[{ label: "항목 A", baseline: 92.0, current: 95.4 }]`
  * **옵션(Knobs):** `unit` (`"%"`), `targetLine` (`number | null`), `highlightIdx` (`number | null`), `showDelta` (`true | false`), `height` (`240`)
  * **시각 규격:** Baseline은 `#CBD5E1`, Current는 `#1E3A5F`, 막대 상단에 수치 및 `showDelta` 시 증감(`+3.4%p`) 표기
* [x] **`charts/dual_line.js` (2중 라인 트렌드)**
  * **용도:** 기간별 기준선(점선) vs 실적/시나리오(실선) 추이 비교
  * **데이터:** `[{ x: "W1", baseline: 95.0, current: 95.0 }, ...]`
  * **옵션(Knobs):** `unit`, `yMin`, `yMax`, `targetLine`, `calloutIdx` (특정 시점에 값+증감 말풍선 표시), `height` (`240`)
  * **시각 규격:** Baseline은 `#94A3B8` 점선(`stroke-dasharray="4 4"`), Current는 `#1E3A5F` 2px 실선, 우측 끝 직접 라벨링(Direct Labeling)
* [x] **`charts/bullet_kpi.js` (불릿 차트)**
  * **용도:** 핵심 KPI의 위험/주의/정상 구간 및 목표선 대비 달성도 표시
  * **데이터:** `[{ label: "지표 A", value: 94.2, target: 95.0, ranges: [85, 92, 100] }]`
  * **옵션(Knobs):** `unit`, `higherIsBetter` (`true | false`), `height` (`auto`)
  * **시각 규격:** 배경 구간은 3단계 라이트 그레이(`#E5E7EB`, `#F1F5F9`, `#F8FAFC`), 실적 바는 `#1E3A5F`, 목표선은 수직 차콜 2px 마커
* [x] **`charts/stacked_bar.js` (100% 스택 막대)**
  * **용도:** 기간·항목별 구성비 변화 (예: 정상/주의/이상 비중)
  * **데이터:** `{ categories: ["Q1", "Q2"], series: [{ name: "정상", values: [82, 86] }, ...] }`
  * **옵션(Knobs):** `orientation` (`"horizontal" | "vertical"`), `showPercent` (`true`), `highlightSeriesIdx` (`0`), `height` (`220`)
  * **시각 규격:** 강조 시리즈 1종만 `#1E3A5F`, 나머지는 무채색 톤(`#64748B`, `#CBD5E1`, `#E2E8F0`)으로 억제, 10% 미만 세그먼트는 내부 숫자 숨김

## 4. Phase B. `slide_blocks/` 4종 및 `03_slides_deck.html` 조립·애니메이션 규격

### 공통 아키텍처: JSON 선언형 조립 & 슬롯 규격

* **고정 3단 프레임:** 모든 16:9 슬라이드는 `상단(액션 타이틀)` + `본문 슬롯(Main)` + `하단(출처·페이지)`로 고정하고, 본문 슬롯에만 레고 블록을 렌더링한다.
* **2단 분할(`split`) 슬롯 조합:** 사내 AI가 HTML을 직접 복붙하지 않고 JSON으로 좌·우 블록을 선언하면 엔진이 자동 조합한다.
  ```javascript
  {
    type: "split",
    title: "신규 아키텍처 전환으로 처리 지연 40% 단축",
    splitRatio: "50:50", // "50:50" | "55:45" | "40:60"
    reveal: true,        // 단계별 순차 등장 활성화
    notes: "발표자 메모 (N 키로 토글)",
    left: { block: "process_steps", steps: ["수집", "검증", "배포"], activeStep: 2 },
    right: { block: "chart", chartType: "grouped_bar", data: [...] }
  }
  ```
* **자동 밀도 방어 (`Auto-Compact`):** 16:9 하단 잘림을 막기 위해 불릿 5개 이상 또는 표 7행 이상이 들어오면 엔진이 자동으로 `data-density="compact"`를 적용해 폰트 크기와 행간을 1단계 축소한다.
* **권장 글자 수 주석:** 각 블록 파일 최상단에 사내 AI용 권장 글자 수 가이드(예: 액션 타이틀 1줄 35자 이내, 항목당 2줄 이내)를 명시한다.

### 애니메이션 및 발표 편의 규격 (`03_slides_deck.html`)

* [x] **단계별 등장 (`reveal: true`):**
  * `bullets`, `process_steps`, `as_is_to_be` 등 리스트성 블록에 `reveal: true`가 설정되면 각 항목에 `data-step`을 자동 부여한다.
  * `→` 키 입력 시 항목이 1개씩 순차 등장(`opacity: 0 → 1`, `translateY(8px → 0)`, `220ms`)하며, 마지막 항목 이후 다음 슬라이드로 넘어간다.
  * **인쇄 강제 해제:** `@media print`에 `[data-step] { opacity: 1 !important; transform: none !important; }`를 필수 적용해 PDF 저장 시 숨겨진 요소가 빈칸으로 출력되지 않게 한다.
* [x] **슬라이드 전환 & 진행률 바:** 슬라이드 전환은 `opacity` 페이드(200ms) 또는 즉각 전환으로 절제하고, 최상단에 딥 네이비(`#1E3A5F`) 2px 진행률 바를 배치한다.
* [x] **키보드 단축키 및 발표자 노트:**
  * `←`/`→`: 단계 및 슬라이드 이동 / `Shift + →`: 단계 무시하고 다음 슬라이드 / `Home`/`End`: 처음·끝 이동
  * `N` 키: `SLIDES_DATA[i].notes` 하단 오버레이 토글 (인쇄 시 숨김)

### `slide_blocks/` 4종 구현 체크리스트

* [x] **`slide_blocks/kpi_3col.html` (핵심 지표 강조형)**
  * **용도:** 핵심 성과 지표 2~4개를 대형 수치 + 증감 + 1줄 해석으로 배치
  * **옵션(Knobs):** `data-columns="2|3|4"`, 지표별 `data-tone="positive|negative|neutral"`
  * **시각 규격:** 둥근 카드 남발 금지, 상단 2px 수평선 + 넉넉한 여백 + 대형 `tabular-nums` 수치 중심
* [x] **`slide_blocks/as_is_to_be.html` (As-Is vs To-Be 대비형)**
  * **용도:** 현행 문제점(As-Is)과 개선안(To-Be)의 구조적 대비
  * **옵션(Knobs):** `data-split="50:50|40:60"`, 중앙 전환 화살표 위 `arrowLabel` 슬롯
  * **시각 규격:** 좌측(As-Is)은 차분한 그레이 톤, 우측(To-Be)은 `#1E3A5F` 상단 라인으로 시각적 무게중심 부여
* [x] **`slide_blocks/process_steps.html` (단계별 가로 흐름도)**
  * **용도:** 3~5단계 추진 로드맵, 파이프라인, 의사결정 절차
  * **옵션(Knobs):** `data-steps="3|4|5"`, 특정 단계에 `.is-active` 클래스로 현재 단계 강조
  * **시각 규격:** 번호(`01`, `02`, `03`) + 단계명 + 2줄 설명, 단계 간 얇은 1px 화살표 연결선
* [x] **`slide_blocks/table_chart_split.html` (좌 표 + 우 차트 2단 분할)**
  * **용도:** 수치 근거(표)와 `charts/` SVG 차트를 한 16:9 슬라이드에 동시 배치
  * **옵션(Knobs):** `data-split="50:50|55:45"`, `data-density="normal|compact"`
  * **시각 규격:** 표는 텍스트 좌측·숫자 우측 정렬, 우측 차트 컨테이너에 `charts/*.js`를 바로 마운트할 수 있는 `id` 슬롯 제공

## 5. Phase C. 통합 검수, 스킬 마감 및 `AI_GUIDE.md` 반영

* [x] **`catalog_preview.html` 생성:** `charts/` 4종과 `slide_blocks/` 4종을 추상 샘플 데이터로 한 화면에 렌더링해 정상 동작·반응형·`NaN` 폴백·`reveal: true` 단계별 등장·`Auto-Compact` 동작을 검증한다.
* [x] **`/unslop` 마감:** `catalog_preview.html` 및 각 `slide_blocks/*.html`의 여백 리듬, 타이포 위계, 표 정렬을 폴리싱한다 (기존 JS 로직 및 `@media print` 훼손 금지).
* [x] **`/hallmark audit` (정적 린트):** 생성된 HTML/스니펫의 명도 대비, 포커스, AI 클리셰 회귀 여부를 검사해 경고 0건을 확인한다.
* [x] **오프라인 & PDF 인쇄 검증:** 네트워크 차단 상태에서 `catalog_preview.html`을 열어 콘솔 에러 0건 및 A4 / 16:9 PDF 출력 시 차트·텍스트 잘림과 `[data-step]` 누락이 없음을 확인한다.
* [x] **`AI_GUIDE.md` 업데이트:** 사내 AI가 보고서/슬라이드 작성 시 8개 부품 중 필요한 것만 골라 `AI EDITABLE ZONE`에 조립할 수 있도록 부품 카탈로그 목차, 함수 시그니처, `split`/`reveal` JSON 예시, 옵션 표, 금지 규칙을 1페이지 이내로 추가한다.