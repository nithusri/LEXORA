// ============================================================
// lib/case-types.ts
// All types for the Case Detail feature.
// Designed for easy backend swap: replace mock-case-data.ts
// with real API calls without touching these interfaces.
// ============================================================

export interface CaseFact {
  id: string;
  content: string;
  source?: string; // "FIR" | "Client" | "Court record" | "Manual"
  addedAt: string;
}

export interface CaseDocument {
  id: string;
  name: string;
  type: "FIR" | "Contract" | "Petition" | "Affidavit" | "Order" | "Notice" | "Other";
  size: string;
  uploadedAt: string;
  summary?: string;
  url?: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  type: "filing" | "hearing" | "order" | "arrest" | "bail" | "document" | "note";
  outcome?: string;
}

export interface HearingNote {
  id: string;
  date: string;
  court: string;
  judge?: string;
  notes: string;
  nextDate?: string;
  outcome?: "adjourned" | "argued" | "reserved" | "disposed";
}

export interface CaseMemory {
  facts: CaseFact[];
  documents: CaseDocument[];
  timeline: TimelineEvent[];
  hearingNotes: HearingNote[];
  opponentArguments: string[];
}

export interface ApplicableLaw {
  id: string;
  section: string;
  act: string;
  description: string;
  relevance: "primary" | "secondary";
}

export interface SimilarCase {
  id: string;
  title: string;
  court: string;
  year: number;
  citation?: string;
  summary: string;
  outcome: string;
  relevanceScore: number; // 0-100
}

export interface RiskFlag {
  id: string;
  severity: "high" | "medium" | "low";
  title: string;
  description: string;
  recommendation?: string;
}

export interface LegalIntelligence {
  applicableLaws: ApplicableLaw[];
  similarCases: SimilarCase[];
  riskFlags: RiskFlag[];
  confidenceScore: number; // 0-100
}

export interface CaseDetail {
  id: string;
  title: string;
  type: string;
  court: string;
  status: "Active" | "In Progress" | "Hearing Scheduled" | "Drafting" | "Closed" | "Awaiting Documents";
  statusColor: "blue" | "green" | "amber" | "red" | "gray";
  firNumber?: string;
  policeStation?: string;
  judge?: string;
  nextHearing?: string;
  client: string;
  partyDetails?: string;
  summary?: string;
  team?: string[];
  clientPhone?: string;
  clientEmail?: string;
  openedOn: string;
  lastActivity: string;
  memory: CaseMemory;
  intelligence: LegalIntelligence;
}

export type MemoryTab = "facts" | "documents" | "timeline" | "hearingNotes" | "opponentArguments";

export type AIWorkspacePrompt = {
  id: string;
  icon: string;
  label: string;
  prompt: string;
  color: string;
};
