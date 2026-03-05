import { createClient } from "@/lib/supabase/server";
import { CustomerTable } from "@/components/customers/customer-table";

export default async function CustomersPage() {
  const supabase = await createClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*, deals(count), tasks(count)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">顧客管理</h1>
        <p className="text-muted-foreground text-sm">顧客の登録・管理を行います</p>
      </div>
      <CustomerTable data={customers ?? []} />
    </div>
  );
}
