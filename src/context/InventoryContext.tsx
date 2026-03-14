import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";

// Types
export interface Warehouse {
  id: string;
  name: string;
  shortCode: string;
  address: string;
}

export interface Location {
  id: string;
  name: string;
  shortCode: string;
  warehouseId: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  uom: string;
  quantity: number;
  onHand: number;
  freeToUse: number;
}

export type ReceiptStatus = "DRAFT" | "READY" | "DONE";
export type DeliveryStatus = "DRAFT" | "WAITING" | "READY" | "DONE";
export type MoveStatus = "DRAFT" | "WAITING" | "READY" | "DONE" | "CANCELLED";

export interface ReceiptLine {
  productId: string;
  quantity: number;
}

export interface Receipt {
  id: string;
  reference: string;
  vendor: string;
  destinationWarehouseId: string;
  scheduledDate: string;
  status: ReceiptStatus;
  lines: ReceiptLine[];
}

export interface DeliveryLine {
  productId: string;
  quantity: number;
}

export interface Delivery {
  id: string;
  reference: string;
  customer: string;
  sourceWarehouseId: string;
  scheduledDate: string;
  status: DeliveryStatus;
  lines: DeliveryLine[];
}

export interface MoveRecord {
  id: string;
  reference: string;
  productId: string;
  quantity: number;
  fromLocation: string;
  toLocation: string;
  scheduledDate: string;
  status: MoveStatus;
  type: "RECEIPT" | "DELIVERY" | "TRANSFER" | "ADJUSTMENT";
}

// Seed data
const seedWarehouses: Warehouse[] = [
  { id: "wh-1", name: "Main Warehouse", shortCode: "WH-A", address: "Building 1, Zone North" },
  { id: "wh-2", name: "Secondary Warehouse", shortCode: "WH-B", address: "Building 2, Zone East" },
];

const seedLocations: Location[] = [
  { id: "loc-1", name: "Rack A", shortCode: "RA", warehouseId: "wh-1" },
  { id: "loc-2", name: "Rack B", shortCode: "RB", warehouseId: "wh-1" },
  { id: "loc-3", name: "Production Area", shortCode: "PA", warehouseId: "wh-2" },
];

const seedProducts: Product[] = [
  { id: "p-1", name: "Steel Bolts M8", sku: "STL-BLT-M8", category: "Fasteners", uom: "Box", quantity: 1250, onHand: 1250, freeToUse: 1100 },
  { id: "p-2", name: "Copper Wire 2.5mm", sku: "CPR-WR-25", category: "Electrical", uom: "Roll", quantity: 45, onHand: 45, freeToUse: 30 },
  { id: "p-3", name: "PVC Pipe 4\"", sku: "PVC-PP-4IN", category: "Plumbing", uom: "Piece", quantity: 320, onHand: 320, freeToUse: 280 },
  { id: "p-4", name: "Aluminum Sheet 1mm", sku: "ALM-SHT-1", category: "Metals", uom: "Sheet", quantity: 80, onHand: 80, freeToUse: 60 },
  { id: "p-5", name: "Rubber Gasket Set", sku: "RBR-GSK", category: "Sealing", uom: "Set", quantity: 88, onHand: 88, freeToUse: 88 },
];

const seedReceipts: Receipt[] = [
  { id: "r-1", reference: "REC-1042", vendor: "MetalCorp Inc.", destinationWarehouseId: "wh-1", scheduledDate: "2026-03-14", status: "DONE", lines: [{ productId: "p-1", quantity: 500 }] },
  { id: "r-2", reference: "REC-1041", vendor: "ElectroParts Ltd.", destinationWarehouseId: "wh-2", scheduledDate: "2026-03-13", status: "DRAFT", lines: [{ productId: "p-2", quantity: 100 }] },
];

const seedDeliveries: Delivery[] = [
  { id: "d-1", reference: "DEL-0891", customer: "BuildRight Co.", sourceWarehouseId: "wh-1", scheduledDate: "2026-03-14", status: "READY", lines: [{ productId: "p-1", quantity: 200 }] },
  { id: "d-2", reference: "DEL-0890", customer: "ConstructAll Ltd.", sourceWarehouseId: "wh-2", scheduledDate: "2026-03-13", status: "DONE", lines: [{ productId: "p-3", quantity: 50 }] },
];

