"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";

export default function ApproveButton({ encounterId }) {
  const [approving, setApproving] = useState(false);
  const router = useRouter();

  async function handleApprove() {
    setApproving(true);
    try {
      const res = await fetch(`/api/encounters/${encounterId}/approve`, {
        method: "POST",
      });

      if (!res.ok) throw new Error("Failed to approve");

      router.refresh(); // Refresh the server component
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setApproving(false);
    }
  }

  return (
    <button 
      onClick={handleApprove}
      disabled={approving}
      className="bg-primary hover:bg-trust-blue-light text-white font-black px-6 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2 text-sm disabled:opacity-50"
    >
      {approving ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          PROCESSING...
        </span>
      ) : (
        <>
          <CheckCircle size={18} />
          APPROVE & SUBMIT BILLING
        </>
      )}
    </button>
  );
}
