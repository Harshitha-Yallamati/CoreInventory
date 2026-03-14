import { useState } from "react";
import { useInventory } from "@/context/InventoryContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Pencil, Check, X } from "lucide-react";

const Products = () => {
  const { products, updateProduct } = useInventory();
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ quantity: 0, onHand: 0, freeToUse: 0 });

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const startEdit = (p: typeof products[0]) => {
    setEditingId(p.id);
    setEditValues({ quantity: p.quantity, onHand: p.onHand, freeToUse: p.freeToUse });
  };

  const saveEdit = (p: typeof products[0]) => {
    updateProduct({ ...p, ...editValues });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Products</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{products.length} products</p>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 text-sm bg-card"
        />
      </div>

      <div className="bg-card rounded-lg shadow-card overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="table-header">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3 text-right">Quantity</th>
                <th className="px-5 py-3 text-right">On Hand</th>
                <th className="px-5 py-3 text-right">Free To Use</th>
                <th className="px-5 py-3 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map((p) => {
                const isEditing = editingId === p.id;
                return (
                  <tr key={p.id} className="hover:bg-accent/30 transition-colors duration-150">
                    <td className="px-5 py-3">
                      <div className="text-sm font-medium text-foreground">{p.name}</div>
                      <span className="font-mono-sku text-[10px] bg-secondary px-1.5 py-0.5 rounded-sm text-muted-foreground">
                        {p.sku}
                      </span>
                    </td>
                    {isEditing ? (
                      <>
                        <td className="px-5 py-2 text-right">
                          <Input
                            type="number"
                            value={editValues.quantity}
                            onChange={(e) => setEditValues(v => ({ ...v, quantity: Number(e.target.value) }))}
                            className="w-24 ml-auto h-8 text-sm text-right bg-secondary"
                          />
                        </td>
                        <td className="px-5 py-2 text-right">
                          <Input
                            type="number"
                            value={editValues.onHand}
                            onChange={(e) => setEditValues(v => ({ ...v, onHand: Number(e.target.value) }))}
                            className="w-24 ml-auto h-8 text-sm text-right bg-secondary"
                          />
                        </td>
                        <td className="px-5 py-2 text-right">
                          <Input
                            type="number"
                            value={editValues.freeToUse}
                            onChange={(e) => setEditValues(v => ({ ...v, freeToUse: Number(e.target.value) }))}
                            className="w-24 ml-auto h-8 text-sm text-right bg-secondary"
                          />
                        </td>
                        <td className="px-5 py-2">
                          <div className="flex gap-1 justify-end">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => saveEdit(p)}>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(null)}>
                              <X className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-5 py-3 text-sm text-right font-mono-sku font-medium text-foreground">
                          {p.quantity.toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-sm text-right font-mono-sku text-foreground">
                          {p.onHand.toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-sm text-right font-mono-sku text-foreground">
                          {p.freeToUse.toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(p)}>
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-muted-foreground">
                    No products found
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

export default Products;
