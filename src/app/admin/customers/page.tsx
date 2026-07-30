import { supabase } from "@/lib/supabase";
import ClientCustomerList from "./ClientCustomerList";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  // We need to fetch customers and join with bookings count like the API route does
  const { data, error } = await supabase
    .from("users")
    .select(`
      *,
      bookings (count)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-semibold border border-red-500/20 flex items-center gap-2">
        <AlertCircle className="w-5 h-5" /> Failed to fetch customers from server: {error.message}
      </div>
    );
  }

  // Format data
  const formattedData = data.map((user: any) => ({
    ...user,
    total_bookings: user.bookings?.[0]?.count || 0
  }));

  return <ClientCustomerList initialCustomers={formattedData} />;
}
