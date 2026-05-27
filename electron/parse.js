const SECTION_MARKERS = [
  /^#{2,4}\s*SLIDE\s*\d+\s*[:\-–]\s*(.+)$/im,
  /^#{2,4}\s*SECTION\s*\d+\s*[:\-–]\s*(.+)$/im,
  /^SLIDE\s*\d+\s*[:\-–]\s*(.+)$/im,
  /^SECTION\s*\d+\s*[:\-–]\s*(.+)$/im,
  /^#{1,3}\s+(.+)$/im,
];

function detectMarker(line) {
  for (const re of SECTION_MARKERS) {
    const m = line.match(re);
    if (m) return m[1].trim();
  }
  return null;
}

function parseContent(lines) {
  const blocks = [];
  let para = [];
  const flushPara = () => {
    if (para.length) {
      blocks.push({ type: "text", text: para.join(" ").trim() });
      para = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushPara();
      continue;
    }
    const bulletMatch = line.match(/^[\s]*[-•*]\s+(.+)$/);
    const numMatch = line.match(/^[\s]*\d+\.\s+(.+)$/);
    if (bulletMatch) {
      flushPara();
      blocks.push({ type: "bullet", text: bulletMatch[1].trim() });
    } else if (numMatch) {
      flushPara();
      blocks.push({ type: "bullet", text: numMatch[1].trim() });
    } else {
      para.push(line.replace(/^\*\*(.+?)\*\*/, "$1").trim());
    }
  }
  flushPara();
  return blocks;
}

export function parseProposal(rawText) {
  const lines = rawText.split("\n");
  const chunks = [];
  let currentTitle = null;
  let currentLines = [];

  const pushChunk = () => {
    if (currentTitle !== null || currentLines.length) {
      chunks.push({
        title: currentTitle || "Introduction",
        content: parseContent(currentLines),
      });
    }
  };

  for (const line of lines) {
    const title = detectMarker(line);
    if (title) {
      pushChunk();
      currentTitle = title;
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  pushChunk();

  if (chunks.length === 0 || (chunks.length === 1 && !chunks[0].content.length)) {
    return [{
      title: "Proposition d'investissement",
      content: parseContent(lines),
    }];
  }
  return chunks;
}
