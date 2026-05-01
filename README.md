# md2wechat

将 Markdown 转换为微信公众号兼容 HTML 的 CLI 工具，核心转换逻辑通过调用 Claude Code CLI 实现。

## 安装

```bash
npm install -g .
```

## 使用

```bash
# 基本用法 - 输出到 stdout
md2wechat article.md

# 输出到文件
md2wechat article.md -o output.html

# 从 stdin 读取
echo "# Hello" | md2wechat -

# 指定代码高亮主题
md2wechat article.md --theme tomorrow-night

# 指定 Claude 模型
md2wechat article.md --model opus
```

## 选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `-o, --output <path>` | 输出文件路径 | stdout |
| `-t, --theme <theme>` | 代码高亮主题 | github |
| `--page-theme <theme>` | 页面布局主题 | default |
| `--claude-path <path>` | Claude CLI 路径 | claude |
| `--model <model>` | Claude 模型 | sonnet |

## 支持的代码高亮主题

github, tomorrow-night, tomorrow-night-blue, tomorrow-night-bright,
tomorrow-night-eighties, vibrant-ink, atelier-cave-dark, atelier-cave-light,
atelier-dune-dark, atelier-dune-light 等

## 原理

传统方案使用 showdown.js 在浏览器端做 Markdown → HTML 转换，本项目将核心转换逻辑
委托给 Claude Code CLI（`claude -p`），利用 Claude 的语义理解能力生成更高质量、
微信公众号完全兼容的 HTML 输出（内联样式、代码高亮、表格等）。

## 前端参考

`src/` 目录保留了原始的在线 Markdown 编辑器代码（基于 showdown.js），
可作为前端参考实现。
