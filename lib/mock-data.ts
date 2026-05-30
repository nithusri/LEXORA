export type Case = {
  id: string;
  title: string;
  type: string;
  court: string;
  status: string;
  statusColor: "blue" | "green" | "amber" | "red";
  lastActivity: string;
  date: string;
  client: string;
};

export type Draft = {
  id: string;
  title: string;
  type: string;
  court: string;
  status: string;
  updatedAt: string;
  content: string;
};

export type Document = {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  summary?: string;
};

export const MOCK_CASES: Case[] = [
  {
    id: "rajesh-v-state",
    title: "Rajesh Kumar v. State of Maharashtra",
    type: "Criminal — Bail Matter",
    court: "Bombay High Court",
    status: "In Progress",
    statusColor: "blue",
    lastActivity: "Bail application draft updated",
    date: "2024-01-15",
    client: "Rajesh Kumar",
  },
  {
    id: "abc-vs-xyz",
    title: "ABC Pvt. Ltd. vs XYZ Enterprises",
    type: "Civil — Contract Dispute",
    court: "Delhi High Court",
    status: "Hearing Scheduled",
    statusColor: "green",
    lastActivity: "Next hearing: Jan 28, 2024",
    date: "2024-01-10",
    client: "ABC Pvt. Ltd.",
  },
  {
    id: "mehta-property",
    title: "Mehta Family Property Partition",
    type: "Civil — Property",
    court: "District Court, Pune",
    status: "Drafting",
    statusColor: "amber",
    lastActivity: "Petition draft v2 in progress",
    date: "2024-01-08",
    client: "Suresh Mehta",
  },
  {
    id: "sharma-divorce",
    title: "Sharma v. Sharma — Divorce Proceedings",
    type: "Family Law",
    court: "Family Court, Mumbai",
    status: "Awaiting Documents",
    statusColor: "red",
    lastActivity: "Pending client documents",
    date: "2024-01-05",
    client: "Priya Sharma",
  },
];

export const MOCK_DRAFTS: Draft[] = [
  {
    id: "draft-001",
    title: "Bail Application — Rajesh Kumar",
    type: "Bail Application",
    court: "Bombay High Court",
    status: "Ready for Review",
    updatedAt: "2 hours ago",
    content: `IN THE HIGH COURT OF JUDICATURE AT BOMBAY
CRIMINAL MISCELLANEOUS APPLICATION NO. ___ OF 2024

IN THE MATTER OF:
RAJESH KUMAR                                    ...APPLICANT
VERSUS
STATE OF MAHARASHTRA                            ...RESPONDENT

BAIL APPLICATION UNDER SECTION 439 CrPC

MOST RESPECTFULLY SHOWETH:

1. INTRODUCTION
The present application is filed on behalf of the Applicant, Rajesh Kumar, seeking regular bail in connection with FIR No. ___ of 2024, registered at ___ Police Station, under Sections ___ of the Indian Penal Code.

2. BRIEF FACTS
a) The Applicant is a law-abiding citizen with permanent roots in the community.
b) He was arrested on ___ and has been in judicial custody since ___.
c) The allegations against the Applicant are entirely false and fabricated.
d) The Applicant has cooperated fully with the investigating agency.

3. GROUNDS FOR BAIL
a) That the Applicant is not a flight risk and has strong family ties.
b) That there is no apprehension of the Applicant tampering with evidence.
c) That prolonged incarceration would cause irreparable harm.
d) That the Applicant is the sole breadwinner of his family.
e) That the investigation is substantially complete.

4. LEGAL PROVISIONS
This application is maintainable under Section 439 of the Code of Criminal Procedure, 1973.

5. PRAYER
In view of the aforesaid facts and circumstances, it is most respectfully prayed that this Hon'ble Court may be pleased to:

a) Grant regular bail to the Applicant in FIR No. ___ of 2024;
b) Pass such other and further orders as this Hon'ble Court deems fit.

PLACE: Mumbai
DATE: ___

                                    Counsel for the Applicant`,
  },
  {
    id: "draft-002",
    title: "Legal Notice — ABC vs XYZ Contract Breach",
    type: "Legal Notice",
    court: "N/A",
    status: "Draft",
    updatedAt: "Yesterday",
    content: `LEGAL NOTICE

WITHOUT PREJUDICE

To,
XYZ Enterprises,
[Address]

Subject: Legal Notice for Breach of Contract dated ___

Dear Sir/Madam,

Under instructions from and on behalf of my client, ABC Pvt. Ltd., I hereby serve upon you this legal notice as under:

1. That my client entered into a contract with you dated ___ for [description of contract].

2. That as per the terms of the said contract, you were obligated to [specific obligation].

3. That you have failed and neglected to perform your contractual obligations causing loss of Rs. ___ to my client.

4. That my client calls upon you to pay the sum of Rs. ___ within 15 days of receipt of this notice.

5. Failing which, my client shall be constrained to initiate appropriate legal proceedings against you, including civil and criminal action, entirely at your risk and cost.

Yours faithfully,

[Advocate Name]
Counsel for ABC Pvt. Ltd.`,
  },
];

export const MOCK_DOCUMENTS: Document[] = [
  {
    id: "doc-001",
    name: "FIR_245_2024.pdf",
    type: "FIR",
    size: "2.4 MB",
    uploadedAt: "Today, 10:30 AM",
    summary:
      "FIR registered at Andheri Police Station under Sections 420, 467, 468 IPC. Complainant alleges fraudulent misrepresentation in property transaction dated Nov 2023. Accused: Rajesh Kumar. Investigation officer: Inspector Patil.",
  },
  {
    id: "doc-002",
    name: "Contract_ABC_XYZ_2023.pdf",
    type: "Contract",
    size: "1.1 MB",
    uploadedAt: "Yesterday, 3:15 PM",
    summary:
      "Service agreement between ABC Pvt. Ltd. and XYZ Enterprises dated March 2023. Contract value: ₹45 Lakhs. Key clauses: delivery timeline (90 days), penalty clause (2% per week delay), dispute resolution (arbitration, Mumbai). XYZ allegedly failed to deliver by agreed date.",
  },
  {
    id: "doc-003",
    name: "Property_Deed_Mehta.pdf",
    type: "Property Document",
    size: "3.7 MB",
    uploadedAt: "Jan 15, 2024",
    summary:
      "Sale deed for residential property at Pune. Property: Plot No. 45, Kalyani Nagar. Original owner: Late Ramesh Mehta. Dispute between 3 legal heirs regarding partition. Registered value: ₹1.2 Crore. Document dated 1998.",
  },
];
