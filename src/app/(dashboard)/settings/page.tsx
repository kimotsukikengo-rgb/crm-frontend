import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id ?? "")
    .single();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">設定</h1>
        <p className="text-muted-foreground text-sm">プロフィール情報を管理します</p>
      </div>
      <SettingsForm
        email={user?.email ?? ""}
        displayName={profile?.display_name ?? ""}
      />
    </div>
  );
}
