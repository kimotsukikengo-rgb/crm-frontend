"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { followupSchema, snoozeSchema } from "@/lib/schemas/followup";

export type ActionResult = { error?: string; success?: boolean };

export async function createFollowup(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = followupSchema.safeParse({
    customer_id: formData.get("customer_id"),
    deal_id: formData.get("deal_id") || undefined,
    reason: formData.get("reason"),
    temperature_memo: formData.get("temperature_memo"),
    remind_date: formData.get("remind_date"),
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const { error } = await supabase.from("followup_reminders").insert({
    customer_id: parsed.data.customer_id,
    deal_id: parsed.data.deal_id || null,
    reason: parsed.data.reason,
    temperature_memo: parsed.data.temperature_memo || null,
    remind_date: parsed.data.remind_date,
    user_id: user.id,
  });

  if (error) return { error: "保存に失敗しました" };
  revalidatePath(`/customers/${parsed.data.customer_id}`);
  revalidatePath("/notifications");
  return { success: true };
}

export async function snoozeFollowup(id: string, snoozedUntil: string, customerId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = snoozeSchema.safeParse({ id, snoozed_until: snoozedUntil });
  if (!parsed.success) return { error: "スヌーズ日を選択してください" };

  const { error } = await supabase
    .from("followup_reminders")
    .update({
      status: "スヌーズ",
      snoozed_until: parsed.data.snoozed_until,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "更新に失敗しました" };
  revalidatePath(`/customers/${customerId}`);
  revalidatePath("/notifications");
  return { success: true };
}

export async function completeFollowup(id: string, customerId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const { error } = await supabase
    .from("followup_reminders")
    .update({ status: "完了" })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "更新に失敗しました" };
  revalidatePath(`/customers/${customerId}`);
  revalidatePath("/notifications");
  return { success: true };
}
