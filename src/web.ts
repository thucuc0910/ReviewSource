import http from "node:http";

import { createReviewSnapshot } from "./reviewService.js";

export async function startWebServer(input: {
  rootPath: string;
  patterns: string[];
  dialect: string;
  host: string;
  port: number;
}): Promise<void> {
  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

      if (url.pathname === "/api/review") {
        const snapshot = await createReviewSnapshot({
          rootPath: input.rootPath,
          patterns: input.patterns,
          dialect: input.dialect,
        });

        response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        response.end(JSON.stringify(snapshot));
        return;
      }

      if (url.pathname === "/" || url.pathname === "/index.html") {
        response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        response.end(renderHtmlShell());
        return;
      }

      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Không tìm thấy tài nguyên.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: message }));
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(input.port, input.host, () => resolve());
  });

  console.log(`Giao diện review SQL đang chạy tại http://${input.host}:${input.port}`);
  console.log("Mở URL trên trình duyệt và dùng nút làm mới để quét lại source.");
}

function renderHtmlShell(): string {
  return `<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bảng Điều Khiển Review SQL</title>
    <style>
      :root {
        --bg: #f6f1e7;
        --surface: rgba(255, 251, 244, 0.88);
        --surface-strong: #fff8ee;
        --surface-soft: rgba(244, 235, 219, 0.78);
        --text: #1c1914;
        --muted: #6e6658;
        --line: rgba(70, 56, 30, 0.14);
        --accent: #1d5c63;
        --accent-soft: rgba(29, 92, 99, 0.12);
        --high: #af402d;
        --medium: #b97700;
        --low: #2e7267;
        --chip: #ece0ca;
        --shadow: 0 22px 60px rgba(84, 57, 13, 0.12);
      }

      * { box-sizing: border-box; }

      body {
        margin: 0;
        font-family: "Segoe UI Variable Display", "Trebuchet MS", sans-serif;
        color: var(--text);
        background:
          radial-gradient(circle at top left, rgba(255, 232, 180, 0.72), transparent 32%),
          radial-gradient(circle at right 20%, rgba(193, 225, 214, 0.68), transparent 28%),
          linear-gradient(180deg, #fbf5e9 0%, var(--bg) 48%, #efe8dd 100%);
        min-height: 100vh;
      }

      .page {
        max-width: 1360px;
        margin: 0 auto;
        padding: 28px 20px 64px;
      }

      .hero {
        display: grid;
        gap: 20px;
        grid-template-columns: minmax(0, 1.7fr) minmax(320px, 0.9fr);
        align-items: stretch;
      }

      .panel {
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: 24px;
        box-shadow: var(--shadow);
        backdrop-filter: blur(8px);
      }

      .hero-card {
        padding: 28px;
      }

      .eyebrow {
        letter-spacing: 0.18em;
        text-transform: uppercase;
        font-size: 12px;
        color: var(--muted);
        margin-bottom: 10px;
      }

      h1 {
        font-family: Georgia, "Times New Roman", serif;
        font-size: clamp(34px, 5vw, 58px);
        line-height: 0.98;
        margin: 0 0 12px;
      }

      .lede {
        color: var(--muted);
        font-size: 16px;
        line-height: 1.6;
        margin: 0;
        max-width: 62ch;
      }

      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: center;
        margin-top: 22px;
      }

      button {
        border: 0;
        border-radius: 999px;
        background: linear-gradient(135deg, #1d5c63, #2e7d7d);
        color: white;
        padding: 12px 18px;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
        transition: transform 160ms ease, box-shadow 160ms ease;
        box-shadow: 0 10px 24px rgba(32, 84, 84, 0.24);
      }

      button:hover { transform: translateY(-1px); }
      button:disabled { opacity: 0.7; cursor: progress; }

      input,
      select {
        width: 100%;
        border: 1px solid var(--line);
        background: var(--surface-strong);
        border-radius: 16px;
        padding: 12px 14px;
        font: inherit;
        color: var(--text);
        outline: none;
      }

      input:focus,
      select:focus {
        border-color: rgba(29, 92, 99, 0.5);
        box-shadow: 0 0 0 4px rgba(29, 92, 99, 0.12);
      }

      .meta-list,
      .stats,
      .issue-list,
      .semantic-list {
        display: grid;
        gap: 12px;
      }

      .meta-card {
        padding: 22px;
      }

      .control-card {
        margin-top: 22px;
        padding: 18px;
        background: var(--surface-soft);
        border: 1px solid var(--line);
        border-radius: 20px;
      }

      .control-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.6fr) minmax(180px, 0.8fr);
        gap: 12px;
        margin-top: 12px;
      }

      .meta-row {
        display: grid;
        gap: 4px;
        margin-bottom: 14px;
      }

      .meta-label {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: var(--muted);
      }

      .meta-value {
        font-size: 15px;
        font-weight: 700;
        word-break: break-word;
      }

      .stats {
        grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
        margin-top: 26px;
      }

      .stat-card {
        padding: 18px;
      }

      .stat-card strong {
        display: block;
        font-size: 34px;
        font-family: Georgia, "Times New Roman", serif;
        margin-top: 8px;
      }

      .stat-card.primary {
        background: linear-gradient(135deg, rgba(29, 92, 99, 0.12), rgba(255, 255, 255, 0.72));
      }

      .status {
        color: var(--muted);
        min-height: 22px;
      }

      .files {
        display: grid;
        gap: 18px;
        margin-top: 24px;
      }

      .file-card {
        padding: 22px;
        animation: rise 320ms ease both;
      }

      .file-head {
        display: flex;
        gap: 14px;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        margin-bottom: 18px;
      }

      .file-head h2 {
        font-size: 22px;
        margin: 0 0 6px;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }

      .chip {
        background: var(--chip);
        border-radius: 999px;
        padding: 8px 12px;
        font-size: 13px;
        font-weight: 700;
      }

      .chip.high { background: rgba(175, 64, 45, 0.12); color: var(--high); }
      .chip.medium { background: rgba(185, 119, 0, 0.14); color: var(--medium); }
      .chip.low { background: rgba(46, 114, 103, 0.13); color: var(--low); }
      .chip.accent { background: var(--accent-soft); color: var(--accent); }

      .section-title {
        margin: 0 0 10px;
        font-size: 14px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
      }

      .grid {
        display: grid;
        gap: 16px;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      }

      .box {
        background: var(--surface-strong);
        border: 1px solid var(--line);
        border-radius: 18px;
        padding: 16px;
      }

      .issue-item,
      .semantic-item {
        border-top: 1px solid var(--line);
        padding-top: 12px;
      }

      .issue-item:first-child,
      .semantic-item:first-child {
        border-top: 0;
        padding-top: 0;
      }

      .issue-line {
        font-size: 13px;
        color: var(--muted);
        margin-bottom: 4px;
      }

      .issue-item p,
      .semantic-item p {
        margin: 8px 0 0;
        line-height: 1.55;
      }

      pre {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-family: Consolas, "Courier New", monospace;
        font-size: 13px;
        line-height: 1.65;
      }

      details summary {
        cursor: pointer;
        font-weight: 700;
      }

      .empty {
        padding: 28px;
        text-align: center;
        color: var(--muted);
      }

      .hint {
        font-size: 13px;
        color: var(--muted);
      }

      @keyframes rise {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @media (max-width: 900px) {
        .hero { grid-template-columns: 1fr; }
        .control-grid { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main class="page">
      <section class="hero">
        <article class="panel hero-card">
          <div class="eyebrow">Bảng Điều Khiển Review SQL</div>
          <h1>Giao diện review source SQL tối ưu cho việc đọc và đối chiếu</h1>
          <p class="lede">Quét file SQL trong thư mục local, ưu tiên hiển thị file rủi ro cao trước, gom tóm tắt theo mức độ và cho phép lọc nhanh theo tên file hoặc severity.</p>
          <div class="toolbar">
            <button id="refreshButton" type="button">Làm mới kết quả</button>
            <div id="status" class="status">Đang tải dữ liệu...</div>
          </div>
          <section class="control-card">
            <div class="section-title">Bộ lọc nhanh</div>
            <div class="control-grid">
              <label>
                <div class="hint">Tìm theo tên file hoặc nội dung hiển thị</div>
                <input id="searchInput" type="search" placeholder="Ví dụ: customer, procedure, delete..." />
              </label>
              <label>
                <div class="hint">Lọc theo mức độ</div>
                <select id="severityFilter">
                  <option value="all">Tất cả</option>
                  <option value="high">Chỉ mức cao</option>
                  <option value="medium">Từ trung bình trở lên</option>
                  <option value="low">Có ít nhất một issue</option>
                  <option value="clean">Không có issue</option>
                </select>
              </label>
            </div>
          </section>
          <div id="stats" class="stats"></div>
        </article>
        <aside class="panel meta-card">
          <div class="meta-list" id="meta"></div>
        </aside>
      </section>
      <section id="files" class="files"></section>
    </main>

    <script>
      const refreshButton = document.getElementById("refreshButton");
      const statusNode = document.getElementById("status");
      const statsNode = document.getElementById("stats");
      const metaNode = document.getElementById("meta");
      const filesNode = document.getElementById("files");
      const searchInput = document.getElementById("searchInput");
      const severityFilter = document.getElementById("severityFilter");
      let currentSnapshot = null;

      refreshButton.addEventListener("click", () => loadReview());
      searchInput.addEventListener("input", () => renderSnapshot(currentSnapshot));
      severityFilter.addEventListener("change", () => renderSnapshot(currentSnapshot));
      loadReview();

      async function loadReview() {
        refreshButton.disabled = true;
        statusNode.textContent = "Đang quét lại source SQL...";

        try {
          const response = await fetch("/api/review", { cache: "no-store" });
          if (!response.ok) {
            throw new Error("Không thể tải kết quả review.");
          }

          currentSnapshot = await response.json();
          renderSnapshot(currentSnapshot);
          statusNode.textContent = "Đã cập nhật xong.";
        } catch (error) {
          statusNode.textContent = error instanceof Error ? error.message : String(error);
        } finally {
          refreshButton.disabled = false;
        }
      }

      function renderSnapshot(snapshot) {
        if (!snapshot) {
          return;
        }

        metaNode.innerHTML = [
          metaRow("Thư mục quét", snapshot.rootPath),
          metaRow("Dialect", snapshot.dialect),
          metaRow("Cập nhật lúc", new Date(snapshot.generatedAt).toLocaleString("vi-VN")),
          metaRow("Thứ tự ưu tiên", "File có severity cao và nhiều issue sẽ được đưa lên trước"),
        ].join("");

        statsNode.innerHTML = [
          statCard("Tổng số file", snapshot.fileCount, "primary"),
          statCard("Tổng số issue", snapshot.totalStaticIssues),
          statCard("Mức cao", snapshot.severityCounts.high, "high"),
          statCard("Mức trung bình", snapshot.severityCounts.medium, "medium"),
          statCard("Mức thấp", snapshot.severityCounts.low, "low"),
        ].join("");

        const filteredResults = snapshot.results.filter(matchesFilters);

        if (filteredResults.length === 0) {
          filesNode.innerHTML = '<article class="panel empty">Không có file nào khớp với bộ lọc hiện tại.</article>';
          return;
        }

        filesNode.innerHTML = filteredResults.map(renderFileCard).join("");
      }

      function renderFileCard(file) {
        const codePreview = escapeHtml(file.content);
        const chips = [
          chip("Static issue: " + file.staticIssues.length, issueTone(file.staticIssues)),
          chip("Nhận xét chính: " + file.semanticReview.findings.length, "accent"),
          chip("Khuyến nghị: " + file.semanticReview.suggestions.length),
        ].join("");

        const staticIssues = file.staticIssues.length === 0
          ? '<div class="semantic-item"><p>Không có static issue nào.</p></div>'
          : file.staticIssues.map((issue) => \`
              <article class="issue-item">
                <div class="issue-line">Dòng \${issue.line} · <span class="chip \${issue.severity}">\${severityLabel(issue.severity)}</span></div>
                <strong>\${escapeHtml(issue.title)}</strong>
                <p>\${escapeHtml(issue.detail)}</p>
                <p><strong>Gợi ý:</strong> \${escapeHtml(issue.suggestion)}</p>
              </article>
            \`).join("");

        const semanticSections = [
          semanticSection("Tóm tắt", file.semanticReview.summary),
          semanticSection("Nhận xét", file.semanticReview.findings),
          semanticSection("Khuyến nghị", file.semanticReview.suggestions),
        ].join("");

        return \`
          <article class="panel file-card">
            <div class="file-head">
              <div>
                <div class="eyebrow">Tệp SQL</div>
                <h2>\${escapeHtml(file.path)}</h2>
              </div>
              <div class="chips">\${chips}</div>
            </div>
            <div class="grid">
              <section class="box">
                <h3 class="section-title">Kiểm tra tĩnh</h3>
                <div class="issue-list">\${staticIssues}</div>
              </section>
              <section class="box">
                <h3 class="section-title">Đánh giá ngữ nghĩa</h3>
                \${semanticSections}
              </section>
            </div>
            <section class="box" style="margin-top: 16px;">
              <h3 class="section-title">Xem nhanh source</h3>
              <details>
                <summary>Mở source</summary>
                <pre><code>\${codePreview}</code></pre>
              </details>
            </section>
          </article>
        \`;
      }

      function semanticSection(title, items) {
        const content = items.length === 0
          ? '<div class="semantic-item"><p>Không có mục nào.</p></div>'
          : items.map((item) => '<div class="semantic-item"><p>' + escapeHtml(item) + '</p></div>').join("");

        return '<section style="margin-bottom: 16px;"><h4 class="section-title">' + escapeHtml(title) + '</h4><div class="semantic-list">' + content + '</div></section>';
      }

      function matchesFilters(file) {
        const query = searchInput.value.trim().toLowerCase();
        const severity = severityFilter.value;
        const searchable = [
          file.path,
          ...file.semanticReview.summary,
          ...file.semanticReview.findings,
          ...file.semanticReview.suggestions,
          ...file.staticIssues.map((issue) => issue.title + " " + issue.detail + " " + issue.suggestion),
        ].join(" ").toLowerCase();

        if (query && !searchable.includes(query)) {
          return false;
        }

        if (severity === "all") {
          return true;
        }

        if (severity === "clean") {
          return file.staticIssues.length === 0;
        }

        if (severity === "high") {
          return file.staticIssues.some((issue) => issue.severity === "high");
        }

        if (severity === "medium") {
          return file.staticIssues.some((issue) => issue.severity === "high" || issue.severity === "medium");
        }

        if (severity === "low") {
          return file.staticIssues.length > 0;
        }

        return true;
      }

      function issueTone(issues) {
        if (issues.some((issue) => issue.severity === "high")) return "high";
        if (issues.some((issue) => issue.severity === "medium")) return "medium";
        if (issues.some((issue) => issue.severity === "low")) return "low";
        return "";
      }

      function severityLabel(value) {
        if (value === "high") return "Cao";
        if (value === "medium") return "Trung bình";
        return "Thấp";
      }

      function metaRow(label, value) {
        return '<div class="meta-row"><div class="meta-label">' + escapeHtml(label) + '</div><div class="meta-value">' + escapeHtml(String(value)) + '</div></div>';
      }

      function statCard(label, value, tone = "") {
        return '<article class="panel stat-card ' + tone + '"><div class="meta-label">' + escapeHtml(label) + '</div><strong>' + escapeHtml(String(value)) + '</strong></article>';
      }

      function chip(label, tone = "") {
        return '<span class="chip ' + tone + '">' + escapeHtml(label) + '</span>';
      }

      function escapeHtml(value) {
        return String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll('"', "&quot;")
          .replaceAll("'", "&#39;");
      }
    </script>
  </body>
</html>`;
}
