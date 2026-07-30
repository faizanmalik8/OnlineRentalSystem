import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .limit(1)
      .single();

    if (error && error.code !== "PGRST116") { // PGRST116 is no rows returned
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || {});
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // We assume there's only one settings row, with id = 1
    const { data: existing } = await supabase
      .from("settings")
      .select("id")
      .limit(1)
      .single();

    let result;
    
    if (existing) {
      const { data, error } = await supabase
        .from("settings")
        .update(body)
        .eq("id", existing.id)
        .select()
        .single();
        
      if (error) throw error;
      result = data;
    } else {
      // Create first row
      const { data, error } = await supabase
        .from("settings")
        .insert([{ id: 1, ...body }])
        .select()
        .single();
        
      if (error) throw error;
      result = data;
    }

    revalidatePath('/', 'layout'); // clear all cache for settings changes
    return NextResponse.json({ success: true, settings: result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
