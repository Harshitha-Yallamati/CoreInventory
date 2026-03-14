import { useState } from "react";
import { useInventory } from "@/context/InventoryContext";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

const MoveHistory = () => {
  const { moves, products, warehouses, getProductName } = useInventory();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = moves.filter((m) => {
    const matchSearch = !search ||
      m.reference.toLowerCase().includes(search.toLowerCase()) ||
      getProductName(m.productId).toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusColor: Record<string, string> = {
    DONE: "bg-emerald-400/15 text-emerald-400",
    READY: "bg-indigo-400/15 text-indigo-400",
    WAITING: "bg-amber-400/15 text-amber-400",
    DRAFT: "bg-muted text-muted-foreground",
    CANCELLED: "bg-destructive/15 text-destructive",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Move History</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Complete inventory movement log</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search reference or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm bg-card w-64"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-9 bg-card">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="DONE">Done</SelectItem>
            <SelectItem value="READY">Ready</SelectItem>
            <SelectItem value="WAITING">Waiting</SelectItem>
            <SelectItem value="DRAFT">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card rounded-lg shadow-card overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3 text-right">Quantity</th>
                <th className="px-5 py-3">From Location</th>
                <th className="px-5 py-3">To Location</th>
                <th className="px-5 py-3">Scheduled Date</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-accent/30 transition-colors duration-150">
                  <td className="px-5 py-3 text-sm font-medium font-mono-sku text-foreground">{m.reference}</td>
                  <td className="px-5 py-3 text-sm text-foreground">{getProductName(m.productId)}</td>
                  <td className="px-5 py-3 text-sm text-right font-mono-sku font-medium text-foreground">{m.quantity}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{m.fromLocation}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{m.toLocation}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{m.scheduledDate}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-tight ${statusColor[m.status] || ""}`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-muted-foreground">
                    No movements found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MoveHistory;
