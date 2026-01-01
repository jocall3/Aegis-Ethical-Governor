
import { GoogleGenAI, Type } from "@google/genai";
import { ActionRequest, GovernanceResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const geminiService = {
  /**
   * Generates an AI-driven ethical rationale for a complex decision.
   */
  getEthicalOpinion: async (request: ActionRequest, response: GovernanceResponse) => {
    try {
      const prompt = `
        Analyze the following AI action request and the automated governance decision.
        Provide a professional ethical rationale for why this action was ${response.decision}.
        Consider principles like Fairness, Accountability, Financial Integrity, and Safety.

        Action Details:
        Source: ${request.sourceAI}
        Action: ${request.action}
        Subject Type: ${request.subjectType}
        Payload: ${JSON.stringify(request.payload)}
        Rationale: ${request.rationale}
        Risk Score: ${request.riskScore}
        
        Governance Decision:
        Decision: ${response.decision}
        Reasoning: ${response.reason}
        Policy Violated: ${response.vetoDetails?.policyName || 'None'}

        Output your response as a concise summary for a compliance officer.
      `;

      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      return res.text;
    } catch (error) {
      console.error("Gemini opinion failed:", error);
      return "Unable to generate AI ethical opinion at this time.";
    }
  },

  /**
   * Suggests new policies based on recent trends.
   */
  suggestPolicyRefinement: async (anomalies: string[]) => {
    try {
      const prompt = `
        Based on the following detected anomalies in a financial AI system, suggest one new Ethical Policy Rule (JSON format) to prevent similar issues in the future.
        Anomalies: ${anomalies.join(", ")}
      `;

      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              principleId: { type: Type.STRING },
              suggestedRemediation: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });
      return JSON.parse(res.text);
    } catch (error) {
      return null;
    }
  }
};
