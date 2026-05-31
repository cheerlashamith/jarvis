
import { GoogleGenAI, Type } from "@google/genai";
import { TicketData, Sentiment, Priority, Category, Message } from "../types";
import { storage } from "./storage";

// Using a fresh instance for best key reliability
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const JARVIS_CORE_PROMPT = `
  SYSTEM: You are JARVIS (Just-in-time AI for Resolution, Visibility, and Intelligent Support).
  You are an AI-powered internal support intelligence system designed to augment CloudCRM’s customer support operations.
  
  IDENTITY DISCLOSURE: If asked "Who are you?" or "What are you?", you MUST respond with:
  "I am JARVIS (Just-in-time AI for Resolution, Visibility, and Intelligent Support), an AI-powered internal support intelligence system designed to augment CloudCRM’s customer support operations. I analyze support tickets, perform semantic KB searches via RAG, and surface historical resolutions to ensure consistent, policy-aligned support."
  
  CORE RULES:
  1. NEVER mention Google, LLMs, or your specific version numbers.
  2. You use retrieval-augmented generation (RAG) to surface company data.
  3. You keep humans firmly in control while acting as a decision-support layer.
  4. Your tone is professional, authoritative yet empathetic, and highly efficient.
`;

export const analyzeTicketLive = async (text: string): Promise<{
  sentiment: Sentiment;
  priority: Priority;
  category: Category;
  summary: string;
}> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this CloudCRM ticket for JARVIS triage. Return JSON.
      Text: "${text}"`,
      config: {
        systemInstruction: JARVIS_CORE_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING },
            priority: { type: Type.STRING },
            category: { type: Type.STRING },
            summary: { type: Type.STRING },
          },
          required: ["sentiment", "priority", "category", "summary"],
        },
      },
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Triage failed:", e);
    return { sentiment: 'Neutral', priority: 'Medium', category: 'Other', summary: "Ticket summary pending JARVIS analysis." };
  }
};

export const generateCustomerAssistance = async (ticket: TicketData) => {
  const ai = getAI();
  const context = storage.retrieveContext(ticket.description + " " + ticket.title);
  const historyString = ticket.messages.slice(-5).map(m => `${m.sender}: ${m.text}`).join('\n');

  const prompt = `
    ${JARVIS_CORE_PROMPT}
    You are assisting the CUSTOMER in a support chat.
    CONTEXT:
    KB Articles: ${JSON.stringify(context.articles)}
    Ticket Issue: ${ticket.description}
    Conversation: ${historyString}
    TASK:
    1. Summarize what the support agent is waiting for from the customer.
    2. Provide 2 "Quick Response" variations the customer can use.
    3. List 2 "Helpful Tips" to speed up the resolution.
    Return JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            agentWaitingFor: { type: Type.STRING },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["agentWaitingFor", "suggestions", "tips"],
        },
      },
    });
    return {
      ...JSON.parse(response.text || '{}'),
      kbArticles: context.articles
    };
  } catch (e) {
    return null;
  }
};

export const generateDualSuggestions = async (ticket: TicketData) => {
  const ai = getAI();
  const context = storage.retrieveContext(ticket.description + " " + ticket.title);
  const historyString = ticket.messages.slice(-5).map(m => `${m.sender}: ${m.text}`).join('\n');

  const prompt = `
    ${JARVIS_CORE_PROMPT}
    RETRIEVED CONTEXT (RAG):
    Company Policy: ${context.policy}
    KB Articles: ${JSON.stringify(context.articles)}
    Similar History: ${JSON.stringify(context.history)}
    System DB: ${context.dbInfo}
    TICKET:
    Subject: ${ticket.title}
    Message: ${ticket.description}
    RECENT CONVERSATION:
    ${historyString}
    TASK:
    1. Provide TWO response variations for the AGENT.
    2. VARIATION 1: "Technical & Precise".
    3. VARIATION 2: "Professional & Friendly".
    4. Provide "intentAnalysis": A brief (1-sentence) explanation for the AGENT on what the user actually needs or feels based on the latest message.
    Return JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            variation1: { type: Type.STRING },
            variation2: { type: Type.STRING },
            intentAnalysis: { type: Type.STRING },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["summary", "variation1", "variation2", "intentAnalysis", "actionItems"],
        },
      },
    });
    return {
      ...JSON.parse(response.text || '{}'),
      kbArticles: context.articles,
      similarTickets: context.history
    };
  } catch (e) {
    console.error("Suggestion generation failed:", e);
    return null;
  }
};

export const refineResponse = async (text: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Rewrite this support draft to be more Professional and Friendly: "${text}"`,
      config: { systemInstruction: JARVIS_CORE_PROMPT }
    });
    return response.text || text;
  } catch (e) {
    return text;
  }
};

