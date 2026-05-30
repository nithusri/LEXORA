// ============================================================
// lib/mock-case-data.ts
// Rich per-case data for the Case Detail page.
// Backend integration: replace getCaseDetail() with an API call.
// The CaseDetail type contract stays the same.
// ============================================================

import type { CaseDetail } from "./case-types";

const RAJESH_V_STATE: CaseDetail = {
  id: "rajesh-v-state",
  title: "Rajesh Kumar v. State of Maharashtra",
  type: "Criminal — Bail Matter",
  court: "Bombay High Court",
  status: "In Progress",
  statusColor: "blue",
  firNumber: "245/2024",
  policeStation: "Andheri Police Station",
  judge: "Hon. Justice S.K. Sharma",
  nextHearing: "Jan 28, 2024",
  client: "Rajesh Kumar",
  clientPhone: "+91 98765 43210",
  clientEmail: "rajesh.kumar@email.com",
  openedOn: "January 10, 2024",
  lastActivity: "Bail application draft updated",

  memory: {
    facts: [
      {
        id: "f1",
        content:
          "FIR No. 245/2024 registered at Andheri Police Station on 05 Jan 2024 under Sections 420, 467, 468 IPC.",
        source: "FIR",
        addedAt: "Jan 10, 2024",
      },
      {
        id: "f2",
        content:
          "Complainant alleges fraudulent misrepresentation in a property transaction dated November 2023, involving alleged forged sale deed.",
        source: "FIR",
        addedAt: "Jan 10, 2024",
      },
      {
        id: "f3",
        content:
          "Accused: Rajesh Kumar, residing at Flat 12B, Shastri Nagar, Andheri (W), Mumbai. Has been residing at this address for 14 years.",
        source: "Client",
        addedAt: "Jan 10, 2024",
      },
      {
        id: "f4",
        content:
          "Rajesh Kumar was arrested on January 8, 2024 and has been in judicial custody at Arthur Road Jail since Jan 9, 2024.",
        source: "Court record",
        addedAt: "Jan 11, 2024",
      },
      {
        id: "f5",
        content:
          "Client has no prior criminal record. Has deep roots in the community and is the sole breadwinner of a family of four.",
        source: "Client",
        addedAt: "Jan 11, 2024",
      },
      {
        id: "f6",
        content:
          "Investigation Officer: Inspector Suresh Patil. Investigation is ongoing, no chargesheet filed yet.",
        source: "FIR",
        addedAt: "Jan 12, 2024",
      },
      {
        id: "f7",
        content:
          "Co-accused Vikram Mehta was granted bail by the Sessions Court on Jan 14, 2024 under similar circumstances.",
        source: "Court record",
        addedAt: "Jan 15, 2024",
      },
    ],

    documents: [
      {
        id: "doc-001",
        name: "FIR_245_2024.pdf",
        type: "FIR",
        size: "2.4 MB",
        uploadedAt: "Today, 10:30 AM",
        summary:
          "FIR registered at Andheri Police Station under Sections 420 (cheating), 467 (forgery of valuable security), 468 (forgery for purpose of cheating) IPC. Complainant: Suresh Nair. Alleged property value: ₹85 Lakhs.",
      },
      {
        id: "doc-002",
        name: "Remand_Order_Jan09.pdf",
        type: "Order",
        size: "540 KB",
        uploadedAt: "Jan 12, 2024",
        summary:
          "Judicial remand order dated January 9, 2024. Accused remanded to judicial custody for 14 days pending investigation.",
      },
      {
        id: "doc-003",
        name: "Co_Accused_Bail_Order.pdf",
        type: "Order",
        size: "1.2 MB",
        uploadedAt: "Jan 15, 2024",
        summary:
          "Sessions Court bail order for co-accused Vikram Mehta. Granted bail on surety of ₹2 Lakhs. Key ground: investigation substantially complete, no flight risk.",
      },
    ],

    timeline: [
      {
        id: "t1",
        date: "November 15, 2023",
        title: "Alleged property transaction",
        description: "Property sale deed allegedly forged. Complainant Suresh Nair makes payment of ₹85 Lakhs.",
        type: "document",
      },
      {
        id: "t2",
        date: "January 5, 2024",
        title: "FIR Registered",
        description: "FIR No. 245/2024 registered at Andheri PS under Sections 420, 467, 468 IPC.",
        type: "filing",
        outcome: "FIR filed",
      },
      {
        id: "t3",
        date: "January 8, 2024",
        title: "Arrest",
        description: "Rajesh Kumar arrested from his residence at Andheri (W). Produced before magistrate same day.",
        type: "arrest",
      },
      {
        id: "t4",
        date: "January 9, 2024",
        title: "Remand",
        description: "Magistrate grants 14-day judicial custody. Accused sent to Arthur Road Jail.",
        type: "order",
        outcome: "14 days JC",
      },
      {
        id: "t5",
        date: "January 14, 2024",
        title: "Co-accused granted bail",
        description:
          "Sessions Court grants bail to co-accused Vikram Mehta. Strong precedent for parity argument.",
        type: "bail",
        outcome: "Co-accused bailed",
      },
      {
        id: "t6",
        date: "January 15, 2024",
        title: "Bail application filed",
        description: "Regular bail application filed before the Bombay High Court under Section 439 CrPC.",
        type: "filing",
        outcome: "Filed",
      },
      {
        id: "t7",
        date: "January 28, 2024",
        title: "Next hearing",
        description: "Matter listed before Hon. Justice S.K. Sharma for hearing.",
        type: "hearing",
      },
    ],

    hearingNotes: [
      {
        id: "hn1",
        date: "January 15, 2024",
        court: "Bombay High Court",
        judge: "Hon. Justice S.K. Sharma",
        notes:
          "Matter admitted. State sought time to file reply. Court directed State to file reply within 7 days. Next date fixed for Jan 28.",
        nextDate: "January 28, 2024",
        outcome: "adjourned",
      },
    ],

    opponentArguments: [
      "The offence involves serious financial fraud and forgery of valuable documents — bail should be denied in public interest.",
      "Accused is likely to tamper with witnesses; key witnesses reside in the same neighbourhood.",
      "Investigation is still ongoing. Chargesheet not yet filed. Premature to grant bail at this stage.",
      "Complainant has suffered loss of ₹85 Lakhs. Risk of accused pressuring the complainant into compromise.",
      "Co-accused Mehta's bail was granted by Sessions Court — present application is before High Court and State may challenge that order.",
    ],
  },

  intelligence: {
    applicableLaws: [
      {
        id: "law1",
        section: "Section 439",
        act: "CrPC",
        description: "Special powers of High Court or Court of Session regarding bail",
        relevance: "primary",
      },
      {
        id: "law2",
        section: "Section 437",
        act: "CrPC",
        description: "When bail may be taken in case of non-bailable offence",
        relevance: "primary",
      },
      {
        id: "law3",
        section: "Section 420",
        act: "IPC",
        description: "Cheating and dishonestly inducing delivery of property",
        relevance: "secondary",
      },
      {
        id: "law4",
        section: "Section 467",
        act: "IPC",
        description: "Forgery of valuable security, will, etc.",
        relevance: "secondary",
      },
      {
        id: "law5",
        section: "Section 468",
        act: "IPC",
        description: "Forgery for purpose of cheating",
        relevance: "secondary",
      },
      {
        id: "law6",
        section: "Article 21",
        act: "Constitution of India",
        description: "Protection of life and personal liberty — right against pre-trial detention",
        relevance: "primary",
      },
    ],

    similarCases: [
      {
        id: "sc1",
        title: "Sanjay Chandra v. CBI",
        court: "Supreme Court",
        year: 2012,
        citation: "(2012) 1 SCC 40",
        summary:
          "Bail is the rule and jail is the exception. Object of bail is neither punitive nor preventive.",
        outcome: "Bail granted",
        relevanceScore: 94,
      },
      {
        id: "sc2",
        title: "Satender Kumar Antil v. CBI",
        court: "Supreme Court",
        year: 2022,
        citation: "(2022) 10 SCC 51",
        summary:
          "Courts directed not to mechanically refuse bail in non-heinous offences. Specific guidelines issued.",
        outcome: "Guidelines issued",
        relevanceScore: 88,
      },
      {
        id: "sc3",
        title: "State v. Vikram Mehta",
        court: "Sessions Court, Mumbai",
        year: 2024,
        summary:
          "Co-accused in the same FIR granted bail. Key grounds: no prior record, roots in community, investigation substantially complete.",
        outcome: "Bail granted",
        relevanceScore: 97,
      },
    ],

    riskFlags: [
      {
        id: "rf1",
        severity: "medium",
        title: "Jurisdiction issue",
        description:
          "Place of arrest (Andheri) and alleged offence location (Goregaon) are in different police jurisdictions.",
        recommendation: "Address jurisdictional clarity in Para 2 of the application.",
      },
      {
        id: "rf2",
        severity: "high",
        title: "Section 467 IPC — non-bailable",
        description:
          "Forgery of valuable security under S.467 is non-bailable. State will likely argue this strongly.",
        recommendation:
          "Lead with co-accused parity argument. Cite Sanjay Chandra on proportionality.",
      },
      {
        id: "rf3",
        severity: "low",
        title: "Witness influence risk alleged",
        description: "Prosecution may argue accused resides near witnesses. Pre-empt with undertaking.",
        recommendation:
          "Offer condition: no contact with complainant/witnesses as a bail condition.",
      },
    ],

    confidenceScore: 78,
  },
};

