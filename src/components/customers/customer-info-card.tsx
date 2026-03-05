"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { CustomerForm } from "./customer-form";

type Customer = {
  id: string;
  customer_name: string;
  company_name: string | null;
  position: string | null;
  email: string | null;
  phone: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

export function CustomerInfoCard({ customer }: { customer: Customer }) {
  const [editOpen, setEditOpen] = useState(false);

  const fields = [
    { label: "会社名", value: customer.company_name },
    { label: "役職", value: customer.position },
    { label: "メール", value: customer.email },
    { label: "電話番号", value: customer.phone },
    { label: "メモ", value: customer.memo },
    { label: "登録日", value: formatDate(customer.created_at) },
    { label: "更新日", value: formatDate(customer.updated_at) },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">基本情報</CardTitle>
          <Button size="sm" variant="ghost" onClick={() => setEditOpen(true)}>
            <Pencil className="mr-1 h-3 w-3" />
            編集
          </Button>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {fields.map((field) => (
              <div key={field.label}>
                <dt className="text-xs text-muted-foreground">{field.label}</dt>
                <dd className="text-sm mt-0.5 whitespace-pre-wrap">
                  {field.value || "-"}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <CustomerForm
        open={editOpen}
        onOpenChange={setEditOpen}
        defaultValues={{
          id: customer.id,
          customer_name: customer.customer_name,
          company_name: customer.company_name ?? "",
          position: customer.position ?? "",
          email: customer.email ?? "",
          phone: customer.phone ?? "",
          memo: customer.memo ?? "",
        }}
      />
    </>
  );
}
