"use client";

import { useState } from "react";
import { Plus, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ISSUE_CATEGORIES, PRIORITY_LEVELS } from "@/lib/constants";
import { formatDate, cn } from "@/lib/utils";
import { resolveCustomerIssue } from "@/lib/actions/customer-issues";
import { toast } from "sonner";
import { CustomerIssueForm } from "./customer-issue-form";

type Issue = {
  id: string;
  customer_id: string;
  category: string;
  priority: string;
  detail_memo: string | null;
  occurred_at: string;
  resolved_at: string | null;
};

export function CustomerIssuesPanel({
  issues,
  customerId,
}: {
  issues: Issue[];
  customerId: string;
}) {
  const [formOpen, setFormOpen] = useState(false);

  async function handleResolve(id: string) {
    const result = await resolveCustomerIssue(id, customerId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("課題を解消しました");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">課題一覧</h3>
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="mr-1 h-3 w-3" />
          課題を追加
        </Button>
      </div>

      {issues.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">課題が登録されていません</p>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => {
            const categoryInfo = ISSUE_CATEGORIES.find((c) => c.value === issue.category);
            const priorityInfo = PRIORITY_LEVELS.find((p) => p.value === issue.priority);
            const isResolved = !!issue.resolved_at;

            return (
              <Card key={issue.id} className={cn(isResolved && "opacity-60")}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className={categoryInfo?.color}>
                          {issue.category}
                        </Badge>
                        <Badge variant="outline" className={priorityInfo?.color}>
                          {issue.priority}
                        </Badge>
                        {isResolved && (
                          <Badge variant="secondary">解消済</Badge>
                        )}
                      </div>
                      {issue.detail_memo && (
                        <p className="text-sm whitespace-pre-wrap">{issue.detail_memo}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        発生: {formatDate(issue.occurred_at)}
                        {isResolved && ` / 解消: ${formatDate(issue.resolved_at!)}`}
                      </p>
                    </div>
                    {!isResolved && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleResolve(issue.id)}
                        title="解消済みにする"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <CustomerIssueForm
        open={formOpen}
        onOpenChange={setFormOpen}
        customerId={customerId}
      />
    </div>
  );
}
