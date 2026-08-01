import { NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  // We need to fetch bookings with customer and car info
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      customers!bookings_customer_id_fkey(full_name, phone),
      cars!bookings_car_id_fkey(brand, model)
    `)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Map the nested Supabase relation to the flat structure the frontend expects
  const formattedData = data.map((b: any) => ({
    ...b,
    customer_name: b.customers?.full_name,
    customer_phone: b.customers?.phone,
    brand: b.cars?.brand,
    model: b.cars?.model
  }));

  return NextResponse.json(formattedData);
}
