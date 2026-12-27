const SLIDES_DATA = [
  {
    type: "title", // "title" | "divider" | "keynote-visual" | "comparison" | "summary"
    eyebrow: "2026 Q4 TECH STRATEGY",
    title: "메인 타이틀",
    subtitle: "부제목 또는 발표자·날짜",
    bullets: ["핵심 포인트 1", "핵심 포인트 2", "핵심 포인트 3"], // keynote-visual, summary용
    table: { headers: [""], rows: [[""]] }, // comparison용
    figure: "hub" // "hub" | "exploded" | null (title, divider, keynote-visual에서만 렌더)
  }
];