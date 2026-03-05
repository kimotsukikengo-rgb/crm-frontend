"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckSquare,
  Handshake,
  Clock,
  AlarmClock,
  Check,
  X,
  CheckCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FOLLOWUP_REASONS } from "@/lib/constants";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import {
  markNotificationRead,
  markAllNotificationsRead,
  dismissNotification,
} from "@/lib/actions/notifications";
import { completeFollowup, snoozeFollowup } from "@/lib/actions/followups";
import { toast } from "sonner";
import { SnoozeDialog } from "@/components/followups/snooze-dialog";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  reference_id: string | null;
  reference_table: string | null;
  metadata: Record<string, string> | null;
  status: string;
  created_at: string;
};

type FollowupWithCustomer = {
  id: string;
  customer_id: string;
  reason: string;
  temperature_memo: string | null;
  remind_date: string;
  status: string;
  snoozed_until: string | null;
  customers: { id: string; customer_name: string; company_name: string | null } | null;
};

const typeIcons: Record<string, React.ElementType> = {
  task_deadline: CheckSquare,
  deal_appointment: Handshake,
  followup_reminder: Clock,
  deal_stage_change: Handshake,
  general: Bell,
};

export function NotificationList({
  notifications,
  waitingFollowups,
  snoozedFollowups,
}: {
  notifications: Notification[];
  waitingFollowups: FollowupWithCustomer[];
  snoozedFollowups: FollowupWithCustomer[];
}) {
  const [snoozeTarget, setSnoozeTarget] = useState<FollowupWithCustomer | null>(null);

  const unreadNotifications = notifications.filter((n) => n.status === "unread");

  async function handleMarkRead(id: string) {
    await markNotificationRead(id);
  }

  async function handleMarkAllRead() {
    const result = await markAllNotificationsRead();
    if (result.error) toast.error(result.error);
    else toast.success("全て既読にしました");
  }

  async function handleDismiss(id: string) {
    await dismissNotification(id);
  }

  async function handleCompleteFollowup(followup: FollowupWithCustomer) {
    const result = await completeFollowup(followup.id, followup.customer_id);
    if (result.error) toast.error(result.error);
    else toast.success("フォローアップを完了しました");
  }

  async function handleSnooze(id: string, date: string, customerId: string) {
    const result = await snoozeFollowup(id, date, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("スヌーズしました");
    setSnoozeTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Unread Notifications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4" />
            未読通知
            {unreadNotifications.length > 0 && (
              <Badge>{unreadNotifications.length}</Badge>
            )}
          </CardTitle>
          {unreadNotifications.length > 0 && (
            <Button size="sm" variant="ghost" onClick={handleMarkAllRead}>
              <CheckCheck className="mr-1 h-3 w-3" />
              全て既読
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {unreadNotifications.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              未読の通知はありません
            </p>
          ) : (
            <div className="space-y-2">
              {unreadNotifications.map((n) => {
                const Icon = typeIcons[n.type] ?? Bell;
                return (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 rounded-md border p-3 bg-primary/5"
                  >
                    <Icon className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-sm text-muted-foreground">{n.body}</p>
                      {n.metadata?.recommended_action && (
                        <p className="text-xs text-primary mt-1">
                          推奨: {n.metadata.recommended_action}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatRelativeTime(n.created_at)}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      {n.reference_id && n.reference_table === "customers" && (
                        <Button size="sm" variant="ghost" asChild>
                          <Link href={`/customers/${n.reference_id}`}>詳細</Link>
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => handleMarkRead(n.id)}
                        title="既読にする"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => handleDismiss(n.id)}
                        title="非表示"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Waiting Followups */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4" />
            待機中リマインド
            {waitingFollowups.length > 0 && (
              <Badge variant="secondary">{waitingFollowups.length}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {waitingFollowups.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              待機中のリマインドはありません
            </p>
          ) : (
            <div className="space-y-2">
              {waitingFollowups.map((f) => {
                const reasonInfo = FOLLOWUP_REASONS.find((r) => r.value === f.reason);
                return (
                  <div key={f.id} className="flex items-start gap-3 rounded-md border p-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Link
                          href={`/customers/${f.customer_id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {f.customers?.customer_name}
                        </Link>
                        <Badge variant="outline">{reasonInfo?.label}</Badge>
                      </div>
                      {f.temperature_memo && (
                        <p className="text-sm text-muted-foreground">{f.temperature_memo}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        リマインド: {formatDate(f.remind_date)}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSnoozeTarget(f)}
                        title="スヌーズ"
                      >
                        <AlarmClock className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCompleteFollowup(f)}
                        title="完了"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Snoozed Followups */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <AlarmClock className="h-4 w-4" />
            スヌーズ中
            {snoozedFollowups.length > 0 && (
              <Badge variant="secondary">{snoozedFollowups.length}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {snoozedFollowups.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              スヌーズ中のリマインドはありません
            </p>
          ) : (
            <div className="space-y-2">
              {snoozedFollowups.map((f) => {
                const reasonInfo = FOLLOWUP_REASONS.find((r) => r.value === f.reason);
                return (
                  <div key={f.id} className="flex items-start gap-3 rounded-md border p-3 opacity-75">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Link
                          href={`/customers/${f.customer_id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {f.customers?.customer_name}
                        </Link>
                        <Badge variant="outline">{reasonInfo?.label}</Badge>
                        <Badge variant="secondary">
                          {formatDate(f.snoozed_until!)}まで
                        </Badge>
                      </div>
                      {f.temperature_memo && (
                        <p className="text-sm text-muted-foreground">{f.temperature_memo}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCompleteFollowup(f)}
                      title="完了"
                    >
                      <Check className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Read notifications (collapsed) */}
      {notifications.filter((n) => n.status === "read").length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">既読の通知</h3>
            {notifications
              .filter((n) => n.status === "read")
              .slice(0, 10)
              .map((n) => {
                const Icon = typeIcons[n.type] ?? Bell;
                return (
                  <div key={n.id} className="flex items-start gap-3 rounded-md p-3 opacity-60">
                    <Icon className="h-4 w-4 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{n.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(n.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </>
      )}

      {snoozeTarget && (
        <SnoozeDialog
          open={!!snoozeTarget}
          onOpenChange={(open) => !open && setSnoozeTarget(null)}
          onSnooze={(date) =>
            handleSnooze(snoozeTarget.id, date, snoozeTarget.customer_id)
          }
        />
      )}
    </div>
  );
}
