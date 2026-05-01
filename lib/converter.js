const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

/**
 * Build the system prompt for Claude to convert Markdown to WeChat HTML
 */
function buildSystemPrompt(options) {
  return `You are a Markdown-to-WeChat HTML converter. Convert the given Markdown to HTML that is fully compatible with WeChat Official Account editor.

Requirements:
1. ALL styles must be INLINE (style attribute on every element) - WeChat strips <style> tags
2. Code blocks: use inline styles with background #f6f8fa, padding 16px, border-radius 6px, font-family monospace
3. Code theme: ${options.theme} (adjust syntax highlighting colors accordingly)
4. Page theme: ${options.pageTheme}
5. Images: use max-width: 100% inline style
6. Tables: full inline styling with borders, padding, and background
7. Links: do NOT use <a> tags (WeChat strips them). Instead, wrap link text in <span style="color:#576b95"> and append the URL in parentheses
8. Headings: use inline styles with font-weight:bold and appropriate sizes
9. Blockquotes: use border-left:3px solid #dfe2e5, padding-left:16px, color:#6a737d
10. Task lists: use ☑/☐ characters with inline styling
11. Footnotes: convert to inline superscript references
12. Math/LaTeX: render as Unicode or describe in text (WeChat cannot render LaTeX)

Output ONLY the HTML content, no markdown fences, no explanations.`;
}

/**
 * Convert Markdown to WeChat HTML using Claude Code CLI
 */
function convertWithClaude(markdown, options = {}) {
  const {
    theme = "github",
    pageTheme = "default",
    claudePath = "claude",
    model = "sonnet",
  } = options;

  const systemPrompt = buildSystemPrompt({ theme, pageTheme });
  const userPrompt = `Convert the following Markdown to WeChat-compatible HTML:

${markdown}`;

  const fullPrompt = `${systemPrompt}

${userPrompt}`;

  // Write prompt to temp file to avoid shell escaping issues
  const tmpFile = path.join(os.tmpdir(), `md2wechat-${Date.now()}.txt`);
  fs.writeFileSync(tmpFile, fullPrompt, "utf-8");

  return new Promise((resolve, reject) => {
    const args = [
      "-p", fullPrompt,
      "--output-format", "text",
      "--model", model,
    ];

    // If --dangerously-skip-permissions is available and we're not root
    if (process.getuid && process.getuid() !== 0) {
      args.push("--dangerously-skip-permissions");
    }

    const child = execFile(
      claudePath,
      args,
      {
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
        timeout: 120000, // 2 minute timeout
        env: { ...process.env },
      },
      (error, stdout, stderr) => {
        // Clean up temp file
        try { fs.unlinkSync(tmpFile); } catch (e) { /* ignore */ }

        if (error) {
          reject(new Error(`Claude CLI error: ${error.message}\n${stderr}`));
          return;
        }

        resolve(stdout.trim());
      }
    );
  });
}

module.exports = { convertWithClaude, buildSystemPrompt };
