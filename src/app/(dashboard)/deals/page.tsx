import { createClient } from "@/lib/supabase/server";
import { DealTable } from "@/components/deals/deal-table";

export default async function DealsPage() {
  const supabase = await createClient();

  const [dealsRes, customersRes] = await Promise.all([
    supabase
      .from("deals")
      .select("*, customers(id, customer_name, company_name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("customers")
      .select("id, customer_name")
      .order("customer_name"),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">商談管理</h1>
        <p className="text-muted-foreground text-sm">商談の進捗を管理します</p>
      </div>
      <DealTable
        data={dealsRes.data ?? []}
        customers={customersRes.data ?? []}
      />
    </div>
  );
}
