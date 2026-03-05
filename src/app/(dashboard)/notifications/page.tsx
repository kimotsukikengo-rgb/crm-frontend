import { createClient } from "@/lib/supabase/server";
import { NotificationList } from "@/components/notifications/notification-list";

export default async function NotificationsPage() {
  const supabase = await createClient();

  const today = new Date().toISOString().split("T")[0];

  const [notificationsRes, waitingFollowupsRes, snoozedFollowupsRes] = await Promise.all([
    supabase
      .from("notifications")
      .select("*")
      .neq("status", "dismissed")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("followup_reminders")
      .select("*, customers(id, customer_name, company_name)")
      .eq("status", "待機")
      .lte("remind_date", today)
      .order("remind_date", { ascending: true }),
    supabase
      .from("followup_reminders")
      .select("*, customers(id, customer_name, company_name)")
      .eq("status", "スヌーズ")
      .order("snoozed_until", { ascending: true }),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">通知</h1>
        <p className="text-muted-foreground text-sm">通知とリマインドを確認します</p>
      </div>
      <NotificationList
        notifications={notificationsRes.data ?? []}
        waitingFollowups={waitingFollowupsRes.data ?? []}
        snoozedFollowups={snoozedFollowupsRes.data ?? []}
      />
    </div>
  );
}
