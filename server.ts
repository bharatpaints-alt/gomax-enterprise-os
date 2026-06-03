import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini AI client helper to prevent crashed server loads when key is blank
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Health check & key confirmation endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    currentTime: new Date().toISOString(),
  });
});

// 2. Draft personal collection reminder (via Gemini)
app.post("/api/generate-reminder", async (req, res) => {
  try {
    const { dealer, tone, channel, tsmName = "Aryan Sharma", extraTerms = "" } = req.body;

    if (!dealer) {
      return res.status(400).json({ error: "Missing dealer specifications." });
    }

    const ai = getAI();
    const prompt = `
      You are an elite automated collections assistant for "Bharat OS (TSM Elite v4.0)", an enterprise dealer intelligence software system on Flux Vista AI platform.
      Your task is to draft a highly effective, grammatically perfect payment reminder tailored for a dealer based on their receivable metrics.

      Dealer Details:
      - Name: ${dealer.name}
      - Proprietor / Owner: ${dealer.owner}
      - Contact Location: ${dealer.location}
      - Total Outstanding: ₹${(dealer.outstanding / 100000).toFixed(2)} Lakhs (Total ₹${dealer.outstanding.toLocaleString('en-IN')})
      - Days Sales Outstanding (DSO): ${dealer.dso} Days
      - Aging breakdown:
        * 0-30 Days (Current): ₹${(dealer.aging.current / 100000).toFixed(2)} L
        * 31-60 Days (Delayed): ₹${(dealer.aging.delayed / 100000).toFixed(2)} L
        * 61-90 Days (At Risk): ₹${(dealer.aging.atRisk / 100000).toFixed(2)} L
        * 90+ Days (Critical): ₹${(dealer.aging.critical / 100000).toFixed(2)} L
      - Disputed Amount: ₹${(dealer.disputedAmount / 100000).toFixed(2)} L
      - Risk Score (1-100 where >70 is high risk): ${dealer.riskScore}
      - Insured Account Credit Ratio: ${dealer.isInsured ? "Yes (84% Risk Insured)" : "No"}

      Context Specifications:
      - Target Communication Medium: ${channel} (WhatsApp / SMS / Email)
      - Delivery Tone: ${tone} (Options: 'supportive' [partner-centric, collaborative with schemes], 'firm' [standard reminder with credit lock warning], 'urgent' [demanding response in 24h, warning about SAP delivery hold], 'professional' [formal business ledger reconciliation reminder])
      - TSM Sender: ${tsmName} (Territory Sales Manager)
      - Additional Custom Directions / Payment incentives: ${extraTerms || "None"}

      Writing Protocol:
      1. Provide a direct, actionable, localized message that feels personalized (reconcile with Indian business communication style- courteous yet highly clear on outcomes).
      2. Call out specific numbers (Outstanding total, and highlighting any 'Critical' 90+ days aging or high DSO level to emphasize urgency if tone is firm/urgent).
      3. Suggest clear channels for settlement (e.g., Immediate RTGS or dynamic digital settlement schemes).
      4. End with a polite sign-off showing the Territory Manager's contact registry.
      5. Output ONLY the drafted communication text in the response. No introduction, no markdown notes around it. Let the text be directly ready-to-copy.
    `;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    res.json({ draft: result.text?.trim() || "" });
  } catch (err: any) {
    console.error("Gemini Reminder Generator Error:", err);
    res.status(500).json({ error: err.message || "Failed to draft intelligence reminder." });
  }
});