const seedMoves: MoveRecord[] = [
  { id: "m-1", reference: "REC-1042", productId: "p-1", quantity: 500, fromLocation: "Vendor", toLocation: "WH-A / Rack A", scheduledDate: "2026-03-14", status: "DONE", type: "RECEIPT" },
  { id: "m-2", reference: "DEL-0890", productId: "p-3", quantity: 50, fromLocation: "WH-B / Production Area", toLocation: "Customer", scheduledDate: "2026-03-13", status: "DONE", type: "DELIVERY" },
];

function loadState<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch { /* empty */ }
  return fallback;
}

function saveState(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

let receiptCounter = 1043;
let deliveryCounter = 892;
let moveCounter = 3;

interface InventoryContextType {
  warehouses: Warehouse[];
  locations: Location[];
  products: Product[];
  receipts: Receipt[];
  deliveries: Delivery[];
  moves: MoveRecord[];
  addWarehouse: (w: Omit<Warehouse, "id">) => void;
  updateWarehouse: (w: Warehouse) => void;
  deleteWarehouse: (id: string) => void;
  addLocation: (l: Omit<Location, "id">) => void;
  updateLocation: (l: Location) => void;
  deleteLocation: (id: string) => void;
  updateProduct: (p: Product) => void;
  addProduct: (p: Omit<Product, "id">) => void;
  addReceipt: (r: Omit<Receipt, "id" | "reference">) => Receipt;
  updateReceiptStatus: (id: string, status: ReceiptStatus) => void;
  addDelivery: (d: Omit<Delivery, "id" | "reference">) => Delivery;
  updateDeliveryStatus: (id: string, status: DeliveryStatus) => void;
  getWarehouseName: (id: string) => string;
  getProductName: (id: string) => string;
}

const InventoryContext = createContext<InventoryContextType | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => loadState("ci_warehouses", seedWarehouses));
  const [locations, setLocations] = useState<Location[]>(() => loadState("ci_locations", seedLocations));
  const [products, setProducts] = useState<Product[]>(() => loadState("ci_products", seedProducts));
  const [receipts, setReceipts] = useState<Receipt[]>(() => loadState("ci_receipts", seedReceipts));
  const [deliveries, setDeliveries] = useState<Delivery[]>(() => loadState("ci_deliveries", seedDeliveries));
  const [moves, setMoves] = useState<MoveRecord[]>(() => loadState("ci_moves", seedMoves));

  useEffect(() => { saveState("ci_warehouses", warehouses); }, [warehouses]);
  useEffect(() => { saveState("ci_locations", locations); }, [locations]);
  useEffect(() => { saveState("ci_products", products); }, [products]);
  useEffect(() => { saveState("ci_receipts", receipts); }, [receipts]);
  useEffect(() => { saveState("ci_deliveries", deliveries); }, [deliveries]);
  useEffect(() => { saveState("ci_moves", moves); }, [moves]);

  const getWarehouseName = useCallback((id: string) => warehouses.find(w => w.id === id)?.name ?? id, [warehouses]);
  const getProductName = useCallback((id: string) => products.find(p => p.id === id)?.name ?? id, [products]);

  const addWarehouse = useCallback((w: Omit<Warehouse, "id">) => {
    setWarehouses(prev => [...prev, { ...w, id: `wh-${Date.now()}` }]);
  }, []);

  const updateWarehouse = useCallback((w: Warehouse) => {
    setWarehouses(prev => prev.map(x => x.id === w.id ? w : x));
  }, []);

  const deleteWarehouse = useCallback((id: string) => {
    setWarehouses(prev => prev.filter(x => x.id !== id));
    setLocations(prev => prev.filter(l => l.warehouseId !== id));
  }, []);

  const addLocation = useCallback((l: Omit<Location, "id">) => {
    setLocations(prev => [...prev, { ...l, id: `loc-${Date.now()}` }]);
  }, []);

  const updateLocation = useCallback((l: Location) => {
    setLocations(prev => prev.map(x => x.id === l.id ? l : x));
  }, []);

  const deleteLocation = useCallback((id: string) => {
    setLocations(prev => prev.filter(x => x.id !== id));
  }, []);

  const updateProduct = useCallback((p: Product) => {
    setProducts(prev => prev.map(x => x.id === p.id ? p : x));
  }, []);

  const addProduct = useCallback((p: Omit<Product, "id">) => {
    setProducts(prev => [...prev, { ...p, id: `p-${Date.now()}` }]);
  }, []);

  const addReceipt = useCallback((r: Omit<Receipt, "id" | "reference">) => {
    const ref = `REC-${receiptCounter++}`;
    const newReceipt: Receipt = { ...r, id: `r-${Date.now()}`, reference: ref };
    setReceipts(prev => [...prev, newReceipt]);
    return newReceipt;
  }, []);

  const updateReceiptStatus = useCallback((id: string, status: ReceiptStatus) => {
    setReceipts(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        return { ...r, status };
      });
      return updated;
    });

    if (status === "DONE") {
      const receipt = receipts.find(r => r.id === id);
      if (receipt) {
        // Increase stock
        setProducts(prev => prev.map(p => {
          const line = receipt.lines.find(l => l.productId === p.id);
          if (!line) return p;
          return {
            ...p,
            quantity: p.quantity + line.quantity,
            onHand: p.onHand + line.quantity,
            freeToUse: p.freeToUse + line.quantity,
          };
        }));

        // Log moves
        const whName = getWarehouseName(receipt.destinationWarehouseId);
        const newMoves = receipt.lines.map(line => ({
          id: `m-${moveCounter++}`,
          reference: receipt.reference,
          productId: line.productId,
          quantity: line.quantity,
          fromLocation: receipt.vendor,
          toLocation: whName,
          scheduledDate: receipt.scheduledDate,
          status: "DONE" as MoveStatus,
          type: "RECEIPT" as const,
        }));
        setMoves(prev => [...newMoves, ...prev]);
      }
    }
  }, [receipts, getWarehouseName]);

  const addDelivery = useCallback((d: Omit<Delivery, "id" | "reference">) => {
    const ref = `DEL-${String(deliveryCounter++).padStart(4, "0")}`;
    const newDelivery: Delivery = { ...d, id: `d-${Date.now()}`, reference: ref };
    setDeliveries(prev => [...prev, newDelivery]);
    return newDelivery;
  }, []);

  const updateDeliveryStatus = useCallback((id: string, status: DeliveryStatus) => {
    setDeliveries(prev => prev.map(d => d.id === id ? { ...d, status } : d));

    if (status === "DONE") {
      const delivery = deliveries.find(d => d.id === id);
      if (delivery) {
        // Decrease stock
        setProducts(prev => prev.map(p => {
          const line = delivery.lines.find(l => l.productId === p.id);
          if (!line) return p;
          return {
            ...p,
            quantity: Math.max(0, p.quantity - line.quantity),
            onHand: Math.max(0, p.onHand - line.quantity),
            freeToUse: Math.max(0, p.freeToUse - line.quantity),
          };
        }));

        // Log moves
        const whName = getWarehouseName(delivery.sourceWarehouseId);
        const newMoves = delivery.lines.map(line => ({
          id: `m-${moveCounter++}`,
          reference: delivery.reference,
          productId: line.productId,
          quantity: line.quantity,
          fromLocation: whName,
          toLocation: delivery.customer,
          scheduledDate: delivery.scheduledDate,
          status: "DONE" as MoveStatus,
          type: "DELIVERY" as const,
        }));
        setMoves(prev => [...newMoves, ...prev]);
      }
    }
  }, [deliveries, getWarehouseName]);

  return (
    <InventoryContext.Provider
      value={{
        warehouses, locations, products, receipts, deliveries, moves,
        addWarehouse, updateWarehouse, deleteWarehouse,
        addLocation, updateLocation, deleteLocation,
        updateProduct, addProduct,
        addReceipt, updateReceiptStatus,
        addDelivery, updateDeliveryStatus,
        getWarehouseName, getProductName,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error("useInventory must be used within InventoryProvider");
  return ctx;
}
