import { z } from "zod";

const issueCategories = [
  "集客", "採用", "DX", "コスト削減", "業務効率化", "マーケティング", "その他",
] as const;
const priorityLevels = ["高", "中", "低"] as const;

export const customerIssueSchema = z.object({
  customer_id: z.string().uuid(),
  category: z.enum(issueCategories, { error: "カテゴリを選択してください" }),
  priority: z.enum(priorityLevels),
  detail_memo: z.string().max(2000).optional().or(z.literal("")),
});

export type CustomerIssueFormValues = z.infer<typeof customerIssueSchema>;
