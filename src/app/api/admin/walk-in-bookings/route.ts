import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    let query = supabase.from("walk_in_bookings").select("*").order("rental_date_time", { ascending: false });
    
    if (search) {
      query = query.or(`rental_no.ilike.%${search}%, hirer->>name.ilike.%${search}%, hirer->>mobileNo.ilike.%${search}%, hirer->>nicNo.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Generate a unique rental number, e.g., FR-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0,10).replace(/-/g, "");
    const randomStr = Math.floor(1000 + Math.random() * 9000).toString();
    const rental_no = `FR-${dateStr}-${randomStr}`;

    const { data, error } = await supabase
      .from("walk_in_bookings")
      .insert([
        {
          rental_no,
          issued_by: body.issued_by || "Admin",
          status: "pending",
          hirer: body.hirer,
          guarantor: body.guarantor,
          vehicle: body.vehicle,
          rate: body.rate,
          checkout: body.checkout,
          checkin: body.checkin || {}
        }
      ])
      .select();

    if (error) {
      console.error("Supabase Insert Error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Mark the car as unavailable
    if (body.vehicle && body.vehicle.carId) {
      const { error: carError } = await supabase
        .from("cars")
        .update({ is_available: false })
        .eq("id", body.vehicle.carId);
        
      if (carError) {
        console.error("Failed to mark car as unavailable:", carError);
      }
    }

    revalidatePath('/admin/walk-in-bookings');
    return NextResponse.json({ success: true, data: data[0] }, { status: 201 });
  } catch (err: any) {
    console.error("API Route Catch Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
