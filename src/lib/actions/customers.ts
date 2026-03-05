"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { customerSchema } from "@/lib/schemas/customer";

export type ActionResult = {
  error?: string;
  success?: boolean;
};

export async function createCustomer(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = customerSchema.safeParse({
    customer_name: formData.get("customer_name"),
    company_name: formData.get("company_name"),
    position: formData.get("position"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    memo: formData.get("memo"),
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const data = {
    ...parsed.data,
    company_name: parsed.data.company_name || null,
    position: parsed.data.position || null,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    memo: parsed.data.memo || null,
    user_id: user.id,
  };

  const { error } = await supabase.from("customers").insert(data);

  if (error) return { error: "保存に失敗しました" };
  revalidatePath("/customers");
  return { success: true };
}

export async function updateCustomer(id: string, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const parsed = customerSchema.safeParse({
    customer_name: formData.get("customer_name"),
    company_name: formData.get("company_name"),
    position: formData.get("position"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    memo: formData.get("memo"),
  });

  if (!parsed.success) {
    const firstError = Object.values(parsed.error.flatten().fieldErrors)[0]?.[0];
    return { error: firstError ?? "入力内容を確認してください" };
  }

  const data = {
    ...parsed.data,
    company_name: parsed.data.company_name || null,
    position: parsed.data.position || null,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    memo: parsed.data.memo || null,
  };

  const { error } = await supabase
    .from("customers")
    .update(data)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "更新に失敗しました" };
  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  return { success: true };
}

export async function deleteCustomer(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "認証エラー" };

  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "削除に失敗しました" };
  revalidatePath("/customers");
  return { success: true };
}
