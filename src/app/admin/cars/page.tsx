import { supabase } from "@/lib/supabase";
import ClientCarList from "./ClientCarList";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CarManagementPage() {
  const { data: cars, error } = await supabase.from("cars").select("*").order("id", { ascending: true });

  if (error) {
    return (
      <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-semibold border border-red-500/20 flex items-center gap-2">
        <AlertCircle className="w-5 h-5" /> Failed to fetch fleet from server: {error.message}
      </div>
    );
  }

  return <ClientCarList initialCars={cars || []} />;
}
