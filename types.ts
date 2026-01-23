
export type Sentiment = 'Angry' | 'Neutral' | 'Frustrated' | 'Happy' | 'Urgent';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Category = 'Billing' | 'Account' | 'Bug' | 'Feature' | 'Other';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface Message {
  id: string;
  sender: 'User' | 'Agent' | 'System';
  text: string;
  timestamp: Date;
}

export interface TicketData {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  description: string;
  status: TicketStatus;
  sentiment: Sentiment;
  priority: Priority;
  category: Category;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  summary?: string;
  aiSuggestedDraft?: string;
}

export interface AppState {
  tickets: TicketData[];
  currentPortal: 'Customer' | 'Agent';
  selectedTicketId: string | null;
}
