"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { interactionSchema } from "@/lib/schemas/interaction";

export type ActionResult = { error?: string; success?: boolean };

export async function createInteraction(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = interactionSchema.safeParse({
    customer_id: formData.get("customer_id"),
    channel: formData.get("channel"),
    summary: formData.get("summary"),
    performed_by: formData.get("performed_by"),
    performed_at: formData.get("performed_at"),
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const { error } = await supabase.from("interactions").insert({
    ...parsed.data,
    user_id: user.id,
  });

  if (error) return { error: "保存に失敗しました" };
  revalidatePath(`/customers/${parsed.data.customer_id}`);
  return { success: true };
}
