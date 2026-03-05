import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CustomerInfoCard } from "@/components/customers/customer-info-card";
import { CustomerIssuesPanel } from "@/components/customers/customer-issues-panel";
import { CustomerActionsPanel } from "@/components/customers/customer-actions-panel";
import { CustomerDealsPanel } from "@/components/customers/customer-deals-panel";
import { CustomerTimeline } from "@/components/customers/customer-timeline";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export default async function CustomerDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { tab } = await searchParams;
  const supabase = await createClient();

  const [customerRes, issuesRes, dealsRes, tasksRes, followupsRes, interactionsRes] =
    await Promise.all([
      supabase.from("customers").select("*").eq("id", id).single(),
      supabase
        .from("customer_issues")
        .select("*")
        .eq("customer_id", id)
        .order("occurred_at", { ascending: false }),
      supabase
        .from("deals")
        .select("*, deal_logs(*)")
        .eq("customer_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("tasks")
        .select("*")
        .eq("customer_id", id)
        .order("due_date", { ascending: true }),
      supabase
        .from("followup_reminders")
        .select("*")
        .eq("customer_id", id)
        .order("remind_date", { ascending: true }),
      supabase
        .from("interactions")
        .select("*")
        .eq("customer_id", id)
        .order("performed_at", { ascending: false }),
    ]);

  if (!customerRes.data) {
    notFound();
  }

  const customer = customerRes.data;
  const issues = issuesRes.data ?? [];
  const deals = dealsRes.data ?? [];
  const tasks = tasksRes.data ?? [];
  const followups = followupsRes.data ?? [];
  const interactions = interactionsRes.data ?? [];

  const dealOptions = deals.map((d) => ({ id: d.id, deal_name: d.deal_name }));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/customers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{customer.customer_name}</h1>
          {customer.company_name && (
            <p className="text-muted-foreground text-sm">{customer.company_name}</p>
          )}
        </div>
      </div>

      <Tabs defaultValue={tab || "info"}>
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="info">基本情報</TabsTrigger>
          <TabsTrigger value="issues">課題</TabsTrigger>
          <TabsTrigger value="actions">次アクション</TabsTrigger>
          <TabsTrigger value="deals">商談</TabsTrigger>
          <TabsTrigger value="history">やり取り履歴</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4">
          <CustomerInfoCard customer={customer} />
        </TabsContent>

        <TabsContent value="issues" className="mt-4">
          <CustomerIssuesPanel issues={issues} customerId={id} />
        </TabsContent>

        <TabsContent value="actions" className="mt-4">
          <CustomerActionsPanel
            tasks={tasks}
            followups={followups}
            customerId={id}
            deals={dealOptions}
          />
        </TabsContent>

        <TabsContent value="deals" className="mt-4">
          <CustomerDealsPanel deals={deals} customerId={id} />
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <CustomerTimeline interactions={interactions} customerId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
