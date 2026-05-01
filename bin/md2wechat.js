#!/usr/bin/env node

const { Command } = require("commander");
const fs = require("fs");
const path = require("path");
const { convertWithClaude } = require("../lib/converter");

const program = new Command();

program
  .name("md2wechat")
  .description("Convert Markdown to WeChat-compatible HTML using Claude Code CLI")
  .version("1.0.0")
  .argument("<input>", "Markdown file path or - for stdin")
  .option("-o, --output <path>", "Output file path (default: stdout)")
  .option("-t, --theme <theme>", "Code highlight theme (default: github)", "github")
  .option("--page-theme <theme>", "Page layout theme", "default")
  .option("--claude-path <path>", "Path to claude CLI (default: claude)", "claude")
  .option("--model <model>", "Claude model to use (default: sonnet)", "sonnet")
  .action(async (input, options) => {
    try {
      let markdown;
      if (input === "-") {
        markdown = fs.readFileSync(0, "utf-8");
      } else {
        const filePath = path.resolve(input);
        if (!fs.existsSync(filePath)) {
          console.error(`Error: File not found: ${filePath}`);
          process.exit(1);
        }
        markdown = fs.readFileSync(filePath, "utf-8");
      }

      const result = await convertWithClaude(markdown, {
        theme: options.theme,
        pageTheme: options.pageTheme,
        claudePath: options.claudePath,
        model: options.model,
      });

      if (options.output) {
        const outputPath = path.resolve(options.output);
        fs.writeFileSync(outputPath, result, "utf-8");
        console.error(`Output written to: ${outputPath}`);
      } else {
        process.stdout.write(result);
      }
    } catch (err) {
      console.error("Error:", err.message);
      process.exit(1);
    }
  });

program.parse();
