import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { data, error } = await supabase
      .from("walk_in_bookings")
      .select("*")
      .eq("id", resolvedParams.id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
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
    
    // Create the final payload to update, excluding rawPhotoData
    const payload = { ...body };
    delete payload.rawPhotoData;

    if (payload.hirer) {
      payload.hirer.photoUrl = finalPhotoUrl;
    }

    const { data, error } = await supabase
      .from("walk_in_bookings")
      .update(payload)
      .eq("id", resolvedParams.id)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // If marked as completed, make the car available again
    if (body.status === 'completed' && data[0].vehicle?.carId) {
       await supabase
        .from("cars")
        .update({ is_available: true })
        .eq("id", data[0].vehicle.carId);
    }

    revalidatePath('/admin/walk-in-bookings');
    revalidatePath('/admin/cars'); // since car availability changed
    return NextResponse.json({ success: true, data: data[0] });
  } catch (err: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const { error } = await supabase
      .from("walk_in_bookings")
      .delete()
      .eq("id", resolvedParams.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath('/admin/walk-in-bookings');
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
