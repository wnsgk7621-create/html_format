## 3. `TASKS.md` (Antigravity 단계별 실행표)

```markdown
# TASKS: `ai-report-kit` 구축 및 검증 계획

## Phase 1. 정적 보고서 (`01_report_static.html`)
- [x] 기존 `template.html`이 있다면 디자인 토큰과 구조를 확인하고 `TRD.md` 스키마에 맞춰 리팩토링 (없다면 `hallmark custom`으로 초안 생성)
- [x] `AI EDITABLE ZONE` 분리 및 `REPORT_DATA` 동적 렌더링 구현
- [x] `/unslop ./01_report_static.html` 실행 (여백·타이포·표 마감, `@media print` 보존)
- [x] 오프라인 열람 및 A4 세로 PDF 출력 검증

## Phase 2. 시나리오 보고서 (`02_report_scenario.html` — 2-B형)
- [x] `hallmark custom`으로 좌측 컨트롤 바 + 우측 비교 KPI/차트/표 2단 뼈대 생성
- [x] `REPORT_DATA.inputs` 동적 슬라이더·숫자 동기화, `Reset` 버튼, `What-if` 배지, `NaN` 폴백 구현
- [x] 인라인 SVG 렌더러 구현 (`grouped-bar` 기본 + `dual-line` 옵션 지원)
- [x] `@media print` 1단 전환 + 최상단 가정값 요약 박스 출력 구현
- [x] `/unslop ./02_report_scenario.html` 실행 (JS 로직·인쇄 스타일 보존)
- [x] 오프라인 열람, 슬라이더 실시간 반응, A4 PDF 출력 검증

## Phase 3. 프레젠테이션 (`03_slides_deck.html` — 3-B형)
- [x] `hallmark custom`으로 16:9 테크 키노트 5종 레이아웃 뼈대 생성
- [x] 키보드(`←`/`→`, `Space`) 네비게이션 및 슬라이드 번호 표시 구현
- [x] `lucasmarkes/hairline`에서 `Hub`·`Exploded`만 경량 추출해 오프라인 인라인 임베드 (`--hairline-plate` 동기화)
- [x] `@media print` 16:9 가로 1장당 1페이지 출력 및 피규어 정적 프레임 유지 확인
- [x] `/unslop ./03_slides_deck.html` 실행 (16:9 고정 높이·네비게이션·`hairline` CSS 변수 보존)

## Phase 4. `AI_GUIDE.md` 작성 및 반입 전 모의 테스트
- [x] 3종 포맷 선택 기준, `AI EDITABLE ZONE` 규칙, 수치 날조 금지(`[데이터 확인 필요]`)를 담은 1페이지 `AI_GUIDE.md` 작성
- [x] **모의 사내 AI 테스트:** 새 컨텍스트에서 `AI_GUIDE.md` + 템플릿 1개 + 임의 원문 데이터를 주고 `AI EDITABLE ZONE` 외 수정 없이 정상 렌더링되는지 3종 모두 1회씩 검증
- [x] 네트워크 차단 상태에서 3종 HTML 최종 검수 후 반입 패키지(`ai-report-kit/`) 확정