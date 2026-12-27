# TRD: 기술 아키텍처 및 `AI EDITABLE ZONE` 스키마 계약

## 1. 공통 기술 제약
- **런타임:** Vanilla HTML5 / CSS3 / ES6+ (단일 `.html` 파일, 빌드 및 외부 요청 0건)
- **타이포그래피:**
  - 기본 스택: `"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, sans-serif`
  - 수치·표·KPI: `font-variant-numeric: tabular-nums;` 필수 적용
- **격리 계약:** 모든 HTML 파일의 `<script>` 최상단에 아래 경계 주석을 고정한다.
  ```javascript
  /* === AI EDITABLE ZONE START === */
  // 사내 AI는 이 블록 내부만 수정
  /* === AI EDITABLE ZONE END === */