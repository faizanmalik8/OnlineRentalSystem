import { supabase } from "@/lib/supabase";
import ClientCustomerList from "./ClientCustomerList";
import { AlertCircle } from "lucide-react";

export default async function CustomersPage() {
  // We need to fetch customers and join with bookings count like the API route does
  const { data, error } = await supabase
    .from("customers")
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

  const { data: walkIns, error: walkInError } = await supabase
    .from("walk_in_bookings")
    .select("hirer");

  // Format data
  const formattedData = data.map((user: any) => {
    let walkInCount = 0;
    let walkInName = "";
    
    if (walkIns) {
      walkIns.forEach((w: any) => {
        try {
          const hirerObj = typeof w.hirer === 'string' ? JSON.parse(w.hirer) : (w.hirer || {});
          const wPhone = hirerObj.mobileNo?.toString().trim();
          const uPhone = user.phone?.toString().trim();
          
          if (wPhone && uPhone && wPhone === uPhone) {
            walkInCount++;
            if (!walkInName && hirerObj.name) {
              walkInName = hirerObj.name;
            }
          }
        } catch (e) {
          // Ignore
        }
      });
    }

    return {
      ...user,
      name: user.full_name || walkInName, // Map back to name for the frontend component if it expects 'name', fallback to Walk-In name
      total_bookings: (user.bookings?.[0]?.count || 0) + walkInCount
    };
  });

  return <ClientCustomerList initialCustomers={formattedData} />;
}
