"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Plus, ArrowUpDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, isOverdue, cn } from "@/lib/utils";
import { toggleTaskStatus } from "@/lib/actions/tasks";
import { toast } from "sonner";
import { TaskForm } from "./task-form";

type TaskRow = {
  id: string;
  customer_id: string;
  deal_id: string | null;
  content: string;
  due_date: string;
  status: string;
  customers: { id: string; customer_name: string } | null;
  deals: { id: string; deal_name: string } | null;
};

export function TaskTable({
  data,
  customers,
}: {
  data: TaskRow[];
  customers: { id: string; customer_name: string }[];
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [statusFilter, setStatusFilter] = useState<string>("未対応");
  const [formOpen, setFormOpen] = useState(false);

  const filteredData = useMemo(() => {
    if (statusFilter === "all") return data;
    return data.filter((t) => t.status === statusFilter);
  }, [data, statusFilter]);

  async function handleToggle(id: string, customerId: string) {
    const result = await toggleTaskStatus(id, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("タスクを更新しました");
  }

  const columns = useMemo<ColumnDef<TaskRow>[]>(
    () => [
      {
        id: "toggle",
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => handleToggle(row.original.id, row.original.customer_id)}
          >
            <Check
              className={cn(
                "h-4 w-4",
                row.original.status === "完了" && "text-green-600"
              )}
            />
          </Button>
        ),
      },
      {
        accessorKey: "content",
        header: ({ column }) => (
          <Button
            variant="ghost"
            className="-ml-4"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            内容
            <ArrowUpDown className="ml-1 h-3 w-3" />
          </Button>
        ),
        cell: ({ row }) => (
          <span
            className={cn(
              row.original.status === "完了" && "line-through text-muted-foreground"
            )}
          >
            {row.getValue("content")}
          </span>
        ),
      },
      {
        id: "customer",
        header: "顧客",
        cell: ({ row }) =>
          row.original.customers ? (
            <Link
              href={`/customers/${row.original.customers.id}`}
              className="text-sm hover:underline"
            >
              {row.original.customers.customer_name}
            </Link>
          ) : (
            "-"
          ),
      },
      {
        id: "deal",
        header: "商談",
        cell: ({ row }) => row.original.deals?.deal_name ?? "-",
      },
      {
        accessorKey: "due_date",
        header: ({ column }) => (
          <Button
            variant="ghost"
            className="-ml-4"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            期限
            <ArrowUpDown className="ml-1 h-3 w-3" />
          </Button>
        ),
        cell: ({ row }) => {
          const dueDate = row.getValue("due_date") as string;
          const overdue = row.original.status === "未対応" && isOverdue(dueDate);
          return (
            <span className={cn(overdue && "text-destructive font-medium")}>
              {formatDate(dueDate)}
              {overdue && " (期限超過)"}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "ステータス",
        cell: ({ row }) => (
          <Badge variant={row.getValue("status") === "完了" ? "secondary" : "default"}>
            {row.getValue("status")}
          </Badge>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1">
          {["未対応", "完了", "all"].map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(s)}
            >
              {s === "all" ? "全て" : s}
            </Button>
          ))}
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="mr-1 h-4 w-4" />
          新規タスク
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  タスクがありません
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {table.getPageCount() > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            前へ
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            次へ
          </Button>
        </div>
      )}

      <TaskForm
        open={formOpen}
        onOpenChange={setFormOpen}
        customerId=""
        customers={customers}
      />
    </div>
  );
}
