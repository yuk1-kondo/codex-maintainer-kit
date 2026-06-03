import test from "node:test";
import assert from "node:assert/strict";
import { analyzeIssue, analyzePullRequest, generateReleaseNotes } from "../src/maintainerKit.js";

test("analyzeIssue suggests bug label and asks for reproduction", () => {
  const result = analyzeIssue({
    title: "App crashes on startup",
    body: "The app crashes immediately."
  });

  assert.equal(result.kind, "issue-triage");
  assert.ok(result.suggestedLabels.includes("bug"));
  assert.equal(result.hasReproduction, false);
  assert.equal(result.needsMaintainerResponse, true);
});

test("analyzePullRequest highlights missing tests", () => {
  const result = analyzePullRequest({
    title: "feat: add release note generator",
    body: "Adds a new release workflow.",
    files: [{ filename: "src/release.js" }]
  });

  assert.equal(result.kind, "pull-request-review-prep");
  assert.ok(result.focusAreas.includes("missing or updated tests"));
});

test("generateReleaseNotes groups conventional commits", () => {
  const result = generateReleaseNotes([
    { message: "feat: add issue triage" },
    { message: "fix: handle empty issue body" },
    { message: "docs: update README" }
  ]);

  assert.ok(result.sections.Features.includes("feat: add issue triage"));
  assert.ok(result.sections.Fixes.includes("fix: handle empty issue body"));
  assert.ok(result.sections.Documentation.includes("docs: update README"));
});
