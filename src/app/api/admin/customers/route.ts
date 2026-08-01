import { NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("customers")
      .select(`
        id,
        full_name,
        email,
        phone,
        created_at,
        bookings ( id )
      `)
      .order("created_at", { ascending: false });

    const { data: walkIns, error: walkInError } = await supabase
      .from("walk_in_bookings")
      .select("hirer");

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const formattedData = data.map((u: any) => {
      let walkInCount = 0;
      let walkInName = "";
      
      if (walkIns) {
        walkIns.forEach((w: any) => {
          try {
            const hirerObj = typeof w.hirer === 'string' ? JSON.parse(w.hirer) : (w.hirer || {});
            const wPhone = hirerObj.mobileNo?.toString().trim();
            const uPhone = u.phone?.toString().trim();
            
            if (wPhone && uPhone && wPhone === uPhone) {
              walkInCount++;
              if (!walkInName && hirerObj.name) {
                walkInName = hirerObj.name;
              }
            }
          } catch (e) {
            // Ignore parse errors for malformed JSON
          }
        });
      }

      return {
        ...u,
        name: u.full_name || walkInName, // Fallback to walk-in name if customer has no full_name
        total_bookings: (u.bookings ? u.bookings.length : 0) + walkInCount
      };
    });

    return NextResponse.json(formattedData);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
