"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { customerIssueSchema } from "@/lib/schemas/customer-issue";

export type ActionResult = { error?: string; success?: boolean };

export async function createCustomerIssue(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = customerIssueSchema.safeParse({
    customer_id: formData.get("customer_id"),
    category: formData.get("category"),
    priority: formData.get("priority"),
    detail_memo: formData.get("detail_memo"),
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const { error } = await supabase.from("customer_issues").insert({
    ...parsed.data,
    detail_memo: parsed.data.detail_memo || null,
    user_id: user.id,
  });

  if (error) return { error: "保存に失敗しました" };
  revalidatePath(`/customers/${parsed.data.customer_id}`);
  return { success: true };
}

export async function resolveCustomerIssue(id: string, customerId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const { error } = await supabase
    .from("customer_issues")
    .update({ resolved_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "更新に失敗しました" };
  revalidatePath(`/customers/${customerId}`);
  return { success: true };
}
