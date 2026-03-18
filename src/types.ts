export type Severity = "low" | "medium" | "high";

export interface StaticIssue {
  ruleId: string;
  title: string;
  severity: Severity;
  line: number;
  detail: string;
  suggestion: string;
}

export interface SemanticReview {
  summary: string[];
  findings: string[];
  suggestions: string[];
}

export interface FileReviewResult {
  path: string;
  content: string;
  staticIssues: StaticIssue[];
  semanticReview: SemanticReview;
}

export interface CliOptions {
  rootPath: string;
  patterns: string[];
  dialect: string;
  host: string;
  port: number;
}

export interface AppConfig {
  dialect: string;
}

export interface ReviewSnapshot {
  rootPath: string;
  dialect: string;
  generatedAt: string;
  fileCount: number;
  totalStaticIssues: number;
  severityCounts: Record<Severity, number>;
  results: FileReviewResult[];
}
