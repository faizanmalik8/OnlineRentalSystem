import { NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const [{ count: total_cars }, { count: available_cars }, { count: pending_bookings }] = await Promise.all([
    supabase.from("cars").select("*", { count: 'exact', head: true }),
    supabase.from("cars").select("*", { count: 'exact', head: true }).eq("is_available", true),
    supabase.from("bookings").select("*", { count: 'exact', head: true }).eq("status", "pending")
  ]);

  const booked_cars = (total_cars || 0) - (available_cars || 0);

  return NextResponse.json({
    total_cars: total_cars || 0,
    available_cars: available_cars || 0,
    booked_cars,
    pending_bookings: pending_bookings || 0
  });
}
