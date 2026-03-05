import { z } from "zod";

const followupReasons = [
  "検討中", "時期未定", "予算待ち", "担当者不在", "情報収集中", "その他",
] as const;

export const followupSchema = z.object({
  customer_id: z.string().uuid(),
  deal_id: z.string().uuid().optional().or(z.literal("")),
  reason: z.enum(followupReasons, { error: "フォロー理由を選択してください" }),
  temperature_memo: z.string().max(1000).optional().or(z.literal("")),
  remind_date: z.string().min(1, "リマインド日は必須です"),
});

export const snoozeSchema = z.object({
  id: z.string().uuid(),
  snoozed_until: z.string().min(1, "スヌーズ日を選択してください"),
});

export type FollowupFormValues = z.infer<typeof followupSchema>;
