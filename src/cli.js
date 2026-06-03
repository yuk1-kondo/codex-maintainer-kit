#!/usr/bin/env node

import { readFile, appendFile } from "node:fs/promises";
import { analyzeIssue, analyzePullRequest, generateReleaseNotes, renderMarkdown } from "./maintainerKit.js";
import { createOpenAISummary } from "./openaiClient.js";

const args = parseArgs(process.argv.slice(2));
const mode = resolveMode(args);

try {
  const result = await run(mode, args);
  const markdown = renderMarkdown(result);
  const enrichedMarkdown = await maybeEnrichWithOpenAI(markdown, args);
  console.log(enrichedMarkdown);
  await writeStepSummary(enrichedMarkdown);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}

async function run(mode, options) {
  if (mode === "triage") {
    const event = await readJson(options.event ?? options["event-path"] ?? process.env.GITHUB_EVENT_PATH);
    return analyzeIssue(event.issue ?? event);
  }

  if (mode === "review") {
    const event = await readJson(options.event ?? options["event-path"] ?? process.env.GITHUB_EVENT_PATH);
    return analyzePullRequest(event.pull_request ?? event);
  }

  if (mode === "release-notes") {
    const payload = await readJson(options.commits ?? options["commits-path"]);
    return generateReleaseNotes(payload.commits ?? payload);
  }

  throw new Error(`Unsupported mode: ${mode}`);
}

function resolveMode(options) {
  const command = options._[0];
  const inputMode = options.mode ?? command ?? "auto";

  if (inputMode !== "auto") {
    return normalizeMode(inputMode);
  }

  const eventName = process.env.GITHUB_EVENT_NAME;
  if (eventName === "issues") {
    return "triage";
  }
  if (eventName === "pull_request") {
    return "review";
  }
  return "triage";
}

function normalizeMode(mode) {
  if (["triage", "issue", "issues"].includes(mode)) {
    return "triage";
  }
  if (["review", "pr", "pull-request"].includes(mode)) {
    return "review";
  }
  if (["release", "release-notes", "notes"].includes(mode)) {
    return "release-notes";
  }
  return mode;
}

async function maybeEnrichWithOpenAI(markdown, options) {
  const openAIEnabled = options.openai || process.env.CMK_ENABLE_OPENAI === "true";
  if (!openAIEnabled || options["no-openai"] || !process.env.OPENAI_API_KEY) {
    return markdown;
  }

  const prompt = [
    "You are helping an open-source maintainer. Improve the following advisory summary while keeping it concise, factual, and non-authoritative.",
    "Do not claim that labels or comments were applied. Keep all suggestions human-reviewable.",
    "",
    markdown
  ].join("\n");

  const modelSummary = await createOpenAISummary({ prompt });
  if (!modelSummary) {
    return markdown;
  }

  return `${markdown}\n\n---\n\n## OpenAI-assisted refinement\n\n${modelSummary}`;
}

async function readJson(path) {
  if (!path) {
    throw new Error("A JSON input path is required. Use --event or --commits.");
  }
  const text = await readFile(path, "utf8");
  return JSON.parse(text);
}

async function writeStepSummary(markdown) {
  if (!process.env.GITHUB_STEP_SUMMARY) {
    return;
  }
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
}

function parseArgs(argv) {
  const parsed = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[index + 1];
      if (!next || next.startsWith("--")) {
        parsed[key] = true;
      } else {
        parsed[key] = next;
        index += 1;
      }
    } else {
      parsed._.push(token);
    }
  }
  return parsed;
}