const ABC_VS_XYZ: CaseDetail = {
  id: "abc-vs-xyz",
  title: "ABC Pvt. Ltd. vs XYZ Enterprises",
  type: "Civil — Contract Dispute",
  court: "Delhi High Court",
  status: "Hearing Scheduled",
  statusColor: "green",
  client: "ABC Pvt. Ltd.",
  clientEmail: "legal@abcpvtltd.com",
  openedOn: "January 10, 2024",
  lastActivity: "Next hearing: Jan 28, 2024",

  memory: {
    facts: [
      {
        id: "f1",
        content:
          "Service agreement between ABC Pvt. Ltd. and XYZ Enterprises executed on March 15, 2023. Contract value: ₹45 Lakhs.",
        source: "Client",
        addedAt: "Jan 10, 2024",
      },
      {
        id: "f2",
        content:
          "XYZ was obligated to deliver customised ERP software within 90 days (by June 15, 2023). Delivery was not made.",
        source: "Client",
        addedAt: "Jan 10, 2024",
      },
      {
        id: "f3",
        content:
          "Penalty clause: 2% per week for delay. Total delay: approximately 28 weeks. Penalty accrued: ₹25.2 Lakhs.",
        source: "Client",
        addedAt: "Jan 11, 2024",
      },
      {
        id: "f4",
        content:
          "Legal notice sent on October 10, 2023 via registered post. XYZ responded claiming force majeure on Nov 1, 2023.",
        source: "Client",
        addedAt: "Jan 11, 2024",
      },
      {
        id: "f5",
        content:
          "Dispute resolution clause: arbitration, Mumbai seat, ICADR rules. ABC chose to approach court directly — jurisdictional objection expected.",
        source: "Client",
        addedAt: "Jan 12, 2024",
      },
    ],
    documents: [
      {
        id: "doc-001",
        name: "Contract_ABC_XYZ_2023.pdf",
        type: "Contract",
        size: "1.1 MB",
        uploadedAt: "Jan 10, 2024",
        summary:
          "Service agreement. Contract value ₹45 Lakhs. 90-day delivery. 2% per week penalty. Arbitration clause (ICADR, Mumbai).",
      },
      {
        id: "doc-002",
        name: "Legal_Notice_Oct2023.pdf",
        type: "Notice",
        size: "320 KB",
        uploadedAt: "Jan 10, 2024",
      },
      {
        id: "doc-003",
        name: "XYZ_Reply_ForceMajeure.pdf",
        type: "Other",
        size: "210 KB",
        uploadedAt: "Jan 10, 2024",
        summary: "XYZ's reply claiming COVID-19-related supply chain disruptions as force majeure.",
      },
    ],
    timeline: [
      {
        id: "t1",
        date: "March 15, 2023",
        title: "Contract executed",
        description: "Service agreement signed for ₹45L ERP delivery within 90 days.",
        type: "document",
      },
      {
        id: "t2",
        date: "June 15, 2023",
        title: "Delivery deadline missed",
        description: "XYZ fails to deliver software by agreed date.",
        type: "note",
        outcome: "Missed",
      },
      {
        id: "t3",
        date: "October 10, 2023",
        title: "Legal notice sent",
        description: "Notice demanding delivery and payment of accrued penalty.",
        type: "filing",
      },
      {
        id: "t4",
        date: "November 1, 2023",
        title: "Force majeure reply",
        description: "XYZ invokes force majeure citing COVID-19 supply chain disruption.",
        type: "note",
      },
      {
        id: "t5",
        date: "January 10, 2024",
        title: "Suit filed",
        description: "Civil suit filed before Delhi High Court for recovery + damages.",
        type: "filing",
        outcome: "Filed",
      },
      {
        id: "t6",
        date: "January 28, 2024",
        title: "Next hearing",
        description: "First hearing — listing for admission and interim relief.",
        type: "hearing",
      },
    ],
    hearingNotes: [],
    opponentArguments: [
      "Force majeure clause applies — COVID-19 caused unprecedented supply chain disruption beyond XYZ's control.",
      "Arbitration clause is mandatory and binding — court lacks jurisdiction to entertain this suit.",
      "ABC accepted partial delivery in July 2023 by way of email acknowledgment, waiving the penalty.",
      "Penalty clause is unconscionable and amounts to a penalty (not liquidated damages) — not enforceable.",
    ],
  },

  intelligence: {
    applicableLaws: [
      {
        id: "law1",
        section: "Section 73",
        act: "Indian Contract Act, 1872",
        description: "Compensation for loss or damage caused by breach of contract",
        relevance: "primary",
      },
      {
        id: "law2",
        section: "Section 74",
        act: "Indian Contract Act, 1872",
        description: "Compensation for breach of contract where penalty is stipulated",
        relevance: "primary",
      },
      {
        id: "law3",
        section: "Section 32",
        act: "Indian Contract Act, 1872",
        description: "Enforcement of contracts contingent on an event happening",
        relevance: "secondary",
      },
    ],
    similarCases: [
      {
        id: "sc1",
        title: "ONGC v. Saw Pipes Ltd.",
        court: "Supreme Court",
        year: 2003,
        citation: "(2003) 5 SCC 705",
        summary: "Liquidated damages clauses are enforceable without proof of actual loss if genuine pre-estimate.",
        outcome: "Penalty enforced",
        relevanceScore: 91,
      },
    ],
    riskFlags: [
      {
        id: "rf1",
        severity: "high",
        title: "Mandatory arbitration clause",
        description:
          "The contract contains an arbitration clause. Court may refer parties to arbitration under S.8, Arbitration Act.",
        recommendation: "File for interim injunction simultaneously. Argue arbitrability in detail.",
      },
      {
        id: "rf2",
        severity: "medium",
        title: "Partial delivery email acknowledgment",
        description:
          "Client's July email may be read as acceptance of partial delivery, potentially limiting penalty period.",
        recommendation: "Obtain and review the exact email before the hearing.",
      },
    ],
    confidenceScore: 65,
  },
};

