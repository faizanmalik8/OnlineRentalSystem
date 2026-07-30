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

    const { data, error } = await supabase
      .from("walk_in_bookings")
      .update(body)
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
