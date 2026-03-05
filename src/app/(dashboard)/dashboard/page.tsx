import Link from "next/link";
import {
  CheckSquare,
  Clock,
  Handshake,
  Bell,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, isOverdue, cn } from "@/lib/utils";
import { INTERACTION_CHANNELS } from "@/lib/constants";

export default async function DashboardPage() {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  const [
    pendingTasksRes,
    waitingFollowupsRes,
    activeDealsRes,
    unreadNotificationsRes,
    recentInteractionsRes,
    overdueTasksRes,
  ] = await Promise.all([
    supabase
      .from("tasks")
      .select("*, customers(customer_name)")
      .eq("status", "未対応")
      .lte("due_date", today)
      .order("due_date", { ascending: true }),
    supabase
      .from("followup_reminders")
      .select("*, customers(customer_name)")
      .eq("status", "待機")
      .lte("remind_date", today),
    supabase
      .from("deals")
      .select("id")
      .not("stage", "in", '("受注","失注","停止")'),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("status", "unread"),
    supabase
      .from("interactions")
      .select("*, customers(customer_name)")
      .order("performed_at", { ascending: false })
      .limit(5),
    supabase
      .from("tasks")
      .select("*, customers(customer_name)")
      .eq("status", "未対応")
      .lt("due_date", today)
      .order("due_date", { ascending: true })
      .limit(5),
  ]);

  const pendingTasks = pendingTasksRes.data ?? [];
  const waitingFollowups = waitingFollowupsRes.data ?? [];
  const activeDealCount = activeDealsRes.data?.length ?? 0;
  const unreadCount = unreadNotificationsRes.count ?? 0;
  const recentInteractions = recentInteractionsRes.data ?? [];
  const overdueTasks = overdueTasksRes.data ?? [];

  const summaryCards = [
    {
      title: "今日のタスク",
      value: pendingTasks.length,
      icon: CheckSquare,
      href: "/tasks",
      color: "text-blue-600",
    },
    {
      title: "待機中リマインド",
      value: waitingFollowups.length,
      icon: Clock,
      href: "/notifications",
      color: "text-amber-600",
    },
    {
      title: "アクティブ商談",
      value: activeDealCount,
      icon: Handshake,
      href: "/deals",
      color: "text-green-600",
    },
    {
      title: "未読通知",
      value: unreadCount,
      icon: Bell,
      href: "/notifications",
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <p className="text-muted-foreground text-sm">今日のアクションを確認しましょう</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <Link key={card.title} href={card.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4 flex items-center gap-4">
                <div className={cn("p-2 rounded-md bg-muted", card.color)}>
                  <card.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.title}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overdue Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              期限超過タスク
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/tasks">
                全て見る <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {overdueTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                期限超過のタスクはありません
              </p>
            ) : (
              <div className="space-y-2">
                {overdueTasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-3 rounded-md border p-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{task.content}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {(task.customers as { customer_name: string } | null)?.customer_name}
                        </span>
                        <span className="text-xs text-destructive font-medium">
                          期限: {formatDate(task.due_date)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">最近のやり取り</CardTitle>
          </CardHeader>
          <CardContent>
            {recentInteractions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                やり取り履歴がありません
              </p>
            ) : (
              <div className="space-y-2">
                {recentInteractions.map((interaction) => {
                  const channelInfo = INTERACTION_CHANNELS.find(
                    (c) => c.value === interaction.channel
                  );
                  return (
                    <div key={interaction.id} className="flex items-start gap-3 rounded-md border p-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Link
                            href={`/customers/${interaction.customer_id}`}
                            className="text-sm font-medium hover:underline"
                          >
                            {(interaction.customers as { customer_name: string } | null)?.customer_name}
                          </Link>
                          <Badge variant="outline" className="text-xs">
                            {channelInfo?.label ?? interaction.channel}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {interaction.summary}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatDate(interaction.performed_at)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
