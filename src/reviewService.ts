import path from "node:path";

import { collectSqlFiles } from "./files.js";
import { reviewSqlSemantically } from "./semanticReviewer.js";
import { runStaticReview } from "./staticRules.js";
import type { ReviewSnapshot, Severity } from "./types.js";

export async function createReviewSnapshot(input: {
  rootPath: string;
  patterns: string[];
  dialect: string;
}): Promise<ReviewSnapshot> {
  const files = await collectSqlFiles(input.rootPath, input.patterns);
  const results = files.map((file) => {
    const staticIssues = runStaticReview(file.content);
    const semanticReview = reviewSqlSemantically({
      filePath: file.relativePath,
      dialect: input.dialect,
      content: file.content,
      staticIssues,
    });

    return {
      path: file.relativePath,
      content: file.content,
      staticIssues,
      semanticReview,
    };
  }).sort((left, right) => {
    const severityDelta = filePriority(right.staticIssues) - filePriority(left.staticIssues);
    if (severityDelta !== 0) {
      return severityDelta;
    }

    const issueDelta = right.staticIssues.length - left.staticIssues.length;
    if (issueDelta !== 0) {
      return issueDelta;
    }

    return left.path.localeCompare(right.path);
  });

  const severityCounts = results.reduce<Record<Severity, number>>(
    (counts, item) => {
      for (const issue of item.staticIssues) {
        counts[issue.severity] += 1;
      }
      return counts;
    },
    { high: 0, medium: 0, low: 0 },
  );

  return {
    rootPath: path.resolve(input.rootPath),
    dialect: input.dialect,
    generatedAt: new Date().toISOString(),
    fileCount: results.length,
    totalStaticIssues: results.reduce((sum, item) => sum + item.staticIssues.length, 0),
    severityCounts,
    results,
  };
}

function filePriority(issues: { severity: Severity }[]): number {
  if (issues.some((issue) => issue.severity === "high")) {
    return 3;
  }

  if (issues.some((issue) => issue.severity === "medium")) {
    return 2;
  }

  if (issues.some((issue) => issue.severity === "low")) {
    return 1;
  }

  return 0;
}
