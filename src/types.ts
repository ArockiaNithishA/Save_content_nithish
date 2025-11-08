export interface SavedConversation {
  id: string;
  conversation_id: string;
  type: string;
  source: string;
  current_message: string;
  turns: Array<{ user?: string; assistant?: string; content?: string; sender?: string }>;
  url: string;
  title: string;
  timestamp: string;
  saved_at: string;
  created_at?: string;
}
