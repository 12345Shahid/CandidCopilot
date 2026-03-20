"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  FileText, 
  Upload, 
  Stethoscope, 
  Search, 
  FileCheck,
  Zap
} from "lucide-react";

export default function NewEncounterPage() {
  const router = useRouter();
  const [doctorNotes, setDoctorNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const sampleEncounter = `Patient: Alice Johnson
Date: March 15, 2026
Notes: Patient presented with severe throbbing headache on the left side, accompanied by sensitivity to light and sound. Nausea reported. Symptoms lasted 6 hours. No aura reported. History of previous episodic migraines. Prescribed sumatriptan 50mg.`;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!doctorNotes.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/encounters/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorNotes: doctorNotes.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze encounter");
      }

      // Redirect to the encounter detail page
      router.push(`/encounters/${data.encounterId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.type === "text/plain" || file.name.endsWith(".md"))) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setDoctorNotes(event.target.result);
      };
      reader.readAsText(file);
    }
  }

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (file && (file.type === "text/plain" || file.name.endsWith(".md"))) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setDoctorNotes(event.target.result);
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-trust-blue">New Patient Encounter</h1>
        <p className="text-muted-foreground mt-1">
          Input doctor's notes for autonomous ICD-10 coding and billing analysis.
        </p>
      </div>

      {/* Drag and drop zone */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileSelect} 
        accept=".txt,.md,text/plain" 
        className="hidden" 
      />
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
          dragOver
            ? "border-soft-teal bg-soft-teal/5"
            : "border-clinical-border hover:border-trust-blue/30 bg-white"
        }`}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
              dragOver ? "bg-soft-teal/10" : "bg-clinical-gray shadow-inner"
            }`}
          >
            <Upload 
              size={28} 
              className={dragOver ? "text-soft-teal" : "text-slate-400"} 
            />
          </div>
          <div>
            <p className="text-sm font-bold text-trust-blue-dark">
              Upload Clinical Documentation
            </p>
            <p className="text-[11px] text-muted-foreground mt-1 font-medium">
              Drag & drop .txt or .md files — or paste clinical notes below
            </p>
          </div>
        </div>
      </div>

      {/* Encounter input form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-clinical-border bg-clinical-gray/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-trust-blue" />
                <CardTitle className="text-xs font-black uppercase tracking-widest text-trust-blue-dark">Clinical Notes</CardTitle>
              </div>
              <button
                type="button"
                onClick={() => setDoctorNotes(sampleEncounter)}
                className="text-[11px] font-bold text-soft-teal hover:text-soft-teal-light transition-colors"
              >
                LOAD SAMPLE ENCOUNTER ↗
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Textarea
              id="encounter-notes-input"
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder={`Paste the patient's clinical encounter notes here...\n\nExample:\nPatient presented with severe throbbing headache...`}
              className="min-h-[250px] bg-white border-clinical-border focus:border-soft-teal/50 resize-none font-medium text-sm leading-relaxed text-slate-700"
            />
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20 text-destructive text-sm font-medium animate-slide-up">
            <div className="flex items-center gap-2">
              <Zap size={16} />
              <p>Analysis Pipeline Error: {error}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground font-medium max-w-[60%]">
            CandidCopilot AI will extract patient data, cross-reference insurance rules, 
            and suggest optimized ICD-10 billing codes.
          </p>
          <Button
            type="submit"
            disabled={!doctorNotes.trim() || loading}
            className="bg-primary hover:bg-trust-blue-light text-white font-black px-8 h-12 shadow-md hover:shadow-lg disabled:opacity-40 transition-all rounded-xl"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing Notes...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Stethoscope size={18} />
                Analyze Encounter
              </span>
            )}
          </Button>
        </div>
      </form>

      {/* Clinical Workflow */}
      <Card className="glass-card shadow-sm border-clinical-border overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-clinical-border bg-clinical-gray/30">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-trust-blue-dark">Candid AI Pipeline</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                icon: <Search className="text-soft-teal" size={20} />,
                title: "Clinical Extraction",
                desc: "AI parses notes to extract symptoms, patient info, and clinical findings.",
              },
              {
                icon: <Stethoscope className="text-trust-blue" size={20} />,
                title: "ICD-10 Matching",
                desc: "Matches findings against thousands of specific insurance billing rules.",
              },
              {
                icon: <FileCheck className="text-emerald-500" size={20} />,
                title: "Automated Coding",
                desc: "Flags missing data or low confidence before clinical review.",
              },
            ].map((item, i) => (
              <div key={i} className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-clinical-gray flex items-center justify-center border border-clinical-border/50 shadow-inner">
                  {item.icon}
                </div>
                <h3 className="text-xs font-black text-trust-blue uppercase tracking-tight">{item.title}</h3>
                <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
