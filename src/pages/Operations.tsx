import { useNavigate } from "react-router-dom";
import { ArrowDownToLine, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

const Operations = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Operations</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage receipts and deliveries</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate("/receipts")}>View Receipts</Button>
            <Button size="sm" onClick={() => navigate("/receipts?new=1")}>New Receipt</Button>
          </div>
        </div>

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
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate("/deliveries")}>View Deliveries</Button>
            <Button size="sm" onClick={() => navigate("/deliveries?new=1")}>New Delivery</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Operations;
