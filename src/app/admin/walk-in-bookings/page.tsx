import { supabase } from "@/lib/supabase";
import ClientWalkInList from "./ClientWalkInList";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WalkInBookingsPage() {
  const { data, error } = await supabase
    .from("walk_in_bookings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-semibold border border-red-500/20 flex items-center gap-2">
        <AlertCircle className="w-5 h-5" /> Failed to fetch bookings from server: {error.message}
      </div>
    );
  }

  return <ClientWalkInList initialBookings={data || []} />;
}
