import type { SemanticReview, StaticIssue } from "./types.js";

interface SemanticInput {
  filePath: string;
  dialect: string;
  content: string;
  staticIssues: StaticIssue[];
}

export function reviewSqlSemantically(input: SemanticInput): SemanticReview {
  const text = input.content;
  const normalized = text.toLowerCase();
  const findings: string[] = [];
  const suggestions: string[] = [];

  const statementCount = countMatches(normalized, /;/g) || estimateStatements(normalized);
  const joinCount = countMatches(normalized, /\bjoin\b/g);
  const subqueryCount = countMatches(normalized, /\(\s*select\b/g);
  const cteCount = countMatches(normalized, /\bwith\s+[a-z0-9_[\]."]+\s+as\s*\(/g);
  const unionCount = countMatches(normalized, /\bunion\b/g);
  const tempTableCount = countMatches(normalized, /#[a-z0-9_]+/g);
  const transactionCount = countMatches(normalized, /\bbegin\s+tran|\bbegin\s+transaction|\bcommit\b|\brollback\b/g);
  const hasDynamicSql = /\bexec(?:ute)?\b[\s\S]{0,80}\b(@|sp_executesql\b)/i.test(text);
  const hasSelectStar = /\bselect\s+\*/i.test(text);
  const hasDelete = /\bdelete\s+from\b/i.test(text);
  const hasUpdate = /\bupdate\b/i.test(text);
  const hasInsertSelect = /\binsert\s+into\b[\s\S]{0,120}\bselect\b/i.test(text);
  const hasOrderBy = /\border\s+by\b/i.test(text);
  const hasTopWithoutOrder = /\bselect\s+top\s+\d+\b/i.test(text) && !hasOrderBy;

  if (joinCount >= 4) {
    findings.push(`Câu query có ${joinCount} JOIN; nên xem lại kế hoạch thực thi và index trên các cột join.`);
  }

  if (subqueryCount >= 2) {
    findings.push(`Phát hiện ${subqueryCount} subquery; nên kiểm tra khả năng chuyển sang CTE hoặc join để dễ đọc và tối ưu hơn.`);
  }

  if (cteCount >= 2) {
    findings.push(`Script dùng ${cteCount} CTE; nên kiểm tra tên CTE đã diễn đạt rõ nghĩa nghiệp vụ hay chưa.`);
  }

  if (unionCount > 0 && !/\bunion\s+all\b/i.test(text)) {
    findings.push("Có sử dụng UNION; thao tác loại trùng lặp có thể phát sinh chi phí sort hoặc hash không cần thiết.");
    suggestions.push("Nếu nghiệp vụ cho phép, hãy cân nhắc đổi sang UNION ALL.");
  }

  if (tempTableCount > 0) {
    findings.push(`Phát hiện ${tempTableCount} temp table; nên xem lại index tạm thời và chi phí I/O nếu script xử lý dữ liệu lớn.`);
  }

  if ((hasDelete || hasUpdate) && transactionCount === 0) {
    findings.push("Script có thao tác ghi dữ liệu nhưng chưa thấy dấu hiệu transaction bảo vệ.");
    suggestions.push("Nên cân nhắc thêm BEGIN TRAN, COMMIT và ROLLBACK cho các script chỉnh sửa dữ liệu quan trọng.");
  }

  if (hasDynamicSql) {
    findings.push("Phát hiện dynamic SQL; cần kiểm tra nguy cơ SQL injection, xử lý escape chuỗi và khả năng cache execution plan.");
    suggestions.push("Ưu tiên parameter hóa và ghi rõ lý do nghiệp vụ khi dùng dynamic SQL.");
  }

  if (hasInsertSelect && !/\bcolumn\s+list\b/i.test(text)) {
    suggestions.push("Với INSERT ... SELECT, nên chỉ rõ danh sách cột đích để tránh lỗi khi schema thay đổi.");
  }

  if (hasTopWithoutOrder) {
    findings.push("Có SELECT TOP nhưng không thấy ORDER BY; kết quả có thể không ổn định giữa các lần chạy.");
  }

  if (!/--|\/\*/.test(text) && statementCount >= 4) {
    suggestions.push("Script khá dài nhưng chưa có comment mô tả các khối logic; nên thêm ghi chú ngắn ở các đoạn biến đổi dữ liệu quan trọng.");
  }

  if (hasSelectStar) {
    suggestions.push("Thay vì SELECT *, nên chỉ định danh sách cột rõ ràng để giảm coupling và dễ review khi schema thay đổi.");
  }

  if (input.staticIssues.length >= 4) {
    findings.push(`Static scan đã phát hiện ${input.staticIssues.length} vấn đề; file này nên được ưu tiên review tay trước khi merge.`);
  }

  const summary = [
    `Dialect đang dùng: ${input.dialect}`,
    `Số câu lệnh ước tính: ${statementCount}`,
    `JOIN: ${joinCount} | Subquery: ${subqueryCount} | CTE: ${cteCount} | Temp table: ${tempTableCount}`,
  ];

  if (findings.length === 0) {
    findings.push("Chưa thấy dấu hiệu rủi ro cấu trúc lớn theo heuristic; tuy nhiên vẫn nên đối chiếu execution plan với các query quan trọng.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Nên bổ sung test case cho input biên, dữ liệu rỗng và khối lượng dữ liệu lớn.");
  }

  return {
    summary,
    findings,
    suggestions: unique(suggestions),
  };
}

function countMatches(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0;
}

function estimateStatements(text: string): number {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^(select|insert|update|delete|merge|with|create|alter|drop|exec|execute)\b/i.test(line)).length;
}

function unique(items: string[]): string[] {
  return [...new Set(items)];
}
