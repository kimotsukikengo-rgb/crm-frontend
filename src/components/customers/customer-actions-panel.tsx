"use client";

import { useState } from "react";
import { Plus, Check, Clock, AlarmClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FOLLOWUP_REASONS } from "@/lib/constants";
import { formatDate, isOverdue, cn } from "@/lib/utils";
import { toggleTaskStatus } from "@/lib/actions/tasks";
import { completeFollowup, snoozeFollowup } from "@/lib/actions/followups";
import { toast } from "sonner";
import { TaskForm } from "@/components/tasks/task-form";
import { FollowupForm } from "@/components/followups/followup-form";
import { SnoozeDialog } from "@/components/followups/snooze-dialog";

type Task = {
  id: string;
  customer_id: string;
  deal_id: string | null;
  content: string;
  due_date: string;
  status: string;
};

type Followup = {
  id: string;
  customer_id: string;
  deal_id: string | null;
  reason: string;
  temperature_memo: string | null;
  remind_date: string;
  status: string;
  snoozed_until: string | null;
};

export function CustomerActionsPanel({
  tasks,
  followups,
  customerId,
  deals,
}: {
  tasks: Task[];
  followups: Followup[];
  customerId: string;
  deals: { id: string; deal_name: string }[];
}) {
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [followupFormOpen, setFollowupFormOpen] = useState(false);
  const [snoozeTarget, setSnoozeTarget] = useState<Followup | null>(null);

  const pendingTasks = tasks.filter((t) => t.status === "未対応");
  const activeFollowups = followups.filter((f) => f.status !== "完了");

  async function handleToggleTask(id: string) {
    const result = await toggleTaskStatus(id, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("タスクを更新しました");
  }

  async function handleCompleteFollowup(id: string) {
    const result = await completeFollowup(id, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("フォローアップを完了しました");
  }

  async function handleSnooze(id: string, date: string) {
    const result = await snoozeFollowup(id, date, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("スヌーズしました");
    setSnoozeTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Tasks Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">タスク</h3>
          <Button size="sm" onClick={() => setTaskFormOpen(true)}>
            <Plus className="mr-1 h-3 w-3" />
            タスク追加
          </Button>
        </div>
        {pendingTasks.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            未対応のタスクはありません
          </p>
        ) : (
          <div className="space-y-2">
            {pendingTasks.map((task) => (
              <Card key={task.id}>
                <CardContent className="p-3 flex items-start gap-3">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 shrink-0 mt-0.5"
                    onClick={() => handleToggleTask(task.id)}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{task.content}</p>
                    <p
                      className={cn(
                        "text-xs mt-0.5",
                        isOverdue(task.due_date)
                          ? "text-destructive font-medium"
                          : "text-muted-foreground"
                      )}
                    >
                      期限: {formatDate(task.due_date)}
                      {isOverdue(task.due_date) && " (期限超過)"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Followup Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">フォローアップ</h3>
          <Button size="sm" onClick={() => setFollowupFormOpen(true)}>
            <Plus className="mr-1 h-3 w-3" />
            フォローアップ追加
          </Button>
        </div>
        {activeFollowups.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            アクティブなフォローアップはありません
          </p>
        ) : (
          <div className="space-y-2">
            {activeFollowups.map((followup) => {
              const reasonInfo = FOLLOWUP_REASONS.find((r) => r.value === followup.reason);
              return (
                <Card key={followup.id}>
                  <CardContent className="p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{reasonInfo?.label ?? followup.reason}</Badge>
                        {followup.status === "スヌーズ" && (
                          <Badge variant="secondary">
                            <AlarmClock className="mr-1 h-3 w-3" />
                            {formatDate(followup.snoozed_until!)}まで
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSnoozeTarget(followup)}
                          title="スヌーズ"
                        >
                          <Clock className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCompleteFollowup(followup.id)}
                          title="完了"
                        >
                          <Check className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {followup.temperature_memo && (
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {followup.temperature_memo}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      リマインド: {formatDate(followup.remind_date)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <TaskForm
        open={taskFormOpen}
        onOpenChange={setTaskFormOpen}
        customerId={customerId}
        deals={deals}
      />
      <FollowupForm
        open={followupFormOpen}
        onOpenChange={setFollowupFormOpen}
        customerId={customerId}
        deals={deals}
      />
      {snoozeTarget && (
        <SnoozeDialog
          open={!!snoozeTarget}
          onOpenChange={(open) => !open && setSnoozeTarget(null)}
          onSnooze={(date) => handleSnooze(snoozeTarget.id, date)}
        />
      )}
    </div>
  );
}