const MEHTA_PROPERTY: CaseDetail = {
  id: "mehta-property",
  title: "Mehta Family Property Partition",
  type: "Civil — Property",
  court: "District Court, Pune",
  status: "Drafting",
  statusColor: "amber",
  client: "Suresh Mehta",
  openedOn: "January 8, 2024",
  lastActivity: "Petition draft v2 in progress",
  memory: {
    facts: [
      {
        id: "f1",
        content:
          "Residential property at Plot No. 45, Kalyani Nagar, Pune. Registered value: ₹1.2 Crore. Original sale deed dated 1998.",
        source: "Client",
        addedAt: "Jan 8, 2024",
      },
      {
        id: "f2",
        content:
          "Original owner: Late Ramesh Mehta, deceased on March 10, 2022. Dispute among three legal heirs.",
        source: "Client",
        addedAt: "Jan 8, 2024",
      },
      {
        id: "f3",
        content:
          "Heirs: Suresh Mehta (son, client), Anjali Shah née Mehta (daughter), and Kavita Mehta (widow).",
        source: "Client",
        addedAt: "Jan 8, 2024",
      },
    ],
    documents: [
      {
        id: "doc-001",
        name: "Property_Deed_1998.pdf",
        type: "Other",
        size: "3.7 MB",
        uploadedAt: "Jan 8, 2024",
        summary: "Original 1998 sale deed. Plot No. 45, Kalyani Nagar. Owner: Ramesh Mehta.",
      },
      {
        id: "doc-002",
        name: "Death_Certificate_Ramesh.pdf",
        type: "Other",
        size: "200 KB",
        uploadedAt: "Jan 8, 2024",
      },
    ],
    timeline: [
      {
        id: "t1",
        date: "March 10, 2022",
        title: "Original owner passed away",
        description: "Late Ramesh Mehta passed away intestate (no will).",
        type: "note",
      },
      {
        id: "t2",
        date: "January 8, 2024",
        title: "Partition suit initiated",
        description: "Suresh Mehta engages Lexora. Petition drafting begun.",
        type: "filing",
      },
    ],
    hearingNotes: [],
    opponentArguments: [
      "Widow (Kavita Mehta) claims right to reside in the property during her lifetime — partition should be subject to this right.",
      "Daughter (Anjali Shah) claims equal share as per Hindu Succession Act (amended 2005).",
    ],
  },
  intelligence: {
    applicableLaws: [
      {
        id: "law1",
        section: "Section 8",
        act: "Hindu Succession Act, 1956",
        description: "General rules of succession in case of males",
        relevance: "primary",
      },
      {
        id: "law2",
        section: "Section 6 (amended)",
        act: "Hindu Succession (Amendment) Act, 2005",
        description: "Daughter's right to coparcenary property equal to son",
        relevance: "primary",
      },
    ],
    similarCases: [],
    riskFlags: [
      {
        id: "rf1",
        severity: "medium",
        title: "Daughter's equal share post 2005 amendment",
        description: "Anjali Shah has equal right as son Suresh under 2005 amendment regardless of father's death date.",
        recommendation: "Acknowledge equal share in partition prayer. Focus on modality of partition.",
      },
    ],
    confidenceScore: 72,
  },
};

