import { User, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-xl font-semibold text-foreground">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Account settings</p>
      </div>
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center border-2 border-border/50">
            <User className="h-8 w-8 text-muted-foreground opacity-50" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">{user?.name || "Inventory Manager"}</h2>
            <div className="flex items-center text-muted-foreground gap-1.5 mt-1">
              <Mail className="h-4 w-4" />
              <span className="text-sm">{user?.email || "manager@coreinventory.com"}</span>
            </div>
          </div>
        </div>
        <div className="text-sm text-muted-foreground mt-6">
          Profile management options will be available soon.
        </div>
      </div>
    </div>
  );
}
