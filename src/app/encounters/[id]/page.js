import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabase";
import ApproveButton from "@/components/ApproveButton";
import { 
  ArrowLeft, 
  Stethoscope, 
  FileText, 
  ShieldCheck, 
  CheckCircle,
  AlertTriangle,
  ClipboardList
} from "lucide-react";

const statusStyles = {
  "Pending Review": "badge-pending",
  "Coded": "badge-coded",
  "Flagged": "badge-flagged",
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const dynamic = 'force-dynamic';

export default async function EncounterDetailPage({ params }) {
  const { id } = await params;

  // Attempt to parse UUID
  const isUUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id);
  if (!isUUID) notFound();

  const { data: encounter } = await supabase
    .from("medical_encounters")
    .select("*")
    .eq("id", id)
    .single();

  if (!encounter) notFound();

  const { data: submissions } = await supabase
    .from("billing_submissions")
    .select("*")
    .eq("encounter_id", id)
    .order("created_at", { ascending: false })
    .limit(1);

  const latestSubmission = submissions?.[0];

  const confidenceColor =
    encounter.ai_confidence_score >= 90
      ? "#0d9488"
      : encounter.ai_confidence_score >= 75
      ? "#10b981"
      : encounter.ai_confidence_score >= 50
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex items-center justify-between">
        <Link href="/encounters" className="inline-flex items-center gap-2 text-sm font-bold text-trust-blue hover:text-soft-teal transition-colors">
          <ArrowLeft size={16} />
          BACK TO ENCOUNTERS
        </Link>
        <div className="text-[11px] font-bold text-muted-foreground tracking-widest uppercase">
          Encounter ID: {encounter.id.split('-')[0]}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-clinical-border shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black tracking-tight text-trust-blue-dark">
              {encounter.patient_name}
            </h1>
            <Badge className={`clinical-badge ${statusStyles[encounter.status] || ""}`}>
              {encounter.status}
            </Badge>
          </div>
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Stethoscope size={14} className="text-slate-400" />
            Clinical Encounter indexed on {formatDate(encounter.created_at)}
          </p>
        </div>
        
        {encounter.status !== "Coded" && (
          <ApproveButton encounterId={encounter.id} />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
              <CardHeader className="px-6 py-4 border-b border-clinical-border bg-clinical-gray/30">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-trust-blue-dark flex items-center gap-2">
                  <FileText size={16} className="text-trust-blue" />
                  Clinical Encounter Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="p-5 rounded-2xl bg-clinical-gray/50 border border-clinical-border text-sm leading-relaxed text-slate-700 font-medium whitespace-pre-wrap">
                  {encounter.doctor_notes}
                </div>
              </CardContent>
            </Card>

            {latestSubmission && (
              <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
                <CardHeader className="px-6 py-4 border-b border-clinical-border bg-trust-blue/5">
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-trust-blue-dark flex items-center gap-2">
                    <ShieldCheck size={16} className="text-trust-blue" />
                    AI Coding Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="text-xs font-black text-trust-blue uppercase mb-3 tracking-tight">Suggested ICD-10 Billing Codes</h3>
                    <div className="flex flex-wrap gap-2">
                      {(latestSubmission.generated_icd10_codes || "").split(',').map((code, i) => (
                        <div key={i} className="px-4 py-2 bg-white border border-trust-blue/20 rounded-xl shadow-sm text-trust-blue font-bold text-sm">
                          {code.trim()}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Separator className="bg-clinical-border/50" />
                  
                  <div>
                    <h3 className="text-xs font-black text-trust-blue uppercase mb-3 tracking-tight">AI Reasoning & Clinical Rationale</h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                      {latestSubmission.ai_reasoning}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
            <CardHeader className="px-5 py-3 border-b border-clinical-border bg-clinical-gray/30">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-trust-blue-dark">AI Confidence Score</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex flex-col items-center">
                <div className="relative w-32 h-32">
                  <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="10" fill="none" className="text-slate-100" />
                    <circle cx="50" cy="50" r="42" stroke={confidenceColor} strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={`${(encounter.ai_confidence_score / 100) * 264} 264`} className="transition-all duration-1000 ease-out shadow-lg" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black tracking-tighter" style={{ color: confidenceColor }}>
                      {encounter.ai_confidence_score}%
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-clinical-gray border border-clinical-border shadow-inner">
                  {encounter.ai_confidence_score >= 75 ? <CheckCircle size={14} className="text-soft-teal" /> : <AlertTriangle size={14} className="text-amber-500" />}
                  <span className="text-[10px] font-black text-trust-blue uppercase">
                    {encounter.ai_confidence_score >= 90 ? "OPTIMIZED CODING" : encounter.ai_confidence_score >= 75 ? "REVIEW RECOMMENDED" : "MANUAL REVIEW REQUIRED"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
            <CardHeader className="px-5 py-3 border-b border-clinical-border bg-clinical-gray/30 text-trust-blue-dark">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <ClipboardList size={14} />
                Medical File Info
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Patient Name</p>
                <p className="text-sm font-black text-trust-blue">{encounter.patient_name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Encounter Date</p>
                <p className="text-sm font-semibold text-slate-700">{formatDate(encounter.created_at)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Revenue Status</p>
                <p className="text-sm font-semibold text-slate-700">{encounter.status}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