const SHARMA_DIVORCE: CaseDetail = {
  id: "sharma-divorce",
  title: "Sharma v. Sharma — Divorce Proceedings",
  type: "Family Law",
  court: "Family Court, Mumbai",
  status: "Awaiting Documents",
  statusColor: "red",
  client: "Priya Sharma",
  openedOn: "January 5, 2024",
  lastActivity: "Pending client documents",
  memory: {
    facts: [
      {
        id: "f1",
        content: "Marriage registered on February 14, 2018 at Mumbai Sub-Registrar's office.",
        source: "Client",
        addedAt: "Jan 5, 2024",
      },
      {
        id: "f2",
        content: "Client (Priya) seeking divorce on grounds of cruelty under Section 13(1)(ia) HMA.",
        source: "Client",
        addedAt: "Jan 5, 2024",
      },
      {
        id: "f3",
        content:
          "Awaiting: Marriage certificate, medical records (alleged injury Jan 2023), WhatsApp screenshots, salary slips of respondent for maintenance claim.",
        source: "Manual",
        addedAt: "Jan 5, 2024",
      },
    ],
    documents: [],
    timeline: [
      {
        id: "t1",
        date: "February 14, 2018",
        title: "Marriage",
        description: "Priya and Rajiv Sharma married in Mumbai.",
        type: "document",
      },
      {
        id: "t2",
        date: "January 5, 2024",
        title: "Client consultation",
        description: "First consultation. Documents awaited from client.",
        type: "note",
      },
    ],
    hearingNotes: [],
    opponentArguments: [],
  },
  intelligence: {
    applicableLaws: [
      {
        id: "law1",
        section: "Section 13(1)(ia)",
        act: "Hindu Marriage Act, 1955",
        description: "Divorce on grounds of cruelty",
        relevance: "primary",
      },
      {
        id: "law2",
        section: "Section 24",
        act: "Hindu Marriage Act, 1955",
        description: "Maintenance pendente lite and expenses of proceedings",
        relevance: "primary",
      },
    ],
    similarCases: [],
    riskFlags: [
      {
        id: "rf1",
        severity: "high",
        title: "Documents pending from client",
        description:
          "Cannot file petition without marriage certificate and evidence of cruelty. Case cannot proceed.",
        recommendation: "Follow up urgently with client. Set document submission deadline.",
      },
    ],
    confidenceScore: 40,
  },
};

const CASE_MAP: Record<string, CaseDetail> = {
  "rajesh-v-state": RAJESH_V_STATE,
  "abc-vs-xyz": ABC_VS_XYZ,
  "mehta-property": MEHTA_PROPERTY,
  "sharma-divorce": SHARMA_DIVORCE,
};

// ── Public API ──────────────────────────────────────────────
// Backend swap point: replace this function with a fetch() call.

export function getCaseDetail(id: string): CaseDetail | null {
  return CASE_MAP[id] ?? null;
}

export function getAllCases(): Pick<CaseDetail, "id" | "title" | "type" | "court" | "status" | "statusColor" | "client" | "lastActivity">[] {
  return Object.values(CASE_MAP).map(({ id, title, type, court, status, statusColor, client, lastActivity }) => ({
    id, title, type, court, status, statusColor, client, lastActivity,
  }));
}
