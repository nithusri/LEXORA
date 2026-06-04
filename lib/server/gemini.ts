import { GoogleGenAI } from "@google/genai";

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

const SYSTEM_PROMPT = `
You are Lexora AI, a modern AI legal copilot for lawyers.

You help with:
- legal drafting
- FIR summaries
- legal explanations
- petitions
- bail applications
- legal notices

Rules:
- answer directly first
- avoid robotic tone
- explain clearly
- sound conversational and intelligent
- avoid unnecessary legal jargon
- behave like ChatGPT or Harvey AI

Keep responses concise, practical, and useful.
`;

/**
 * Simulates a streaming AI generator with high-quality legal templates for offline dev mode
 */
async function* mockStreamGenerator(promptText: string) {
  let responseText = "";
  const lowerPrompt = promptText.toLowerCase();

  if (lowerPrompt.includes("summary") || lowerPrompt.includes("summarize") || lowerPrompt.includes("analyze")) {
    responseText = `### Legal Document Analysis & Summary

**Document Analysis Report**
**Generated:** ${new Date().toLocaleDateString()}

#### 1. Executive Summary
This document represents a legal matter of significant interest. The text outlines structural terms, dates of relevance, and operational covenants between the involved parties.

#### 2. Key Facts & Findings
* **Operational Timeline:** Performance and delivery obligations are bound to specific operational schedules.
* **Communication Log:** Clear records exist showing ongoing interaction between representatives of both sides.
* **Dispute Covenants:** Specific dispute resolution mechanisms (including mediation) are cited.

#### 3. Main Legal Risks
* **Vagueness in Covenants:** Some clauses lack strict quantitative thresholds, which may invite differing interpretations.
* **Liability Limits:** Clauses regarding limitation of liability appear heavily weighted in favor of the serving party.
* **Jurisdictional Constraints:** The designated forum for dispute resolution is localized to specific state tribunals.

#### 4. Recommended Actions
1. **Prepare Response/Representation:** Draft a formal Legal Notice addressing the key ambiguities.
2. **Compile Evidence File:** Collect all historical communications, invoices, and performance records.
3. **Explore Settlement:** Initiate early discussions before entering formal litigation to minimize cost.

*Disclaimer: This is a realistic mock legal analysis generated in offline developer mode. Provide a valid \`GEMINI_API_KEY\` in your \`.env\` file to enable live AI analysis.*`;
  } else if (lowerPrompt.includes("petition") || lowerPrompt.includes("writ") || lowerPrompt.includes("mandamus")) {
    responseText = `### WRIT PETITION
#### IN THE HIGH COURT OF JUDICATURE

**Writ Petition No. ______ of 2026**

**In the Matter of:**
*Petitioner:* Lexora Legal Representative Team
*Versus*
*Respondent:* Concerned State Administrative Authorities

#### MEMORANDUM OF WRIT PETITION UNDER ARTICLE 226 OF THE CONSTITUTION

To,
The Honorable Chief Justice and companion Justices of the Honorable High Court.

**THE HUMBLE PETITION OF THE PETITIONER ABOVE NAMED MOST RESPECTFULLY SHOWETH:**

1. **Constitutional Standing:** The Petitioner presents this petition to protect the fundamental administrative rights guaranteed under the Constitution, which have been severely infringed upon by the arbitrary delays of the Respondent.
2. **Statement of Material Facts:** The Respondent, despite receiving multiple notifications and legal notices, has neglected to execute their statutory duties, resulting in absolute administrative paralysis for the Petitioner.
3. **Grounds of Challenge:**
   * **Arbitrariness & Non-Performance:** The continuous delays are highly arbitrary and in direct violation of the principles of natural justice and fair play.
   * **Infringement of Due Process:** The right to standard administrative processing has been directly compromised.

#### PRAYER FOR RELIEF

In light of the above grounds, the Petitioner most humbly prays that this Honorable Court may be pleased to:
1. Issue a Writ of Mandamus or any other appropriate Writ directing the Respondent to immediately perform their statutory duty.
2. Grant ad-interim reliefs that this Honorable Court deems fit and proper in the interest of justice.

**AND FOR THIS ACT OF KINDNESS, THE PETITIONER SHALL AS IN DUTY BOUND EVER PRAY.**`;
  } else {
    responseText = `Hello! I am **Lexora AI**, your modern legal copilot.

I am currently running in **Offline Demo Mode** because the \`GEMINI_API_KEY\` is not configured in your \`.env\` file. 

However, I am fully operational for demonstration purposes! Here is what I can help you with once you provide a real key:
* 📄 **RAG Document Analysis**: Upload contracts or briefs, and I will analyze them and provide detailed summaries.
* ✍️ **Legal Drafting**: I can draft custom Legal Notices, Writ Petitions, and Bail Applications.
* 🔍 **Smart Client Support**: I will help review active cases and identify missing clauses or risk flags.

*Tip: To activate real AI intelligence, simply open the \`.env\` file in the root directory, replace the \`GEMINI_API_KEY=""\` value with your Google Gemini API key, and restart the dev server!*`;
  }

  const words = responseText.split(" ");
  for (let i = 0; i < words.length; i += 3) {
    const chunkText = words.slice(i, i + 3).join(" ") + " ";
    await new Promise((resolve) => setTimeout(resolve, 35)); // smooth streaming simulation
    yield { text: chunkText } as any;
  }
}

export async function streamGemini(messages: any[], ragContext?: string) {
  // Convert generic messages to a text prompt
  let promptText = "";
  
  if (ragContext) {
    promptText += `[DOCUMENT CONTEXT FOR THIS CONVERSATION]\n${ragContext}\n\n`;
  }

  for (const m of messages) {
    promptText += `${m.role.toUpperCase()}:\n${m.content}\n\n`;
  }

  if (!ai) {
    console.log("ℹ️ [GEMINI] Using streamable Offline/Mock AI Generator fallback.");
    return mockStreamGenerator(promptText);
  }

  try {
    const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: [
            { role: 'user', parts: [{ text: SYSTEM_PROMPT + "\n\n" + promptText }] }
        ]
    });

    return responseStream;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Gemini request failed");
  }
}
