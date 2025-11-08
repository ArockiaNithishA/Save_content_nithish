import { useEffect, useState } from 'react';
import { MessageSquare, Loader2, AlertCircle } from 'lucide-react';
import { ConversationCard } from './components/ConversationCard';
import { EmptyState } from './components/EmptyState';
import type { SavedConversation } from './types';

type FilterType = 'all' | 'chatgpt' | 'gemini' | 'linkedin' | 'text';

function App() {
  const [conversations, setConversations] = useState<SavedConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    loadConversations();
    
    // Listen for new conversations being saved
    const handleMessage = (message: any) => {
      if (message.action === 'conversationSaved') {
        loadConversations();
      }
    };
    
    chrome.runtime.onMessage.addListener(handleMessage);
    
    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError(null);

      chrome.runtime.sendMessage(
        { action: 'getSavedConversations' },
        (response) => {
          if (response?.success) {
            setConversations(response.data || []);
          } else {
            setError(response?.error || 'Failed to load conversations');
          }
          setLoading(false);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    if (!confirm('Delete this conversation?')) return;

    try {
      chrome.runtime.sendMessage(
        { action: 'deleteConversation', conversationId },
        (response) => {
          if (response?.success) {
            setConversations(conversations.filter(c => c.id !== conversationId));
          } else {
            alert(response?.error || 'Failed to delete');
          }
        }
      );
    } catch (err) {
      alert('Failed to delete conversation');
    }
  };

  const getFilteredConversations = () => {
    if (filter === 'all') {
      return conversations;
    }
    return conversations.filter(c => c.type === filter);
  };

  const filteredConversations = getFilteredConversations();
  const chatgptCount = conversations.filter(c => c.type === 'chatgpt').length;
  const geminiCount = conversations.filter(c => c.type === 'gemini').length;
  const linkedinCount = conversations.filter(c => c.type === 'linkedin').length;
  const textCount = conversations.filter(c => c.type === 'text').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Conversation Saver</h1>
              <p className="text-sm text-gray-600">
                {conversations.length} {conversations.length === 1 ? 'conversation' : 'conversations'} saved
              </p>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('chatgpt')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
                filter === 'chatgpt'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              ChatGPT ({chatgptCount})
            </button>
            <button
              onClick={() => setFilter('gemini')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
                filter === 'gemini'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Gemini ({geminiCount})
            </button>
            <button
              onClick={() => setFilter('linkedin')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
                filter === 'linkedin'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              LinkedIn ({linkedinCount})
            </button>
            <button
              onClick={() => setFilter('text')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${
                filter === 'text'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Text ({textCount})
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error loading conversations</h3>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <button
              onClick={loadConversations}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : filteredConversations.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4 max-w-2xl mx-auto">
            {filteredConversations.map(conversation => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                onDelete={handleDeleteConversation}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
