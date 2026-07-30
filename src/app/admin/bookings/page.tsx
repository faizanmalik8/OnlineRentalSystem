import { supabase } from "@/lib/supabase";
import ClientBookingList from "./ClientBookingList";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BookingManagementPage() {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      users!bookings_customer_id_fkey(name, phone, email),
      cars!bookings_car_id_fkey(brand, model)
    `)
    .neq('status', 'pending') // Only show non-pending as per original logic
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-semibold border border-red-500/20 flex items-center gap-2">
        <AlertCircle className="w-5 h-5" /> Failed to fetch bookings from server: {error.message}
      </div>
    );
  }

  // Format data
  const formattedData = data.map((b: any) => ({
    ...b,
    customer_name: b.users?.name,
    customer_phone: b.users?.phone,
    customer_email: b.users?.email,
    brand: b.cars?.brand,
    model: b.cars?.model
  }));

  return <ClientBookingList initialBookings={formattedData} />;
}
