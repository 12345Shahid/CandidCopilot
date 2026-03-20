import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request, { params }) {
  try {
    const { id } = await params;

    const { error: billingError } = await supabase
      .from('billing_submissions')
      .update({ is_approved: true })
      .eq('encounter_id', id);

    if (billingError) {
      console.error("Failed to approve billing:", billingError);
      return NextResponse.json(
        { error: "Failed to approve billing" },
        { status: 500 }
      );
    }

    const { error: encounterError } = await supabase
      .from('medical_encounters')
      .update({ status: 'Coded' })
      .eq('id', id);

    if (encounterError) {
      console.error("Failed to update encounter status:", encounterError);
      return NextResponse.json(
        { error: "Failed to update encounter status" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Encounter approved and coded" });
  } catch (err) {
    console.error("Approve error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
