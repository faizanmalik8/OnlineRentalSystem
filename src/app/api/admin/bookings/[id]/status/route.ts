import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";
export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { status } = await req.json();
    
    const { error } = await supabase.from("bookings").update({ status }).eq("id", resolvedParams.id);
    if (error) throw error;

    // Fetch the booking to get the car_id and end_date
    const { data: booking } = await supabase.from("bookings").select("car_id, end_date").eq("id", resolvedParams.id).single();
    
    if (booking) {
      if (status === "confirmed") {
        await supabase.from("cars").update({ is_available: false, available_from: booking.end_date }).eq("id", booking.car_id);
      } else if (["completed", "returned", "cancelled"].includes(status)) {
        await supabase.from("cars").update({ is_available: true, available_from: null }).eq("id", booking.car_id);
      }
    }

    revalidatePath('/admin/bookings');
    revalidatePath('/admin/cars'); // since car availability changed
    return NextResponse.json({ message: "Status updated successfully" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
