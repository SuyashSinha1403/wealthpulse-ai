import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { fetchAllRows } from "@/lib/fetchAllRows";
import { toast } from "sonner";
import { Download } from "lucide-react";

type ExportTable = "investments" | "expenses" | "income_entries" | "bank_accounts" | "liabilities";

const EXPORTS: { table: ExportTable; label: string }[] = [
  { table: "investments", label: "investments" },
  { table: "expenses", label: "expenses" },
  { table: "income_entries", label: "income" },
  { table: "bank_accounts", label: "bank accounts" },
  { table: "liabilities", label: "liabilities" },
];

/** Quotes a value when it holds a comma, a quote or a line break, so columns stay in place. */
const csvCell = (value: unknown) => {
  const text = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const SettingsPage = () => {
  const exportCSV = async (table: ExportTable) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data, error } = await fetchAllRows<Record<string, unknown>>((from, to) =>
      supabase.from(table).select("*").eq("user_id", user.id).order("id").range(from, to)
    );
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data.length === 0) {
      toast.error("No data to export");
      return;
    }
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((r) => Object.values(r).map(csvCell).join(",")).join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${table}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${table} exported`);
  };

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Choose how WealthPulse looks and take a copy of your data.</p>
      </div>

      <div className="glass-card rounded-xl p-6 space-y-4">
        <h3 className="text-xl font-bold">Colour theme</h3>
        <ThemeToggle showLabels />
      </div>

      <div className="glass-card rounded-xl p-6 space-y-4">
        <h3 className="text-xl font-bold">Export your data</h3>
        <div className="flex flex-wrap gap-3">
          {EXPORTS.map(({ table, label }) => (
            <Button key={table} variant="outline" size="sm" className="gap-2" onClick={() => exportCSV(table)}>
              <Download className="h-3.5 w-3.5" />
              Export {label}
            </Button>
          ))}
        </div>
      </div>

    </div>
  );
};

export default SettingsPage;
