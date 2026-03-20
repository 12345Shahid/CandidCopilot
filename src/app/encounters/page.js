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
  Plus,
  Search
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

export default async function AllEncountersPage({ searchParams }) {
  const statusFilter = (await searchParams)?.status || "All";

  let query = supabase.from("medical_encounters").select("*").order("created_at", { ascending: false });
  if (statusFilter !== "All") {
    query = query.eq('status', statusFilter);
  }

  const { data: encountersData } = await query;
  const encounters = encountersData || [];

  const statuses = ["All", "Pending Review", "Coded", "Flagged"];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-trust-blue">Patient Encounters</h1>
          <p className="text-muted-foreground mt-1">
            {encounters.length} clinical records indexed
          </p>
        </div>
        <Link
          href="/encounters/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-trust-blue-light text-white font-bold text-sm rounded-lg transition-all shadow hover:shadow-lg"
        >
          <Plus size={18} />
          New Encounter
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap bg-clinical-gray/50 p-1.5 rounded-xl border border-clinical-border w-fit">
        {statuses.map((s) => (
          <Link
            key={s}
            href={s === "All" ? "/encounters" : `/encounters?status=${encodeURIComponent(s)}`}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === s
                ? "bg-white text-trust-blue shadow-sm border border-clinical-border"
                : "text-muted-foreground hover:text-trust-blue hover:bg-white/50"
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-clinical-gray/30">
              <TableRow className="border-clinical-border hover:bg-transparent">
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground pl-6">Patient Name</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">Date</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">Status</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">AI Confidence</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {encounters.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic">
                    <div className="flex flex-col items-center gap-2">
                      <Search size={32} className="opacity-20" />
                      <p>No encounters found matching the criteria.</p>
                    </div>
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
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                          <div className="h-full rounded-full transition-all" style={{ width: `${encounter.ai_confidence_score || 0}%`, backgroundColor: encounter.ai_confidence_score >= 90 ? "#0d9488" : encounter.ai_confidence_score >= 75 ? "#10b981" : encounter.ai_confidence_score >= 50 ? "#f59e0b" : "#ef4444" }} />
                        </div>
                        <span className="text-[11px] font-bold text-muted-foreground">{encounter.ai_confidence_score || 0}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Link href={`/encounters/${encounter.id}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-trust-blue hover:text-soft-teal transition-colors">
                        REVIEW & CODE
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
