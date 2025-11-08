import { MessageSquare } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8 text-blue-600" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">No saved conversations yet</h3>
      <p className="text-sm text-gray-600 max-w-sm">
        Visit ChatGPT or Google Gemini and click the save button on any conversation to save it here for later viewing.
      </p>
    </div>
  );
}
