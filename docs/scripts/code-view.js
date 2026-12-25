for (const row of document.querySelectorAll("[data-example]")) {
  const tools = document.createElement("div");
  tools.className = "example-tools";
  tools.innerHTML = `
    <label>
      <span class="el-icon" data-library="remix" data-name="expand-left-right-line" aria-hidden="true"></span>
      <input type="range" min="35" max="100" value="100">
    </label>
    <details>
      <summary>HTML</summary>
      <button type="button" class="el-button" data-size="sm" data-variant="outline">
        <span class="el-icon" data-library="remix" data-name="file-copy-line" aria-hidden="true"></span>
        <span class="label">복사</span>
      </button>
      <span role="status"></span>
      <pre><code></code></pre>
    </details>`;
  const width = tools.querySelector("input");
  width.setAttribute("aria-label", row.dataset.example + " 예제 너비 (%)");
  width.addEventListener("input", () => row.style.inlineSize = width.value + "%");
  const code = tools.querySelector("code");
  code.textContent = Array.from(row.children, child => child.outerHTML).join("\n");
  tools.querySelector("button").addEventListener("click", async () => {
    const status = tools.querySelector('[role="status"]');
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "복사했습니다.";
    } catch {
      status.textContent = "아래 코드를 직접 선택해 복사하세요.";
    }
  });
  row.after(tools);
}
