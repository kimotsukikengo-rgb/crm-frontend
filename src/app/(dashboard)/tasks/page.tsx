import { createClient } from "@/lib/supabase/server";
import { TaskTable } from "@/components/tasks/task-table";

export default async function TasksPage() {
  const supabase = await createClient();

  const [tasksRes, customersRes] = await Promise.all([
    supabase
      .from("tasks")
      .select("*, customers(id, customer_name), deals(id, deal_name)")
      .order("due_date", { ascending: true }),
    supabase
      .from("customers")
      .select("id, customer_name")
      .order("customer_name"),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">タスク</h1>
        <p className="text-muted-foreground text-sm">タスクの管理を行います</p>
      </div>
      <TaskTable
        data={tasksRes.data ?? []}
        customers={customersRes.data ?? []}
      />
    </div>
  );
}
