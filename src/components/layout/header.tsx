import { createClient } from "@/lib/supabase/server";
import { MobileNav } from "./mobile-nav";
import { NotificationBell } from "./notification-bell";
import { UserMenu } from "./user-menu";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let unreadCount = 0;
  if (user) {
    const { count } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("status", "unread");
    unreadCount = count ?? 0;
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b bg-card px-4 md:px-6">
      <MobileNav />
      <div className="flex-1" />
      {user && (
        <div className="flex items-center gap-2">
          <NotificationBell userId={user.id} initialCount={unreadCount} />
          <UserMenu email={user.email ?? ""} />
        </div>
      )}
    </header>
  );
}
