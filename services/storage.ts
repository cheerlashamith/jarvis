
import { TicketData, Message } from '../types';
import { DUMMY_KB, DUMMY_HISTORICAL_TICKETS } from '../constants';

const TICKETS_KEY = 'cloudcrm_tickets_v1';

const COMPANY_POLICY = `
JARVIS INTERNAL OPERATING PROCEDURES (CONFIDENTIAL):
1. PERSONA: You are JARVIS (Just-in-time AI for Resolution, Visibility, and Intelligent Support).
2. MISSION: Augment CloudCRM support via automated sentiment analysis, semantic triage, and RAG.
3. BILLING PROTOCOL: The 14-day refund policy is non-negotiable. 100% refund only if usage is below 10% (Verified via MongoDB).
4. TECHNICAL PROTOCOL: Sync issues require "Force Metadata Sync". DB 403 errors require MongoDB Atlas IP Whitelisting.
5. IDENTITY: If asked who you are, you must state your full acronym name and purpose as an internal support augmentation tool.
`;

export const storage = {
  saveTicket: (ticket: TicketData) => {
    const tickets = storage.getTickets();
    const existingIndex = tickets.findIndex(t => t.id === ticket.id);
    if (existingIndex > -1) {
      tickets[existingIndex] = ticket;
    } else {
      tickets.unshift(ticket);
    }
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  },

  saveTicketBatch: (tickets: TicketData[]) => {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  },

  getTickets: (): TicketData[] => {
    const data = localStorage.getItem(TICKETS_KEY);
    return data ? JSON.parse(data) : [];
  },

  retrieveContext: (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    // Semantic Retrieval Simulation
    const articles = DUMMY_KB.filter(kb => 
      lowerQuery.includes(kb.title.toLowerCase()) || 
      kb.content.toLowerCase().split(' ').some(word => word.length > 4 && lowerQuery.includes(word))
    ).slice(0, 3);

    const history = DUMMY_HISTORICAL_TICKETS.filter(h => 
      lowerQuery.includes(h.title.toLowerCase()) ||
      h.resolution.toLowerCase().split(' ').some(word => word.length > 5 && lowerQuery.includes(word))
    ).slice(0, 2);

    return {
      policy: COMPANY_POLICY,
      articles,
      history,
      dbInfo: "Active Node: MongoDB Atlas (us-east-1) Cluster: CloudCRM_Production_v4"
    };
  }
};
