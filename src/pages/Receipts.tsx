import { useState } from "react";
import { useInventory, type Receipt, type ReceiptStatus } from "@/context/InventoryContext";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Eye, Pencil, ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";

const statusFlow: ReceiptStatus[] = ["DRAFT", "READY", "DONE"];

const Receipts = () => {
  const { receipts, warehouses, products, addReceipt, updateReceiptStatus, getWarehouseName, getProductName } = useInventory();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState<"list" | "new" | "view" | "edit">(searchParams.get("new") ? "new" : "list");
  const [viewing, setViewing] = useState<Receipt | null>(null);

  // Form state
  const [vendor, setVendor] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [lines, setLines] = useState<{ productId: string; quantity: number }[]>([{ productId: "", quantity: 0 }]);

  const resetForm = () => {
    setVendor("");
    setWarehouseId("");
    setScheduledDate("");
    setLines([{ productId: "", quantity: 0 }]);
  };

  const handleNew = () => {
    resetForm();
    setMode("new");
    setSearchParams({});
  };

  const handleSave = () => {
    if (!vendor || !warehouseId || !scheduledDate) {
      toast.error("Please fill all fields");
      return;
    }
    const validLines = lines.filter(l => l.productId && l.quantity > 0);
    if (validLines.length === 0) {
      toast.error("Add at least one product");
      return;
    }
    addReceipt({ vendor, destinationWarehouseId: warehouseId, scheduledDate, status: "DRAFT", lines: validLines });
    toast.success("Receipt created");
    setMode("list");
  };

  const handleStatusChange = (receipt: Receipt) => {
    const currentIdx = statusFlow.indexOf(receipt.status);
    if (currentIdx < statusFlow.length - 1) {
      const next = statusFlow[currentIdx + 1];
      updateReceiptStatus(receipt.id, next);
      toast.success(`Receipt ${receipt.reference} → ${next}`);
      if (next === "DONE") toast.success("Stock increased!");
    }
  };

  const statusColor: Record<string, string> = {
    DONE: "bg-emerald-400/15 text-emerald-400",
    READY: "bg-indigo-400/15 text-indigo-400",
    DRAFT: "bg-muted text-muted-foreground",
  };

  if (mode === "new") {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMode("list")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-semibold text-foreground">New Receipt</h1>
        </div>
        <div className="bg-card rounded-lg shadow-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Vendor</label>
              <Input value={vendor} onChange={e => setVendor(e.target.value)} placeholder="Vendor name" className="bg-secondary" />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Warehouse</label>
              <Select value={warehouseId} onValueChange={setWarehouseId}>
                <SelectTrigger className="bg-secondary"><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                <SelectContent>
                  {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5 block">Scheduled Date</label>
              <Input type="date" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} className="bg-secondary" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2 block">Products</label>
            <div className="space-y-2">
              {lines.map((line, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Select value={line.productId} onValueChange={v => setLines(l => l.map((x, j) => j === i ? { ...x, productId: v } : x))}>
                    <SelectTrigger className="bg-secondary flex-1"><SelectValue placeholder="Select product" /></SelectTrigger>
                    <SelectContent>
                      {products.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.sku})</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Qty"
                    className="w-24 bg-secondary"
                    value={line.quantity || ""}
                    onChange={e => setLines(l => l.map((x, j) => j === i ? { ...x, quantity: Number(e.target.value) } : x))}
                  />
                  {lines.length > 1 && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setLines(l => l.filter((_, j) => j !== i))}>
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setLines(l => [...l, { productId: "", quantity: 0 }])}>
                <Plus className="h-3.5 w-3.5 mr-1" /> Add Line
              </Button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave}>Create Receipt</Button>
            <Button variant="outline" onClick={() => setMode("list")}>Cancel</Button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "view" && viewing) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setMode("list"); setViewing(null); }}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-semibold text-foreground">{viewing.reference}</h1>
          <span className={`ml-2 px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-tight ${statusColor[viewing.status]}`}>
            {viewing.status}
          </span>
        </div>
        <div className="bg-card rounded-lg shadow-card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-muted-foreground">Vendor:</span> <span className="text-foreground ml-1">{viewing.vendor}</span></div>
            <div><span className="text-muted-foreground">Warehouse:</span> <span className="text-foreground ml-1">{getWarehouseName(viewing.destinationWarehouseId)}</span></div>
            <div><span className="text-muted-foreground">Date:</span> <span className="text-foreground ml-1">{viewing.scheduledDate}</span></div>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-4 py-2">Product</th>
                <th className="px-4 py-2 text-right">Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {viewing.lines.map((line, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 text-sm text-foreground">{getProductName(line.productId)}</td>
                  <td className="px-4 py-2 text-sm text-right font-mono-sku text-foreground">{line.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {viewing.status !== "DONE" && (
            <Button onClick={() => { handleStatusChange(viewing); setViewing({ ...viewing, status: statusFlow[statusFlow.indexOf(viewing.status) + 1] }); }}>
              Advance to {statusFlow[statusFlow.indexOf(viewing.status) + 1]}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Receipts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Incoming stock from vendors</p>
        </div>
        <Button size="sm" className="gap-1.5" onClick={handleNew}>
          <Plus className="h-4 w-4" /> NEW
        </Button>
      </div>

      <div className="bg-card rounded-lg shadow-card overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Vendor</th>
                <th className="px-5 py-3">Destination</th>
                <th className="px-5 py-3">Scheduled Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {receipts.map((r) => (
                <tr key={r.id} className="hover:bg-accent/30 transition-colors duration-150">
                  <td className="px-5 py-3 text-sm font-medium font-mono-sku text-foreground">{r.reference}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{r.vendor}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{getWarehouseName(r.destinationWarehouseId)}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{r.scheduledDate}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-tight ${statusColor[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setViewing(r); setMode("view"); }}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      {r.status !== "DONE" && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleStatusChange(r)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {receipts.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-muted-foreground">No receipts yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Receipts;
