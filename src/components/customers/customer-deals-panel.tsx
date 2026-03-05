"use client";

import { useState } from "react";
import { Plus, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DEAL_STAGES } from "@/lib/constants";
import { formatDate, formatCurrency } from "@/lib/utils";
import { updateDealStage } from "@/lib/actions/deals";
import { toast } from "sonner";
import { DealForm } from "@/components/deals/deal-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DealLog = {
  id: string;
  previous_stage: string;
  new_stage: string;
  changed_at: string;
};

type Deal = {
  id: string;
  customer_id: string;
  deal_name: string;
  stage: string;
  amount: number | null;
  probability: number | null;
  started_at: string;
  ended_at: string | null;
  deal_logs: DealLog[];
};

export function CustomerDealsPanel({
  deals,
  customerId,
}: {
  deals: Deal[];
  customerId: string;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [expandedDeal, setExpandedDeal] = useState<string | null>(null);

  async function handleStageChange(dealId: string, newStage: string) {
    const result = await updateDealStage(dealId, newStage, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("ステージを更新しました");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">商談一覧</h3>
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="mr-1 h-3 w-3" />
          商談を追加
        </Button>
      </div>

      {deals.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">商談が登録されていません</p>
      ) : (
        <div className="space-y-3">
          {deals.map((deal) => {
            const stageInfo = DEAL_STAGES.find((s) => s.value === deal.stage);
            const isExpanded = expandedDeal === deal.id;
            const logs = deal.deal_logs?.sort(
              (a, b) => new Date(b.changed_at).getTime() - new Date(a.changed_at).getTime()
            ) ?? [];

            return (
              <Card key={deal.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-medium">{deal.deal_name}</p>
                      <div className="flex items-center gap-2 flex-wrap text-sm">
                        {deal.amount != null && (
                          <span>{formatCurrency(deal.amount)}</span>
                        )}
                        {deal.probability != null && (
                          <span className="text-muted-foreground">
                            確度 {deal.probability}%
                          </span>
                        )}
                        <span className="text-muted-foreground">
                          開始: {formatDate(deal.started_at)}
                        </span>
                      </div>
                    </div>
                    <Select
                      value={deal.stage}
                      onValueChange={(val) => handleStageChange(deal.id, val)}
                    >
                      <SelectTrigger className="w-28">
                        <Badge variant="outline" className={stageInfo?.color}>
                          {deal.stage}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        {DEAL_STAGES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {logs.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-center text-xs text-muted-foreground"
                      onClick={() => setExpandedDeal(isExpanded ? null : deal.id)}
                    >
                      ステージ履歴 ({logs.length})
                      {isExpanded ? (
                        <ChevronUp className="ml-1 h-3 w-3" />
                      ) : (
                        <ChevronDown className="ml-1 h-3 w-3" />
                      )}
                    </Button>
                  )}

                  {isExpanded && logs.length > 0 && (
                    <div className="border-l-2 border-muted pl-3 space-y-2 ml-2">
                      {logs.map((log) => (
                        <div key={log.id} className="text-xs text-muted-foreground">
                          <span>{formatDate(log.changed_at)}</span>
                          {" : "}
                          <span>{log.previous_stage}</span>
                          {" → "}
                          <span className="font-medium text-foreground">{log.new_stage}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <DealForm
        open={formOpen}
        onOpenChange={setFormOpen}
        customerId={customerId}
      />
    </div>
  );
}
