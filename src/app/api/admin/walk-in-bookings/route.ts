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
    
    let finalPhotoUrl = body.hirer?.photoUrl || "";

    // If there's raw base64 photo data, upload it using the admin client (bypasses RLS)
    if (body.rawPhotoData) {
      try {
        const base64Data = body.rawPhotoData.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        const fileName = `hirer-${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("walk-in-bookings")
          .upload(fileName, buffer, { 
            contentType: "image/jpeg",
            upsert: false
          });

        if (uploadError) {
          console.error("Storage upload error in API:", uploadError);
        } else if (uploadData) {
          const { data: { publicUrl } } = supabase.storage
            .from("walk-in-bookings")
            .getPublicUrl(fileName);
          finalPhotoUrl = publicUrl;
        }
      } catch (e) {
        console.error("Failed to process base64 image", e);
      }
    }
    
    // Generate a unique rental number, e.g., FR-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0,10).replace(/-/g, "");
    const randomStr = Math.floor(1000 + Math.random() * 9000).toString();
    const rental_no = `FR-${dateStr}-${randomStr}`;

    // Update the hirer object with the new photo URL
    const hirerData = {
      ...body.hirer,
      photoUrl: finalPhotoUrl
    };

    const { data, error } = await supabase
      .from("walk_in_bookings")
      .insert([
        {
          rental_no,
          issued_by: body.issued_by || "Admin",
          status: "pending",
          hirer: hirerData,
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

    // Sync Customer
    if (body.hirer && body.hirer.mobileNo) {
      // Check if customer exists
      const { data: existingCustomer } = await supabase
        .from("customers")
        .select("id")
        .eq("phone", body.hirer.mobileNo)
        .limit(1)
        .single();

      if (!existingCustomer) {
        await supabase.from("customers").insert([{
          full_name: body.hirer.name || 'Unknown',
          phone: body.hirer.mobileNo,
          cnic: body.hirer.nicNo || null,
          address: body.hirer.address || null,
        }]);
      }
    }

    // Removed: Mark the car as unavailable
    // The client requested that cars represent Models (not physical single inventory), 
    // so booking a car should not automatically make the model unavailable for others.

    revalidatePath('/admin/walk-in-bookings');
    return NextResponse.json({ success: true, data: data[0] }, { status: 201 });
  } catch (err: any) {
    console.error("API Route Catch Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
