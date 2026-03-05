import { z } from "zod";

const dealStages = [
  "初回", "提案", "交渉", "受注", "失注", "停止",
] as const;

export const dealSchema = z.object({
  customer_id: z.string().uuid("顧客を選択してください"),
  deal_name: z.string().min(1, "商談名は必須です").max(200),
  stage: z.enum(dealStages),
  amount: z.string().optional().or(z.literal("")),
  probability: z.string().optional().or(z.literal("")),
});

export const dealStageSchema = z.object({
  id: z.string().uuid(),
  stage: z.enum(dealStages),
});

export type DealFormValues = z.infer<typeof dealSchema>;
