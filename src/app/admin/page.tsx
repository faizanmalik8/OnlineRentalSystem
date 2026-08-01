import Link from "next/link";
import { Car, CheckCircle, Clock, AlertCircle, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import PendingBookingsList from "./PendingBookingsList";

export const dynamic = "force-dynamic";

async function getStats() {
  try {
    const [{ count: total_cars }, { count: available_cars }, { count: pending_bookings }] = await Promise.all([
      supabase.from("cars").select("*", { count: 'exact', head: true }),
      supabase.from("cars").select("*", { count: 'exact', head: true }).eq("is_available", true),
      supabase.from("bookings").select("*", { count: 'exact', head: true }).eq("status", "pending")
    ]);
    const booked_cars = (total_cars || 0) - (available_cars || 0);
    return {
      total_cars: total_cars || 0,
      available_cars: available_cars || 0,
      booked_cars,
      pending_bookings: pending_bookings || 0
    };
  } catch (e) {
    return null;
  }
}

async function getRecentBookings() {
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        customers!bookings_customer_id_fkey(full_name, phone, email),
        cars!bookings_car_id_fkey(brand, model)
      `)
      .order("id", { ascending: false });
    
    if (error) return [];
    
    return data.map((b: any) => ({
      ...b,
      customer_name: b.customers?.full_name,
      customer_phone: b.customers?.phone,
      customer_email: b.customers?.email,
      brand: b.cars?.brand,
      model: b.cars?.model
    }));
  } catch (e) {
    return [];
  }
}

export default async function AdminDashboard() {
  const stats = await getStats();
  const bookings = await getRecentBookings();
  
  const pendingBookings = bookings.filter((b: any) => b.status === 'pending').slice(0, 5);

  if (!stats) {
    return (
      <div className="bg-red-500/10 border border-red-500 text-red-500 p-6 rounded-xl flex items-center gap-4">
        <AlertCircle className="w-6 h-6" />
        <div>
          <h3 className="font-bold">Database Error</h3>
          <p>Failed to fetch stats from Supabase. Did you add your credentials to .env.local?</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-500">Overview of your rental business today.</p>
        </div>
        <Link href="/admin/walk-in-bookings/new" className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors">
          <Plus className="w-5 h-5" /> Create Walk-in Booking
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-500">Total Fleet</h3>
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
              <Car className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <div className="text-4xl font-bold">{stats.total_cars}</div>
        </div>
        
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-500">Available Cars</h3>
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
          </div>
          <div className="text-4xl font-bold">{stats.available_cars}</div>
        </div>

        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-500">Booked Cars</h3>
            <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-500" />
            </div>
          </div>
          <div className="text-4xl font-bold">{stats.booked_cars}</div>
        </div>

        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm border-l-4 border-l-primary">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-500">Pending Bookings</h3>
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-primary-foreground dark:text-primary" />
            </div>
          </div>
          <div className="text-4xl font-bold text-primary-foreground dark:text-primary">{stats.pending_bookings}</div>
        </div>
      </div>

      {/* Pending Action Panel */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-xl font-bold">Action Required: Pending Bookings</h2>
          <Link href="/admin/bookings" className="text-sm font-semibold text-primary hover:underline">View All</Link>
        </div>
        
        <PendingBookingsList bookings={pendingBookings} />
      </div>
    </div>
  );
}
