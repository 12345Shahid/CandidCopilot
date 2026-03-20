import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { 
  ClipboardCheck, 
  AlertCircle, 
  Stethoscope, 
  Clock,
  Plus
} from "lucide-react";

const statusStyles = {
  "Pending Review": "badge-pending",
  "Coded": "badge-coded",
  "Flagged": "badge-flagged",
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { data: encountersData } = await supabase
    .from("medical_encounters")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);
  const encounters = encountersData || [];

  const { count: totalEncounters } = await supabase.from("medical_encounters").select("*", { count: 'exact', head: true });
  const { count: codedCount } = await supabase.from("medical_encounters").select("*", { count: 'exact', head: true }).eq('status', 'Coded');
  const { count: pendingCount } = await supabase.from("medical_encounters").select("*", { count: 'exact', head: true }).eq('status', 'Pending Review');
  const { count: flaggedCount } = await supabase.from("medical_encounters").select("*", { count: 'exact', head: true }).eq('status', 'Flagged');

  const metrics = [
    {
      title: "Total Encounters",
      value: totalEncounters || 0,
      subtitle: "Processed this month",
      icon: <Stethoscope className="text-trust-blue" size={20} />,
      accentColor: "rgba(15, 76, 129, 0.08)",
      borderColor: "rgba(15, 76, 129, 0.15)",
    },
    {
      title: "Ready for Billing",
      value: codedCount || 0,
      subtitle: "Successfully coded",
      icon: <ClipboardCheck className="text-soft-teal" size={20} />,
      accentColor: "rgba(13, 148, 136, 0.08)",
      borderColor: "rgba(13, 148, 136, 0.15)",
    },
    {
      title: "Pending Review",
      value: pendingCount || 0,
      subtitle: "Awaiting AI analysis",
      icon: <Clock className="text-amber-500" size={20} />,
      accentColor: "rgba(245, 158, 11, 0.08)",
      borderColor: "rgba(245, 158, 11, 0.15)",
    },
    {
      title: "Flagged Encounters",
      value: flaggedCount || 0,
      subtitle: "Requires attention",
      icon: <AlertCircle className="text-rose-500" size={20} />,
      accentColor: "rgba(244, 63, 94, 0.08)",
      borderColor: "rgba(244, 63, 94, 0.15)",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-trust-blue">Provider Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Autonomous Medical Coding & Revenue Cycle Overview
          </p>
        </div>
        <Link
          href="/encounters/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-trust-blue-light text-white font-bold text-sm rounded-lg transition-all shadow hover:shadow-md"
        >
          <Plus size={18} />
          New Encounter
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((card, i) => (
          <Card key={card.title} className="glass-card overflow-hidden transition-all hover:scale-[1.02] duration-300">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{card.title}</p>
                  <p className="text-3xl font-black tracking-tighter text-trust-blue-dark">{card.value}</p>
                  <p className="text-[11px] text-muted-foreground font-medium">{card.subtitle}</p>
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: card.accentColor, border: `1px solid ${card.borderColor}` }}>
                  {card.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="glass-card shadow-sm border-clinical-border">
        <CardHeader className="px-6 py-4 border-b border-clinical-border bg-clinical-gray/50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold text-trust-blue-dark">Recent Patient Encounters</CardTitle>
            <Link href="/encounters" className="text-[11px] font-bold text-soft-teal hover:underline tracking-tight">VIEW ALL RECORDS →</Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-clinical-gray/30">
              <TableRow className="border-clinical-border hover:bg-transparent">
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground pl-6">Patient Name</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">Date</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">Status</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">AI Confidence</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground pr-6 text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {encounters.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">
                    No clinical encounters indexed.
                  </TableCell>
                </TableRow>
              ) : (
                encounters.map((encounter) => (
                  <TableRow key={encounter.id} className="border-clinical-border group hover:bg-clinical-gray/50 transition-colors">
                    <TableCell className="font-bold text-trust-blue pl-6">{encounter.patient_name}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-500">{formatDate(encounter.created_at)}</TableCell>
                    <TableCell>
                      <Badge className={`clinical-badge ${statusStyles[encounter.status] || ""}`}>{encounter.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div className="h-full rounded-full transition-all" style={{ width: `${encounter.ai_confidence_score}%`, backgroundColor: encounter.ai_confidence_score >= 90 ? "#0d9488" : encounter.ai_confidence_score >= 75 ? "#10b981" : encounter.ai_confidence_score >= 50 ? "#f59e0b" : "#ef4444" }} />
                        </div>
                        <span className="text-[11px] font-bold text-muted-foreground">{encounter.ai_confidence_score}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Link href={`/encounters/${encounter.id}`} className="text-xs font-bold text-trust-blue hover:text-soft-teal transition-colors">
                        Review Notes
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
