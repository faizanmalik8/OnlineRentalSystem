import { NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, startDate, endDate, paymentMethod, paymentProofUrl, carId, totalPrice } = body;

    if (!name || !phone || !startDate || !endDate || !carId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Check if user exists by email (if provided) or phone
    let userId;
    let existingUser = null;

    if (email) {
      const { data } = await supabase.from("customers").select("id").eq("email", email).single();
      existingUser = data;
    }

    if (!existingUser) {
      const { data } = await supabase.from("customers").select("id").eq("phone", phone).single();
      existingUser = data;
    }

    if (existingUser) {
      userId = existingUser.id;
      // Optionally update their info
      const updates: any = { full_name: name, phone };
      if (email) updates.email = email;
      await supabase.from("customers").update(updates).eq("id", userId);
    } else {
      const { data: newUser, error: userError } = await supabase
        .from("customers")
        .insert([{ full_name: name, email: email || null, phone }])
        .select()
        .single();
      
      if (userError) {
        return NextResponse.json({ error: `User creation failed: ${userError.message}` }, { status: 500 });
      }
      userId = newUser.id;
    }

    // 2. Create the booking
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .insert([{
        customer_id: userId,
        car_id: carId,
        start_date: startDate,
        end_date: endDate,
        total_amount: totalPrice,
        status: 'pending', // Always pending for admin review
        payment_method: paymentMethod,
        payment_proof_url: paymentProofUrl
      }])
      .select()
      .single();

    if (bookingError) {
      return NextResponse.json({ error: `Booking failed: ${bookingError.message}` }, { status: 500 });
    }

    // Note: status is set to 'pending' by default in DB, which is fine.

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
