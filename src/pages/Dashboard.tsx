import { useNavigate } from "react-router-dom";
import { useInventory } from "@/context/InventoryContext";
import { ArrowDownToLine, Truck, Package, AlertTriangle, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const navigate = useNavigate();
  const { products, receipts, deliveries, moves } = useInventory();

  const totalProducts = products.reduce((sum, p) => sum + p.quantity, 0);
  const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= 50).length;
  const pendingReceipts = receipts.filter(r => r.status !== "DONE").length;
  const pendingDeliveries = deliveries.filter(d => d.status !== "DONE").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Inventory overview and quick actions
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Stock", value: totalProducts.toLocaleString(), icon: <Package className="h-4 w-4" /> },
          { label: "Low Stock Items", value: lowStock, icon: <AlertTriangle className="h-4 w-4" /> },
          { label: "Pending Receipts", value: pendingReceipts, icon: <ArrowDownToLine className="h-4 w-4" /> },
          { label: "Pending Deliveries", value: pendingDeliveries, icon: <Truck className="h-4 w-4" /> },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-card rounded-lg shadow-card p-5 animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {kpi.label}
              </span>
              <span className="text-muted-foreground">{kpi.icon}</span>
            </div>
            <span className="text-2xl font-semibold font-mono-sku text-foreground">
              {kpi.value}
            </span>
          </div>
        ))}
      </div>

      {/* Operation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Receipts Card */}
        <div className="bg-card rounded-lg shadow-card p-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <ArrowDownToLine className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Receipts</h2>
              <p className="text-xs text-muted-foreground">Incoming stock from vendors</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-5">
            {pendingReceipts} pending receipt{pendingReceipts !== 1 ? "s" : ""} awaiting processing
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/receipts")}
            >
              View Receipts
            </Button>
            <Button size="sm" onClick={() => navigate("/receipts?new=1")}>
              New Receipt
            </Button>
          </div>
        </div>

        {/* Delivery Card */}
        <div className="bg-card rounded-lg shadow-card p-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-500/15 flex items-center justify-center">
              <Truck className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Delivery</h2>
              <p className="text-xs text-muted-foreground">Outgoing shipments to customers</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-5">
            {pendingDeliveries} pending deliver{pendingDeliveries !== 1 ? "ies" : "y"} in progress
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/deliveries")}
            >
              View Deliveries
            </Button>
            <Button size="sm" onClick={() => navigate("/deliveries?new=1")}>
              New Delivery
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Moves */}
      <div className="bg-card rounded-lg shadow-card overflow-hidden animate-fade-in">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent Movements</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate("/move-history")} className="text-xs">
            View All
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">From</th>
                <th className="px-5 py-3">To</th>
                <th className="px-5 py-3 text-right">Qty</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {moves.slice(0, 5).map((m) => (
                <tr key={m.id} className="hover:bg-accent/30 transition-colors duration-150">
                  <td className="px-5 py-3 text-sm font-medium font-mono-sku text-foreground">{m.reference}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{m.type}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{m.fromLocation}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{m.toLocation}</td>
                  <td className="px-5 py-3 text-sm text-right font-mono-sku font-medium text-foreground">{m.quantity}</td>
                  <td className="px-5 py-3">
                    <StatusDot status={m.status} />
                  </td>
                </tr>
              ))}
              {moves.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-muted-foreground">No movements yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    DONE: "bg-emerald-400",
    READY: "bg-indigo-400",
    WAITING: "bg-amber-400",
    DRAFT: "bg-muted-foreground",
    CANCELLED: "bg-destructive",
  };
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-tight text-muted-foreground">
      <span className={`h-1.5 w-1.5 rounded-full ${colors[status] || "bg-muted-foreground"}`} />
      {status}
    </span>
  );
}

export default Dashboard;
