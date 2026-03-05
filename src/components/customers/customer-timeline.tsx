"use client";

import { useState } from "react";
import { Plus, Mail, Phone, Users, MessageCircle, MessageSquare, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { InteractionForm } from "@/components/interactions/interaction-form";

const channelIcons: Record<string, React.ElementType> = {
  "メール": Mail,
  "電話": Phone,
  "MTG": Users,
  "SNS": MessageCircle,
  "チャット": MessageSquare,
  "その他": MoreHorizontal,
};

const channelColors: Record<string, string> = {
  "メール": "bg-blue-500",
  "電話": "bg-green-500",
  "MTG": "bg-purple-500",
  "SNS": "bg-pink-500",
  "チャット": "bg-teal-500",
  "その他": "bg-gray-500",
};

type Interaction = {
  id: string;
  customer_id: string;
  channel: string;
  summary: string;
  performed_by: string;
  performed_at: string;
};

export function CustomerTimeline({
  interactions,
  customerId,
}: {
  interactions: Interaction[];
  customerId: string;
}) {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">やり取り履歴</h3>
        <Button size="sm" onClick={() => setFormOpen(true)}>
          <Plus className="mr-1 h-3 w-3" />
          やり取りを記録
        </Button>
      </div>

      {interactions.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">
          やり取り履歴がありません
        </p>
      ) : (
        <div className="relative space-y-0">
          <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
          {interactions.map((interaction) => {
            const Icon = channelIcons[interaction.channel] ?? MoreHorizontal;
            const dotColor = channelColors[interaction.channel] ?? "bg-gray-500";

            return (
              <div key={interaction.id} className="relative flex gap-4 pb-6">
                <div
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${dotColor} text-white`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 pt-0.5">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      {interaction.channel}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {interaction.performed_by}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(interaction.performed_at)}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{interaction.summary}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <InteractionForm
        open={formOpen}
        onOpenChange={setFormOpen}
        customerId={customerId}
      />
    </div>
  );
}
