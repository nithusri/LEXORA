// ---------------------------------------------------------------------------
// Lexora AI — Mock responses
//
// getMockAIResponse: ONLY used when OpenRouter API is completely unavailable.
// It is NOT a keyword router. It returns one honest fallback message.
//
// generateDraftContent: used by /drafts page (no AI API needed there).
// ---------------------------------------------------------------------------

export function getMockAIResponse(_userMessage: string): string {
  return `I'm having trouble connecting to the AI service right now.

Please check that your **OPENROUTER_API_KEY** is set correctly in your environment variables, then refresh and try again.

In the meantime, you can use the [Drafts Generator](/drafts) to generate bail applications, legal notices, and petitions without an AI connection.`;
}

export function generateDraftContent(params: {
  caseType: string;
  court: string;
  clientName: string;
  opponentName: string;
  facts: string;
  relief: string;
}): string {
  const { caseType, court, clientName, opponentName, facts, relief } = params;
  const year = new Date().getFullYear();
  const client = clientName || "[Client Name]";
  const opponent = opponentName || "[Opposite Party]";

  if (caseType.toLowerCase().includes("bail")) {
    const isAnticipatory = caseType.toLowerCase().includes("anticipatory");
    const section = isAnticipatory ? "438" : "439";
    const appType = isAnticipatory ? "ANTICIPATORY BAIL APPLICATION" : "BAIL APPLICATION";
    return `IN THE ${court.toUpperCase()}
CRIMINAL MISCELLANEOUS APPLICATION NO. ___ OF ${year}

IN THE MATTER OF:
${client.toUpperCase()}                        ...APPLICANT
VERSUS
STATE                                          ...RESPONDENT

${appType} UNDER SECTION ${section} Cr.P.C.

MOST RESPECTFULLY SHOWETH:

1. INTRODUCTION

The present application is preferred on behalf of the Applicant, ${client}, seeking ${isAnticipatory ? "anticipatory bail" : "regular bail"} in the matter arising from FIR No. ___ of ${year}, registered at ___ Police Station, under Sections ___ of the Indian Penal Code / Bharatiya Nyaya Sanhita.

2. BRIEF FACTS

${facts}

3. GROUNDS

(i)   That the Applicant is presumed innocent until proven guilty, and no conviction has been recorded against him/her.

(ii)  That the Applicant is a permanent resident with deep roots in the local community and is not a flight risk. His/her family, residence, and livelihood are situated at ___, and there is no apprehension of his/her absconding.

(iii) That the investigation is substantially complete, and the possibility of the Applicant tampering with evidence or influencing witnesses is remote.

(iv)  That the Applicant has no prior criminal record and has always cooperated with the investigating agency.

(v)   That prolonged detention without conviction amounts to pre-trial punishment and violates the Applicant's fundamental right under Article 21 of the Constitution of India.

(vi)  That bail has been granted to co-accused persons similarly placed, and the Applicant is entitled to parity.

4. CASES RELIED UPON

(i)   Sanjay Chandra v. Central Bureau of Investigation, (2012) 1 SCC 40
      "The object of bail is neither punitive nor preventive."

(ii)  Satender Kumar Antil v. Central Bureau of Investigation, (2022) 10 SCC 51
      The Supreme Court issued specific directions on grant of bail and urged courts not to
      mechanically refuse bail in non-heinous offences.

(iii) Arnesh Kumar v. State of Bihar, (2014) 8 SCC 273
      Arrest is not mandatory even in cognizable offences; necessity must be assessed.

5. PRAYER

In view of the foregoing, the Applicant most respectfully prays that this Hon'ble Court be pleased to:

(a)  ${relief || `Grant ${isAnticipatory ? "anticipatory bail" : "regular bail"} to the Applicant in connection with FIR No. ___ of ${year}`};

(b)  Fix surety / personal bond on such conditions as this Hon'ble Court deems appropriate; and

(c)  Pass any other order as this Hon'ble Court may deem fit and proper in the interest of justice.

                                          AND FOR THIS ACT OF KINDNESS,
                                          THE APPLICANT AS IN DUTY BOUND
                                          SHALL EVER PRAY.

PLACE: _______________
DATE:  ${new Date().toLocaleDateString("en-IN")}

                                          ______________________
                                          COUNSEL FOR APPLICANT
                                          Enroll. No. ___`;
  }

  if (caseType.toLowerCase().includes("notice")) {
    return `LEGAL NOTICE
(Without Prejudice)

Date: ${new Date().toLocaleDateString("en-IN")}

To,
${opponent}
[Address]
[City, State — PIN]

Sent via: Registered Post A.D. + Email

SUBJECT: Legal notice demanding ${relief || "[specific relief]"}

Sir / Madam,

Under instructions from and on behalf of my client, ${client}, I hereby serve upon you this legal notice:

1. BACKGROUND

${facts}

2. YOUR DEFAULT

Despite being legally obligated to ${relief || "[perform the obligation]"}, you have failed, neglected, and refused to comply, causing wrongful loss to my client.

3. DEMAND

You are hereby called upon to ${relief || "[remedy the breach]"} within 15 (fifteen) days of receipt of this notice, failing which my client will be constrained to initiate appropriate legal proceedings — civil and/or criminal — against you before the competent court or forum, entirely at your risk and costs, without any further notice.

4. RESERVATION

All rights of my client, including any right to claim damages, interest, and costs, are expressly reserved.

You are advised to treat this notice with urgency.

Yours faithfully,

______________________
[Advocate's Name]
Advocate — ${court}
Enroll. No.: ___
Contact: ___

c.c.: ${client} (client, for records)`;
  }

  // Default — general petition / plaint
  return `IN THE ${court.toUpperCase()}
[PETITION / SUIT] NO. ___ OF ${year}

${client.toUpperCase()}                        ...PETITIONER / PLAINTIFF
VERSUS
${opponent.toUpperCase()}                      ...RESPONDENT / DEFENDANT

[TYPE OF PETITION / SUIT UNDER APPLICABLE PROVISION]

MOST RESPECTFULLY SHOWETH:

1. PARTIES

1.1  The Petitioner / Plaintiff, ${client}, is [description of party — individual / company / firm].

1.2  The Respondent / Defendant, ${opponent}, is [description of party].

2. JURISDICTION

This Hon'ble Court has the jurisdiction to try and entertain this matter by virtue of [applicable jurisdictional provision].

3. CAUSE OF ACTION

The cause of action for filing the present matter arose on ___ when [specific triggering event / act / omission].

4. FACTS

${facts}

5. GROUNDS

(i)   [First legal ground with applicable provision]

(ii)  [Second ground — statutory right or duty breached]

(iii) [Third ground — equity and good conscience / irreparable harm]

6. DOCUMENTS RELIED UPON

(a)  [Document 1 — description]
(b)  [Document 2 — description]
(c)  [Any other supporting document]

7. PRAYER

In view of the above facts, grounds, and documents, the Petitioner / Plaintiff most respectfully prays that this Hon'ble Court be pleased to:

(a)  ${relief || "[Grant the relief prayed for]"};

(b)  Grant interim / ad-interim ex-parte stay during the pendency of this matter;

(c)  Award costs of this proceeding to the Petitioner / Plaintiff; and

(d)  Pass such other and further orders as this Hon'ble Court may deem fit.

VERIFICATION

I, ${client}, do hereby solemnly affirm and verify that the contents of the above petition are true to my knowledge and belief, and nothing material has been concealed or misstated.

Verified at ___ on ${new Date().toLocaleDateString("en-IN")}.

                                          ______________________
                                          Petitioner / Plaintiff

Through:
______________________
[Advocate's Name]
Enroll. No.: ___`;
}
