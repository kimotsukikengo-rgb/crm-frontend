"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Plus, ArrowUpDown } from "lucide-react";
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
import { DEAL_STAGES } from "@/lib/constants";
import { formatDate, formatCurrency } from "@/lib/utils";
import { updateDealStage } from "@/lib/actions/deals";
import { toast } from "sonner";
import { DealForm } from "./deal-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DealRow = {
  id: string;
  customer_id: string;
  deal_name: string;
  stage: string;
  amount: number | null;
  probability: number | null;
  started_at: string;
  customers: { id: string; customer_name: string; company_name: string | null } | null;
};

export function DealTable({
  data,
  customers,
}: {
  data: DealRow[];
  customers: { id: string; customer_name: string }[];
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);

  const filteredData = useMemo(() => {
    if (stageFilter === "all") return data;
    return data.filter((d) => d.stage === stageFilter);
  }, [data, stageFilter]);

  async function handleStageChange(dealId: string, newStage: string, customerId: string) {
    const result = await updateDealStage(dealId, newStage, customerId);
    if (result.error) toast.error(result.error);
    else toast.success("ステージを更新しました");
  }

  const columns = useMemo<ColumnDef<DealRow>[]>(
    () => [
      {
        accessorKey: "deal_name",
        header: ({ column }) => (
          <Button
            variant="ghost"
            className="-ml-4"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            商談名
            <ArrowUpDown className="ml-1 h-3 w-3" />
          </Button>
        ),
        cell: ({ row }) => (
          <Link
            href={`/customers/${row.original.customer_id}?tab=deals`}
            className="font-medium text-primary hover:underline"
          >
            {row.getValue("deal_name")}
          </Link>
        ),
      },
      {
        id: "customer_name",
        header: "顧客",
        cell: ({ row }) => (
          <Link
            href={`/customers/${row.original.customer_id}`}
            className="text-sm hover:underline"
          >
            {row.original.customers?.customer_name ?? "-"}
          </Link>
        ),
      },
      {
        accessorKey: "stage",
        header: "ステージ",
        cell: ({ row }) => {
          const deal = row.original;
          const stageInfo = DEAL_STAGES.find((s) => s.value === deal.stage);
          return (
            <Select
              value={deal.stage}
              onValueChange={(val) => handleStageChange(deal.id, val, deal.customer_id)}
            >
              <SelectTrigger className="w-24 h-7 border-0 p-0">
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
          );
        },
      },
      {
        accessorKey: "amount",
        header: "金額",
        cell: ({ row }) => {
          const amount = row.getValue("amount") as number | null;
          return amount != null ? formatCurrency(amount) : "-";
        },
      },
      {
        accessorKey: "probability",
        header: "確度",
        cell: ({ row }) => {
          const prob = row.getValue("probability") as number | null;
          return prob != null ? `${prob}%` : "-";
        },
      },
      {
        accessorKey: "started_at",
        header: "開始日",
        cell: ({ row }) => formatDate(row.getValue("started_at")),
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
        <div className="flex gap-1 flex-wrap">
          <Button
            variant={stageFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setStageFilter("all")}
          >
            全て
          </Button>
          {DEAL_STAGES.map((s) => (
            <Button
              key={s.value}
              variant={stageFilter === s.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStageFilter(s.value)}
            >
              {s.label}
            </Button>
          ))}
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="mr-1 h-4 w-4" />
          新規商談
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
                  商談が登録されていません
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

      <DealForm
        open={formOpen}
        onOpenChange={setFormOpen}
        customerId=""
        customers={customers}
      />
    </div>
  );
}
