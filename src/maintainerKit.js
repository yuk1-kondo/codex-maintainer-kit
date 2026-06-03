const DEFAULT_LABEL_KEYWORDS = {
  bug: ["bug", "crash", "error", "failed", "failure", "exception", "不具合", "落ちる", "例外", "失敗"],
  docs: ["docs", "readme", "documentation", "typo", "ドキュメント", "説明", "誤字"],
  enhancement: ["feature", "request", "enhancement", "proposal", "機能", "提案", "追加"],
  security: ["security", "vulnerability", "xss", "csrf", "leak", "token", "脆弱", "漏洩"]
};

const REPRODUCTION_KEYWORDS = [
  "steps",
  "reproduction",
  "reproduce",
  "expected",
  "actual",
  "environment",
  "再現",
  "手順",
  "期待",
  "実際",
  "環境"
];

export function analyzeIssue(issue) {
  const title = issue?.title ?? "";
  const body = issue?.body ?? "";
  const text = `${title}\n${body}`.toLowerCase();
  const suggestedLabels = Object.entries(DEFAULT_LABEL_KEYWORDS)
    .filter(([, keywords]) => keywords.some((keyword) => text.includes(keyword.toLowerCase())))
    .map(([label]) => label);

  if (suggestedLabels.length === 0) {
    suggestedLabels.push("needs-triage");
  }

  const hasReproduction = REPRODUCTION_KEYWORDS.some((keyword) => text.includes(keyword.toLowerCase())) && body.length > 120;
  const needsMaintainerResponse = suggestedLabels.includes("bug") && !hasReproduction;
  const priority = suggestedLabels.includes("security") ? "high" : needsMaintainerResponse ? "medium" : "normal";

  return {
    kind: "issue-triage",
    title,
    suggestedLabels: unique(suggestedLabels),
    hasReproduction,
    needsMaintainerResponse,
    priority,
    checklist: buildIssueChecklist({ hasReproduction, suggestedLabels }),
    draftComment: buildIssueComment({ hasReproduction, suggestedLabels })
  };
}

export function analyzePullRequest(pullRequest) {
  const title = pullRequest?.title ?? "";
  const body = pullRequest?.body ?? "";
  const files = pullRequest?.files ?? [];
  const changedFiles = files.map((file) => typeof file === "string" ? file : file.filename).filter(Boolean);
  const lowerText = `${title}\n${body}\n${changedFiles.join("\n")}`.toLowerCase();
  const focusAreas = [];

  if (lowerText.includes("auth") || lowerText.includes("token") || lowerText.includes("security")) {
    focusAreas.push("security");
  }
  if (changedFiles.some((file) => file.includes("test") || file.includes("spec"))) {
    focusAreas.push("test coverage");
  } else {
    focusAreas.push("missing or updated tests");
  }
  if (changedFiles.some((file) => file.endsWith(".md") || file.includes("docs/"))) {
    focusAreas.push("documentation accuracy");
  }
  if (lowerText.includes("breaking") || lowerText.includes("migration")) {
    focusAreas.push("backward compatibility");
  }

  return {
    kind: "pull-request-review-prep",
    title,
    changedFiles,
    focusAreas: unique(focusAreas),
    checklist: [
      "Confirm the change matches the linked issue or stated motivation.",
      "Check edge cases and failure behavior.",
      "Verify tests cover the changed behavior.",
      "Confirm documentation or migration notes are updated when needed."
    ],
    draftSummary: buildPullRequestSummary({ title, body, changedFiles, focusAreas: unique(focusAreas) })
  };
}

export function generateReleaseNotes(commits) {
  const sections = {
    "Breaking Changes": [],
    Features: [],
    Fixes: [],
    Documentation: [],
    Maintenance: []
  };

  for (const commit of commits ?? []) {
    const message = typeof commit === "string" ? commit : commit.message ?? "";
    const normalized = message.toLowerCase();
    if (normalized.includes("breaking") || normalized.includes("!")) {
      sections["Breaking Changes"].push(message);
    } else if (normalized.startsWith("feat") || normalized.includes("feature")) {
      sections.Features.push(message);
    } else if (normalized.startsWith("fix") || normalized.includes("bug")) {
      sections.Fixes.push(message);
    } else if (normalized.startsWith("docs") || normalized.includes("readme")) {
      sections.Documentation.push(message);
    } else {
      sections.Maintenance.push(message);
    }
  }

  return {
    kind: "release-notes",
    sections,
    markdown: renderReleaseNotes(sections)
  };
}

export function renderMarkdown(result) {
  if (result.kind === "issue-triage") {
    return [
      `## Issue triage: ${result.title}`,
      "",
      `- Priority: ${result.priority}`,
      `- Suggested labels: ${result.suggestedLabels.join(", ")}`,
      `- Reproduction details present: ${result.hasReproduction ? "yes" : "no"}`,
      "",
      "### Maintainer checklist",
      ...result.checklist.map((item) => `- [ ] ${item}`),
      "",
      "### Draft response",
      result.draftComment
    ].join("\n");
  }

  if (result.kind === "pull-request-review-prep") {
    return [
      `## PR review prep: ${result.title}`,
      "",
      `- Changed files: ${result.changedFiles.length}`,
      `- Focus areas: ${result.focusAreas.join(", ")}`,
      "",
      "### Review checklist",
      ...result.checklist.map((item) => `- [ ] ${item}`),
      "",
      "### Draft summary",
      result.draftSummary
    ].join("\n");
  }

  if (result.kind === "release-notes") {
    return result.markdown;
  }

  return JSON.stringify(result, null, 2);
}

function buildIssueChecklist({ hasReproduction, suggestedLabels }) {
  const checklist = ["Confirm labels match project policy."];
  if (!hasReproduction) {
    checklist.push("Ask for minimal reproduction steps, expected result, and actual result.");
  }
  if (suggestedLabels.includes("security")) {
    checklist.push("Move sensitive details to the private security process if needed.");
  }
  checklist.push("Check for duplicate issues before assigning work.");
  return checklist;
}

function buildIssueComment({ hasReproduction, suggestedLabels }) {
  if (suggestedLabels.includes("security")) {
    return "Thanks for the report. This may involve security-sensitive details, so a maintainer should review whether it belongs in the private security process before further public discussion.";
  }

  if (!hasReproduction) {
    return "Thanks for opening this. Could you add minimal reproduction steps, the expected result, the actual result, and your environment? That will help maintainers verify and prioritize the issue.";
  }

  return "Thanks for the detailed report. The next maintainer step is to confirm labels, check for duplicates, and decide whether this is ready for implementation.";
}

function buildPullRequestSummary({ title, body, changedFiles, focusAreas }) {
  const bodySummary = body ? body.split("\n").find((line) => line.trim().length > 0) : "No PR description was provided.";
  return `This PR appears to address "${title}". ${bodySummary} It changes ${changedFiles.length} file(s). Suggested review focus: ${focusAreas.join(", ")}.`;
}

function renderReleaseNotes(sections) {
  const lines = ["## Release notes", ""];
  for (const [section, messages] of Object.entries(sections)) {
    if (messages.length === 0) {
      continue;
    }
    lines.push(`### ${section}`, "");
    lines.push(...messages.map((message) => `- ${message}`), "");
  }
  return lines.join("\n").trimEnd();
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}
