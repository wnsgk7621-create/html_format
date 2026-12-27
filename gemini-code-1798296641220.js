const REPORT_DATA = {
  meta: { title: "", subtitle: "", date: "", author: "", docId: "" },
  executiveSummary: ["핵심 결론 1", "핵심 결론 2"],
  kpis: [{ label: "", value: "", delta: "", tone: "neutral" }], // "positive" | "negative" | "neutral"
  sections: [
    {
      heading: "",
      paragraphs: [""],
      table: { headers: [""], align: ["left", "right"], rows: [[""]] } // optional
    }
  ],
  footnotes: ["출처 또는 주석"]
};