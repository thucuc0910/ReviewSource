import type { StaticIssue } from "./types.js";

interface Rule {
  ruleId: string;
  title: string;
  severity: StaticIssue["severity"];
  pattern: RegExp;
  detail: string;
  suggestion: string;
}

const rules: Rule[] = [
  {
    ruleId: "select-star",
    title: "Tránh dùng SELECT *",
    severity: "medium",
    pattern: /\bselect\s+\*/i,
    detail: "SELECT * làm tăng nguy cơ lấy thừa cột, ảnh hưởng hiệu năng và dễ làm vỡ contract dữ liệu.",
    suggestion: "Hãy chỉ định rõ danh sách cột cần sử dụng.",
  },
  {
    ruleId: "delete-without-where",
    title: "DELETE thiếu WHERE",
    severity: "high",
    pattern: /\bdelete\s+from\s+[\w.[\]]+(?![\s\S]{0,120}\bwhere\b)/i,
    detail: "Lệnh DELETE không thấy điều kiện WHERE trong phạm vi gần nhất.",
    suggestion: "Cần bổ sung WHERE, transaction bảo vệ, hoặc ghi chú rõ nếu đây là thao tác xóa toàn bộ có chủ đích.",
  },
  {
    ruleId: "update-without-where",
    title: "UPDATE thiếu WHERE",
    severity: "high",
    pattern: /\bupdate\s+[\w.[\]]+\s+set\b(?![\s\S]{0,160}\bwhere\b)/i,
    detail: "Lệnh UPDATE có thể cập nhật toàn bộ bảng nếu thiếu WHERE.",
    suggestion: "Cần bổ sung WHERE và cân nhắc transaction để rollback an toàn.",
  },
  {
    ruleId: "nolock",
    title: "NOLOCK có thể gây dirty read",
    severity: "medium",
    pattern: /\bwith\s*\(\s*nolock\s*\)/i,
    detail: "NOLOCK có thể đọc dữ liệu chưa commit hoặc bỏ sót dòng.",
    suggestion: "Chỉ nên giữ lại khi đã chấp nhận dirty read và mô tả rõ lý do nghiệp vụ.",
  },
  {
    ruleId: "leading-wildcard-like",
    title: "LIKE bắt đầu bằng ký tự %",
    severity: "medium",
    pattern: /\blike\s+N?'%/i,
    detail: "LIKE với ký tự % ở đầu thường không tận dụng được index.",
    suggestion: "Cân nhắc full-text search, khóa tìm kiếm khác, hoặc tiền xử lý dữ liệu.",
  },
  {
    ruleId: "order-by-position",
    title: "ORDER BY theo vị trí cột",
    severity: "low",
    pattern: /\border\s+by\s+\d+\b/i,
    detail: "ORDER BY theo vị trí cột dễ gây lỗi khi thay đổi SELECT list.",
    suggestion: "Hãy dùng tên cột rõ ràng trong ORDER BY.",
  },
  {
    ruleId: "function-in-where",
    title: "Dùng hàm trong điều kiện lọc",
    severity: "medium",
    pattern: /\bwhere\b[\s\S]{0,200}\b(lower|upper|trim|ltrim|rtrim|substring|convert|cast)\s*\(/i,
    detail: "Hàm xử lý trên cột lọc có thể làm giảm khả năng sử dụng index.",
    suggestion: "Cân nhắc chuẩn hóa dữ liệu trước, thêm computed column, hoặc viết lại predicate.",
  },
];

export function runStaticReview(content: string): StaticIssue[] {
  const issues: StaticIssue[] = [];
  const lines = content.split(/\r?\n/);

  for (const rule of rules) {
    const match = rule.pattern.exec(content);
    if (!match || match.index === undefined) {
      continue;
    }

    const line = locateLine(lines, match.index);
    issues.push({
      ruleId: rule.ruleId,
      title: rule.title,
      severity: rule.severity,
      line,
      detail: rule.detail,
      suggestion: rule.suggestion,
    });
  }

  return issues.sort((a, b) => severityRank(b.severity) - severityRank(a.severity) || a.line - b.line);
}

function locateLine(lines: string[], charIndex: number): number {
  let consumed = 0;
  for (let i = 0; i < lines.length; i += 1) {
    consumed += lines[i].length + 1;
    if (consumed > charIndex) {
      return i + 1;
    }
  }
  return 1;
}

function severityRank(severity: StaticIssue["severity"]): number {
  switch (severity) {
    case "high":
      return 3;
    case "medium":
      return 2;
    default:
      return 1;
  }
}
