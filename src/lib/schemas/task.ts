import { z } from "zod";

export const taskSchema = z.object({
  customer_id: z.string().uuid("顧客を選択してください"),
  deal_id: z.string().uuid().optional().or(z.literal("")),
  content: z.string().min(1, "タスク内容は必須です").max(1000),
  due_date: z.string().min(1, "期限は必須です"),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
