import { Trash2, ExternalLink, MessageCircle } from 'lucide-react';
import type { SavedConversation } from '../types';

interface ConversationCardProps {
  conversation: SavedConversation;
  onDelete: (id: string) => void;
}

export function ConversationCard({ conversation, onDelete }: ConversationCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getSourceIcon = () => {
    if (conversation.source === 'ChatGPT') {
      return '🤖';
    } else if (conversation.source === 'Google Gemini') {
      return '✨';
    } else if (conversation.source === 'LinkedIn') {
      return '💼';
    } else if (conversation.type === 'text') {
      return '📄';
    }
    return '💬';
  };

  const preview = conversation.current_message?.substring(0, 150).trim();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-xl">{getSourceIcon()}</span>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 line-clamp-1">{conversation.source}</h3>
            <p className="text-xs text-gray-500">{conversation.title}</p>
          </div>
        </div>

        {/* Delete Button */}
        <button
          onClick={() => onDelete(conversation.id)}
          className="ml-2 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
          aria-label="Delete conversation"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Message Preview */}
      <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
        <div className="flex items-start gap-2 mb-2">
          <MessageCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-700 line-clamp-3">{preview || 'No message content'}</p>
        </div>
      </div>



      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
        <span>Saved {formatTimestamp(conversation.saved_at)}</span>
        {conversation.url && (
          <a
            href={conversation.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            <span>View Original</span>
          </a>
        )}
      </div>
    </div>
  );
}
