import { useState } from "react";
import { useInventory, type Warehouse, type Location } from "@/context/InventoryContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Check, X, MapPin } from "lucide-react";
import { toast } from "sonner";

const WarehouseSettings = () => {
  const {
    warehouses, locations, addWarehouse, updateWarehouse, deleteWarehouse,
    addLocation, updateLocation, deleteLocation,
  } = useInventory();

  const [showWhForm, setShowWhForm] = useState(false);
  const [editingWh, setEditingWh] = useState<Warehouse | null>(null);
  const [whForm, setWhForm] = useState({ name: "", shortCode: "", address: "" });

  const [showLocForm, setShowLocForm] = useState(false);
  const [locForm, setLocForm] = useState({ name: "", shortCode: "", warehouseId: "" });

  const handleSaveWh = () => {
    if (!whForm.name || !whForm.shortCode) { toast.error("Name and short code required"); return; }
    if (editingWh) {
      updateWarehouse({ ...editingWh, ...whForm });
      toast.success("Warehouse updated");
    } else {
      addWarehouse(whForm);
      toast.success("Warehouse created");
    }
    setWhForm({ name: "", shortCode: "", address: "" });
    setShowWhForm(false);
    setEditingWh(null);
  };

  const handleSaveLoc = () => {
    if (!locForm.name || !locForm.shortCode || !locForm.warehouseId) { toast.error("All fields required"); return; }
    addLocation(locForm);
    toast.success("Location created");
    setLocForm({ name: "", shortCode: "", warehouseId: "" });
    setShowLocForm(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage warehouses and locations</p>
      </div>

      {/* Warehouses Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Warehouses</h2>
          <Button size="sm" className="gap-1.5" onClick={() => { setShowWhForm(true); setEditingWh(null); setWhForm({ name: "", shortCode: "", address: "" }); }}>
            <Plus className="h-4 w-4" /> Add Warehouse
          </Button>
        </div>

        {showWhForm && (
          <div className="bg-card rounded-lg shadow-card p-5 mb-4 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Name</label>
                <Input value={whForm.name} onChange={e => setWhForm(f => ({ ...f, name: e.target.value }))} placeholder="Warehouse name" className="bg-secondary" />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Short Code</label>
                <Input value={whForm.shortCode} onChange={e => setWhForm(f => ({ ...f, shortCode: e.target.value }))} placeholder="WH-A" className="bg-secondary" />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Address</label>
                <Input value={whForm.address} onChange={e => setWhForm(f => ({ ...f, address: e.target.value }))} placeholder="Address" className="bg-secondary" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveWh}>{editingWh ? "Update" : "Create"}</Button>
              <Button size="sm" variant="outline" onClick={() => { setShowWhForm(false); setEditingWh(null); }}>Cancel</Button>
            </div>
          </div>
        )}

        <div className="bg-card rounded-lg shadow-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Short Code</th>
                <th className="px-5 py-3">Address</th>
                <th className="px-5 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {warehouses.map((w) => (
                <tr key={w.id} className="hover:bg-accent/30 transition-colors duration-150">
                  <td className="px-5 py-3 text-sm font-medium text-foreground">{w.name}</td>
                  <td className="px-5 py-3 text-sm font-mono-sku text-muted-foreground">{w.shortCode}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{w.address}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => {
                        setEditingWh(w);
                        setWhForm({ name: w.name, shortCode: w.shortCode, address: w.address });
                        setShowWhForm(true);
                      }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { deleteWarehouse(w.id); toast.success("Warehouse deleted"); }}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Locations Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-foreground">Locations</h2>
          <Button size="sm" className="gap-1.5" onClick={() => { setShowLocForm(true); setLocForm({ name: "", shortCode: "", warehouseId: "" }); }}>
            <Plus className="h-4 w-4" /> Add Location
          </Button>
        </div>

        {showLocForm && (
          <div className="bg-card rounded-lg shadow-card p-5 mb-4 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Location Name</label>
                <Input value={locForm.name} onChange={e => setLocForm(f => ({ ...f, name: e.target.value }))} placeholder="Rack A" className="bg-secondary" />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Short Code</label>
                <Input value={locForm.shortCode} onChange={e => setLocForm(f => ({ ...f, shortCode: e.target.value }))} placeholder="RA" className="bg-secondary" />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1 block">Warehouse</label>
                <Select value={locForm.warehouseId} onValueChange={v => setLocForm(f => ({ ...f, warehouseId: v }))}>
                  <SelectTrigger className="bg-secondary"><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                  <SelectContent>
                    {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveLoc}>Create</Button>
              <Button size="sm" variant="outline" onClick={() => setShowLocForm(false)}>Cancel</Button>
            </div>
          </div>
        )}

        <div className="bg-card rounded-lg shadow-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-5 py-3">Location Name</th>
                <th className="px-5 py-3">Short Code</th>
                <th className="px-5 py-3">Warehouse</th>
                <th className="px-5 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {locations.map((l) => {
                const wh = warehouses.find(w => w.id === l.warehouseId);
                return (
                  <tr key={l.id} className="hover:bg-accent/30 transition-colors duration-150">
                    <td className="px-5 py-3 text-sm text-foreground flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> {l.name}
                    </td>
                    <td className="px-5 py-3 text-sm font-mono-sku text-muted-foreground">{l.shortCode}</td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">{wh?.name ?? "—"}</td>
                    <td className="px-5 py-3 text-right">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { deleteLocation(l.id); toast.success("Location deleted"); }}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {locations.length === 0 && (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-muted-foreground">No locations yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default WarehouseSettings;
