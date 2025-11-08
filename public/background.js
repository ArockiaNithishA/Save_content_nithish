// Conversation Saver - Background Script
// Handles communication between content scripts and side panel

const SUPABASE_URL = 'https://zbbbjxpaklqnnpbzdmif.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpiYmJqeHBha2xxbm5wYnpkbWlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxNjEzMzIsImV4cCI6MjA3NzczNzMzMn0.fKqajmxT-plwtnevhOiHgtA91Z_ujxXI2lcXVB_IJ-w';

// Create context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveToCanvas',
    title: 'Save to Canvas',
    contexts: ['selection']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'saveToCanvas' && info.selectionText) {
    const customTitle = info.selectionText.length > 50 ? info.selectionText.substring(0, 50) + '...' : info.selectionText;
    const domain = new URL(tab.url).hostname;
    
    const textData = {
      id: `context-${Date.now()}-${Math.random()}`,
      type: 'text',
      source: `Text from ${domain}`,
      conversationId: `context-${Date.now()}`,
      turns: [{ user: 'Selected Text', assistant: info.selectionText }],
      currentMessage: info.selectionText,
      url: tab.url,
      title: customTitle,
      timestamp: new Date().toISOString(),
      savedAt: new Date().toISOString()
    };
    
    handleSaveConversation(textData)
      .then(() => {
        chrome.tabs.sendMessage(tab.id, { action: 'showSaveSuccess' });
      })
      .catch(error => {
        chrome.tabs.sendMessage(tab.id, { action: 'showSaveError', error: error.message });
      });
  }
});

// Listen for messages from content scripts and side panel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveConversation') {
    handleSaveConversation(request.data)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === 'getSavedConversations') {
    handleGetSavedConversations()
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === 'deleteConversation') {
    handleDeleteConversation(request.conversationId)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Save a conversation to Supabase
async function handleSaveConversation(conversationData) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/saved_conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        conversation_id: conversationData.id,
        type: conversationData.type,
        source: conversationData.source,
        current_message: conversationData.currentMessage,
        turns: conversationData.turns,
        url: conversationData.url,
        title: conversationData.title,
        timestamp: conversationData.timestamp,
        saved_at: conversationData.savedAt
      })
    });

    if (!response.ok) {
      const error = await response.json();
      if (error.code === '23505') {
        return { message: 'Conversation already saved' };
      }
      throw new Error(error.message || 'Failed to save conversation');
    }

    const data = await response.json();
    
    // Notify side panel to refresh
    chrome.runtime.sendMessage({ action: 'conversationSaved' });
    
    return data[0];
  } catch (error) {
    console.error('Error saving conversation:', error);
    throw error;
  }
}

// Get all saved conversations from Supabase
async function handleGetSavedConversations() {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/saved_conversations?select=*&order=saved_at.desc`,
      {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch saved conversations');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching saved conversations:', error);
    throw error;
  }
}

// Delete a saved conversation from Supabase
async function handleDeleteConversation(conversationId) {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/saved_conversations?id=eq.${conversationId}`,
      {
        method: 'DELETE',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to delete conversation');
    }

    return { message: 'Conversation deleted successfully' };
  } catch (error) {
    console.error('Error deleting conversation:', error);
    throw error;
  }
}
