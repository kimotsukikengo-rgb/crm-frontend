"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { followupSchema, type FollowupFormValues } from "@/lib/schemas/followup";
import { createFollowup } from "@/lib/actions/followups";
import { FOLLOWUP_REASONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  deals?: { id: string; deal_name: string }[];
};

export function FollowupForm({ open, onOpenChange, customerId, deals }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FollowupFormValues>({
    resolver: zodResolver(followupSchema),
    defaultValues: {
      customer_id: customerId,
      deal_id: "",
      reason: undefined,
      temperature_memo: "",
      remind_date: "",
    },
  });

  async function onSubmit(values: FollowupFormValues) {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("customer_id", values.customer_id);
    formData.append("deal_id", values.deal_id ?? "");
    formData.append("reason", values.reason);
    formData.append("temperature_memo", values.temperature_memo ?? "");
    formData.append("remind_date", values.remind_date);

    const result = await createFollowup(formData);
    setIsSubmitting(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("フォローアップを追加しました");
    onOpenChange(false);
    form.reset({ customer_id: customerId, deal_id: "", temperature_memo: "", remind_date: "" });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>フォローアップの追加</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>フォロー理由 *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="選択してください" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {FOLLOWUP_REASONS.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="remind_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>リマインド日 *</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="temperature_memo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>温度感メモ</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="当時の温度感や状況を記録..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {deals && deals.length > 0 && (
              <FormField
                control={form.control}
                name="deal_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>関連商談</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="なし" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {deals.map((d) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.deal_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                キャンセル
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "保存中..." : "保存"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
