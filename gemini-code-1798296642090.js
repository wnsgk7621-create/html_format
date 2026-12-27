const REPORT_DATA = {
  meta: { title: "", subtitle: "", date: "", baselineLabel: "기준값 (Baseline)" },
  chartType: "grouped-bar", // "grouped-bar" (기본) | "dual-line" (확장 지원)
  inputs: [
    { id: "paramX", label: "입력값 X", min: 0, max: 100, step: 1, default: 50, unit: "%" }
  ],
  baseline: {
    kpis: [{ id: "kpiY", label: "결과값 Y", value: 95.0, unit: "%", higherIsBetter: true }],
    series: [{ label: "항목 A", value: 95.0 }]
  }
};

function recalculate(inputs) {
  // 사내 AI가 도메인 수식만 작성하여 동일 구조 반환
  return {
    kpis: [{ id: "kpiY", value: 95.0 }],
    series: [{ label: "항목 A", value: 95.0 }],
    rows: [{ metric: "결과값 Y", baseline: "95.0%", scenario: "95.0%", delta: "0.0%p", tone: "neutral" }]
  };
}