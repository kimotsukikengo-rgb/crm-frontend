"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { taskSchema } from "@/lib/schemas/task";

export type ActionResult = { error?: string; success?: boolean };

export async function createTask(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = taskSchema.safeParse({
    customer_id: formData.get("customer_id"),
    deal_id: formData.get("deal_id") || undefined,
    content: formData.get("content"),
    due_date: formData.get("due_date"),
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const { error } = await supabase.from("tasks").insert({
    customer_id: parsed.data.customer_id,
    deal_id: parsed.data.deal_id || null,
    content: parsed.data.content,
    due_date: parsed.data.due_date,
    user_id: user.id,
  });

  if (error) return { error: "保存に失敗しました" };
  revalidatePath(`/customers/${parsed.data.customer_id}`);
  revalidatePath("/tasks");
  return { success: true };
}

export async function toggleTaskStatus(id: string, customerId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const { data: task } = await supabase
    .from("tasks")
    .select("status")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!task) return { error: "タスクが見つかりません" };

  const newStatus = task.status === "未対応" ? "完了" : "未対応";
  const { error } = await supabase
    .from("tasks")
    .update({ status: newStatus })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "更新に失敗しました" };
  revalidatePath(`/customers/${customerId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true };
}
