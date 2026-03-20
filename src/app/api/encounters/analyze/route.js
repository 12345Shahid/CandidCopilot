import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { askGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { doctorNotes } = await request.json();

    if (!doctorNotes || !doctorNotes.trim()) {
      return NextResponse.json({ error: "Doctor notes are required" }, { status: 400 });
    }

    const extractionPrompt = `You are an AI assistant for a Medical Coding platform. Extract the patient name and date from the following doctor's notes. Return ONLY valid JSON, no markdown.
Notes:
"""
${doctorNotes}
"""
Return this exact JSON format:
{ "patientName": "string", "encounterDate": "YYYY-MM-DD" }`;

    const extractionResponse = await askGemini(extractionPrompt);

    let extractedData;
    try {
      extractedData = JSON.parse(extractionResponse.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim());
    } catch {
      return NextResponse.json({ error: "AI failed to parse the encounter notes." }, { status: 422 });
    }

    const { patientName } = extractedData;

    const { data: rules } = await supabase.from('insurance_rules').select('*');
    const rulesContext = (rules || []).map(r => `[${r.rule_code}]: ${r.requirement_description}`).join("\n");

    const analysisPrompt = `You are an expert Medical Coder. Analyze the following encounter notes and determine the correct ICD-10 billing codes. Compare against Insurance Rules.
DOCTOR NOTES:
${doctorNotes}

INSURANCE BILLING RULES:
${rulesContext}

Task:
Return ONLY valid JSON, no markdown. Format:
{ "icd10Codes": "string", "confidenceScore": number, "reasoning": "Detailed explanation", "missingDocumentation": "string or null", "status": "Coded" or "Flagged" }
Set status to "Flagged" if missing docs or confidence < 70, otherwise "Pending Review".`;

    const analysisResponse = await askGemini(analysisPrompt);

    let analysis;
    try {
      analysis = JSON.parse(analysisResponse.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim());
    } catch {
      analysis = {
        icd10Codes: "TBD", confidenceScore: 50,
        reasoning: "AI analysis completed but parsing failed.",
        missingDocumentation: null, status: "Flagged"
      };
    }

    const { data: encounter, error: encError } = await supabase
      .from('medical_encounters')
      .insert([{
        patient_name: patientName,
        doctor_notes: doctorNotes,
        status: analysis.status,
        ai_confidence_score: analysis.confidenceScore
      }])
      .select().single();

    if (encError || !encounter) throw encError;

    await supabase.from('billing_submissions').insert([{
      encounter_id: encounter.id,
      generated_icd10_codes: analysis.icd10Codes,
      ai_reasoning: analysis.reasoning,
      is_approved: false
    }]);

    return NextResponse.json({
      encounterId: encounter.id,
      patientName: encounter.patient_name,
      status: encounter.status,
      confidenceScore: encounter.ai_confidence_score,
      reasoning: analysis.reasoning,
      icd10Codes: analysis.icd10Codes
    });

  } catch (err) {
    console.error("Encounter analysis error:", err);
    return NextResponse.json({ error: "Internal server error during analysis" }, { status: 500 });
  }
}
