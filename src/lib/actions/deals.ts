"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dealSchema } from "@/lib/schemas/deal";

export type ActionResult = { error?: string; success?: boolean };

export async function createDeal(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = dealSchema.safeParse({
    customer_id: formData.get("customer_id"),
    deal_name: formData.get("deal_name"),
    stage: formData.get("stage"),
    amount: formData.get("amount") || undefined,
    probability: formData.get("probability") || undefined,
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const amountNum = parsed.data.amount ? parseInt(parsed.data.amount, 10) : null;
  const probNum = parsed.data.probability ? parseInt(parsed.data.probability, 10) : null;

  const { error } = await supabase.from("deals").insert({
    customer_id: parsed.data.customer_id,
    deal_name: parsed.data.deal_name,
    stage: parsed.data.stage,
    amount: amountNum && !isNaN(amountNum) ? amountNum : null,
    probability: probNum && !isNaN(probNum) ? probNum : null,
    user_id: user.id,
  });

  if (error) return { error: "保存に失敗しました" };
  revalidatePath(`/customers/${parsed.data.customer_id}`);
  revalidatePath("/deals");
  return { success: true };
}

export async function updateDealStage(id: string, stage: string, customerId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const { error } = await supabase
    .from("deals")
    .update({ stage })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "更新に失敗しました" };
  revalidatePath(`/customers/${customerId}`);
  revalidatePath("/deals");
  return { success: true };
}
