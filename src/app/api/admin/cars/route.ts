import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // We expect the body to contain the car details matching our schema
    const { data, error } = await supabase
      .from("cars")
      .insert([
        {
          brand: body.brand,
          model: body.model,
          year: parseInt(body.year) || new Date().getFullYear(),
          category: body.category,
          daily_rate: parseFloat(body.daily_rate) || 0,
          transmission: body.transmission,
          fuel_type: body.fuel_type,
          seats: parseInt(body.seats) || 5,
          color: body.color,
          description: body.description || null,
          security_deposit: parseFloat(body.security_deposit) || 0,
          extra_km_charge: parseFloat(body.extra_km_charge) || 0,
          free_km_per_day: parseInt(body.free_km_per_day) || 200,
          engine_no: body.engine_no || null,
          chassis_no: body.chassis_no || null,
          image_url: body.image_url || null, // Included the new image URL
          is_available: true
        }
      ])
      .select();

    if (error) {
      // Extensive logging for debugging
      console.error("Supabase Insert Error Code:", error.code);
      console.error("Supabase Insert Error Message:", error.message);
      console.error("Supabase Insert Error Details:", error.details);
      
      // Provide a more helpful error if it's an RLS issue
      if (error.code === '42501') {
        return NextResponse.json({ error: "Row Level Security (RLS) is blocking this insert. Please check your Supabase policies for the 'cars' table." }, { status: 403 });
      }

      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath('/admin/cars');
    return NextResponse.json({ success: true, data: data[0] }, { status: 201 });
    
  } catch (err: any) {
    console.error("API Route Catch Error:", err);
    return NextResponse.json({ error: "Internal Server Error - Check terminal logs" }, { status: 500 });
  }
}
