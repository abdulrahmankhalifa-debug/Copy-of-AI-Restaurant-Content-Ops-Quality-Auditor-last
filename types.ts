
export interface MenuItem {
  "category name": string;
  "item name en*": string;
  "item name ar*": string;
  "item description ar": string;
  "item description en": string;
  "size name en*": string;
  "size Price*": string;
}

export interface User {
  email: string;
  role: 'admin' | 'editor';
  name?: string;
  lastActive?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
}

export interface SystemStats {
  extractions: number;
  audits: number;
  usersCount: number;
}

// Added AuditResult interface for menu quality audits
export interface AuditResult {
  discrepancies: string[];
  terminologyIssues: string[];
  sortingIssues: string[];
  formattingIssues: string[];
  missingOrExtra: string[];
  summary: string;
}

export enum AppTab {
  Processor = 'processor',
  Auditor = 'auditor',
  Dashboard = 'dashboard'
}
