import { z } from "zod";

const channels = [
  "メール", "電話", "MTG", "SNS", "チャット", "その他",
] as const;

export const interactionSchema = z.object({
  customer_id: z.string().uuid(),
  channel: z.enum(channels, { error: "チャネルを選択してください" }),
  summary: z.string().min(1, "内容を入力してください").max(2000),
  performed_by: z.string().min(1, "実施者を入力してください").max(200),
  performed_at: z.string().min(1, "実施日時を入力してください"),
});

export type InteractionFormValues = z.infer<typeof interactionSchema>;
