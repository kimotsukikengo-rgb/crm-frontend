"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSnooze: (date: string) => void;
};

export function SnoozeDialog({ open, onOpenChange, onSnooze }: Props) {
  const [date, setDate] = useState("");

  const quickOptions = [
    { label: "1週間後", days: 7 },
    { label: "2週間後", days: 14 },
    { label: "1ヶ月後", days: 30 },
  ];

  function getDateAfterDays(days: number) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>スヌーズ</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2">
            {quickOptions.map((opt) => (
              <Button
                key={opt.days}
                variant="outline"
                size="sm"
                onClick={() => onSnooze(getDateAfterDays(opt.days))}
              >
                {opt.label}
              </Button>
            ))}
          </div>
          <div className="space-y-2">
            <Label>または日付を指定</Label>
            <div className="flex gap-2">
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
              <Button
                onClick={() => date && onSnooze(date)}
                disabled={!date}
              >
                確定
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
