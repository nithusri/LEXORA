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