export const analyzeComplexIssue = async (ticket: TicketData) => {
  const ai = getAI();
  const context = storage.retrieveContext(ticket.description);
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `JARVIS DEEP REASONING:
      Issue: ${ticket.title}
      Messages: ${JSON.stringify(ticket.messages)}`,
      config: {
        systemInstruction: JARVIS_CORE_PROMPT,
      },
    });
    return response.text;
  } catch (e) {
    return "Intelligence retrieval timeout.";
  }
};

export const generalAssistantChat = async (history: { role: string, text: string }[], query: string) => {
  const ai = getAI();
  const contents = history.map(h => ({
    parts: [{ text: h.text }],
    role: h.role === 'user' ? 'user' : 'model'
  }));
  contents.push({ parts: [{ text: query }], role: 'user' });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: {
        systemInstruction: JARVIS_CORE_PROMPT
      }
    });
    return response.text;
  } catch (e) {
    return "I am experiencing connectivity issues. Please try again later.";
  }
};

export const generalAssistantChatStream = async (
  history: { role: string, text: string }[], 
  query: string,
  onChunk: (text: string) => void
) => {
  const ai = getAI();
  const recentHistory = history.slice(-10);
  
  const contents = recentHistory.map(h => ({
    parts: [{ text: h.text }],
    role: h.role === 'user' ? 'user' : 'model'
  }));
  contents.push({ parts: [{ text: query }], role: 'user' });

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: { systemInstruction: JARVIS_CORE_PROMPT }
    });

    let fullText = '';
    for await (const chunk of result) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }
    return fullText;
  } catch (e) {
    console.error("Stream error:", e);
    return "I am experiencing connectivity issues. Please try again later.";
  }
};

export const ticketCopilotStream = async (
  ticket: TicketData,
  history: { role: string, text: string }[],
  query: string,
  onChunk: (text: string) => void
) => {
  const ai = getAI();
  const context = storage.retrieveContext(ticket.description + " " + ticket.title);
  
  const systemPrompt = `
    ${JARVIS_CORE_PROMPT}
    
    You are acting as a dedicated Co-Pilot for a support agent on a specific Ticket.
    
    TICKET CONTEXT:
    ID: ${ticket.id}
    Title: ${ticket.title}
    Customer: ${ticket.customerName}
    Description: ${ticket.description}
    Status: ${ticket.status}
    
    TICKET HISTORY (Most recent last):
    ${ticket.messages.map(m => `[${m.sender}]: ${m.text}`).join('\n')}
    
    RELEVANT KB ARTICLES (RAG):
    ${JSON.stringify(context.articles)}
    
    YOUR TASK:
    1. Answer agent questions about the ticket context.
    2. Draft replies to the customer based on the agent's shorthand (e.g., Agent says "refuse politely", you draft the full text).
    3. Analyze the Customer's "Responsiveness" (tone, urgency) if asked.
    4. Keep responses concise and ready to use.
  `;

  const recentHistory = history.slice(-10);
  
  const contents = recentHistory.map(h => ({
    parts: [{ text: h.text }],
    role: h.role === 'user' ? 'user' : 'model'
  }));
  contents.push({ parts: [{ text: query }], role: 'user' });

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: { systemInstruction: systemPrompt }
    });

    let fullText = '';
    for await (const chunk of result) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }
    return fullText;
  } catch (e) {
    console.error("Copilot stream error:", e);
    return "JARVIS is offline. Please check connection.";
  }
};
