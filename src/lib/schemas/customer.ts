import { z } from "zod";

export const customerSchema = z.object({
  customer_name: z.string().min(1, "顧客名は必須です").max(200),
  company_name: z.string().max(200).optional().or(z.literal("")),
  position: z.string().max(100).optional().or(z.literal("")),
  email: z
    .string()
    .email("有効なメールアドレスを入力してください")
    .optional()
    .or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  memo: z.string().max(2000).optional().or(z.literal("")),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