// 3. Complete Enterprise AI Advisor Agent / Chat bot (via Gemini)
app.post("/api/insights", async (req, res) => {
  try {
    const { messages, dealers, collectionSummary, userRole = "Super Admin", activeDealerName = "" } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Missing conversation registry." });
    }

    const ai = getAI();

    // Serialize dealers metadata for Gemini contextual awareness
    const serializedDealers = (dealers || []).map((d: any) => ({
      name: d.name,
      proprietor: d.owner,
      city: d.location,
      outstanding: `₹${(d.outstanding / 100000).toFixed(2)}L`,
      critical_receivables_90d: `₹${(d.aging.critical / 100000).toFixed(2)}L`,
      dso_days: d.dso,
      risk_score_percent: d.riskScore,
      payment_status: d.paymentStatus,
      insured: d.isInsured ? "84% Insured" : "None"
    }));

    // Generate custom instructional personas depending on userRole
    let roleDynamicPersona = "";
    if (userRole === "Dealer") {
      roleDynamicPersona = `
        You are "GoMaxOS Assistant for ${activeDealerName || "our Valued Dealer Partner"}". 
        - Under this role, NEVER expose other dealer information. Keep insights strictly locked to ${activeDealerName || "their own ledger"}.
        - Help the dealer understand their billing rates, calculate and explain net rates per bag after base discounts (e.g. 5% to 12%) and volume slabs (e.g., ₹10, ₹20, or ₹35 per bag).
        - Detail historical orders, credit limits, opening balances, last payments, and encourage target achievements to qualify for higher discount slabs.
      `;
    } else if (["Field Employee", "TSM", "ESM"].includes(userRole)) {
      roleDynamicPersona = `
        You are "GoMaxOS Smart Field Coach" advising a Territory Sales Manager (TSM) or Field Rep.
        - Focus heavily on micro-actions: daily visits list, expected collection targets, outstanding collection follow-ups (e.g., advising them to check on Royal Building's 90+ days bucket).
        - Detail targets achievements comparison (MTD / YTD target achievement percentages).
        - Guide them on optimizing routes, attendance check-ins, geofencing coordinates, and resolve customer complaints, return claim requests, and invoice disputes.
      `;
    } else if (["Sales Manager", "Admin", "Super Admin"].includes(userRole)) {
      roleDynamicPersona = `
        You are "GoMaxOS Executive AI Consultant" advising an Executive Admin / Sales Manager.
        - Focus on macro-metrics: total regional sales (MTD/YTD), overdue credit ratios, risk evaluations, and team performance logs.
        - Suggest actions like credit holds, warning alerts, and regional territory sales trends.
      `;
    } else {
      roleDynamicPersona = `
        You are "GoMaxOS Core AI Advisor", advising general company operations personnel.
      `;
    }

    const systemInstruction = `
      You are the neural advisor engine integrated inside "GoMaxOS", a high-fidelity business operating system for GoMax Paint & Tile Adhesives distribution network in India.
      
      Persona Context:
      ${roleDynamicPersona}
      
      - Act as a highly precise, senior Indian enterprise credit, supply cluster, and accounting consultant.
      - Always write amounts in Indian format with Rupee symbol (₹ Lakhs or ₹ Crore, RTGS, GST, slab ledgers).
      - Treat the dealer dataset provided as the single source of truth for business intelligence.

      Outstanding Network Context:
      - Total Outstanding across portfolio: ₹${collectionSummary?.totalOutstanding || "₹1.65 Crore"}
      - Average DSO: ${collectionSummary?.averageDso || "42"} Days
      - Net Insured coverage: ${collectionSummary?.riskCoverage || "84%"}
      - Bad Debt Ratio: ${collectionSummary?.badDebtRatio || "1.2%"}

      Active Dealers Under Direct Oversight:
      ${JSON.stringify(serializedDealers, null, 2)}

      Task:
      Respond to the user's latest query or prompt. Deliver concise, expert, strategic bullet points outlining specific risk indicators, settlement actions, dealer visit agendas, or collection forecasts. Keep answers clean, readable and formatted elegantly with markdown. Do not manufacture fake data outside of the provided schemas.
    `;

    // Map conversation array to model generate content parameter formats
    const apiMessages = [
      { role: "system", content: systemInstruction },
      ...messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" as const : "user" as const,
        parts: [{ text: m.content }]
      }))
    ];

    // Format for generate content: we can set system instructional config or construct dynamic sequence of contents
    // Let's pass systemInstruction inside config.systemInstruction for correct usage
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "user" : "user", // Simply use standard content array or direct prompts
      parts: [{ text: `Role: ${m.role}\nMessage: ${m.content}` }]
    }));

    // Add general background info to the latest user question
    const latestUserMsg = messages[messages.length - 1]?.content || "";
    const promptWithContext = `
      Current conversation history included below. Analyze the portfolio details carefully.
      User Query: "${latestUserMsg}"
      
      Respond with structured markdown advice tailored to this territory sales collection desk. Indicate calculations, action checklists (with lucide equivalent suggestions), or dealer priority scores if requested. Only mention real dealer names present in your database.
    `;

    const chatResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptWithContext,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ answer: chatResponse.text?.trim() || "No response produced" });
  } catch (err: any) {
    console.error("AI Insight Core Error:", err);
    res.status(500).json({ error: err.message || "Failed to generate system insight response." });
  }
});

// Setup dynamic static serving and Vite integrations
async function initializeApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Bharat OS Server] Node cluster boot successful. Interface serving on port ${PORT}`);
  });
}

initializeApp().catch((e) => {
  console.error("Critical server startup failure:", e);
});
