// Content Saver - ChatGPT Content Script
const SAVE_BUTTON_CLASS = 'content-saver-button';
const processedConversations = new Set();

function init() {
  console.log('Content Saver: ChatGPT Initialized');
  processExistingConversations();
  observeNewConversations();
}

function processExistingConversations() {
  const assistantMessages = document.querySelectorAll('[data-message-author-role="assistant"]');
  assistantMessages.forEach((message, index) => {
    const conversationId = `chatgpt-${Date.now()}-${index}`;
    if (!message.querySelector(`.${SAVE_BUTTON_CLASS}`)) {
      injectSaveButton(message, conversationId);
    }
  });
}

function observeNewConversations() {
  const observer = new MutationObserver(() => {
    setTimeout(() => {
      const assistantMessages = document.querySelectorAll('[data-message-author-role="assistant"]');
      assistantMessages.forEach((message, index) => {
        if (!message.querySelector(`.${SAVE_BUTTON_CLASS}`)) {
          const conversationId = `chatgpt-${Date.now()}-${Math.random()}`;
          injectSaveButton(message, conversationId);
        }
      });
    }, 500);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function injectSaveButton(messageContainer, conversationId) {
  if (messageContainer.querySelector(`.${SAVE_BUTTON_CLASS}`)) {
    return;
  }

  // Find the three-dot menu or action buttons area
  const actionArea = messageContainer.querySelector('[data-testid="message-actions"]') ||
                    messageContainer.querySelector('button[aria-label*="More"]')?.parentElement ||
                    messageContainer.querySelector('.flex.gap-1');

  const button = createSaveButton(messageContainer, conversationId);
  
  if (actionArea) {
    actionArea.appendChild(button);
  } else {
    messageContainer.appendChild(button);
  }
  
  processedConversations.add(conversationId);
}

function createSaveButton(messageContainer, conversationId) {
  const button = document.createElement('button');
  button.className = `${SAVE_BUTTON_CLASS} text-xs bg-green-600 text-white hover:bg-green-700 rounded`;
  button.style.padding = '2px 6px';
  button.style.minWidth = 'auto';
  button.style.width = 'auto';
  button.style.fontSize = '11px';
  button.textContent = 'Save';

  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSaveClick(messageContainer, conversationId);
  });

  return button;
}

function handleSaveClick(messageContainer, conversationId) {
  // Find the previous user message
  const allMessages = document.querySelectorAll('[data-message-author-role]');
  const currentIndex = Array.from(allMessages).indexOf(messageContainer);
  const userMessage = currentIndex > 0 ? allMessages[currentIndex - 1] : null;
  
  const userText = userMessage ? userMessage.innerText : 'User message';
  const customTitle = userText.length > 50 ? userText.substring(0, 50) + '...' : userText;
  
  const conversationData = {
    id: conversationId,
    type: 'chatgpt',
    source: 'ChatGPT',
    conversationId: conversationId,
    turns: [{ 
      user: userText, 
      assistant: messageContainer.innerText 
    }],
    currentMessage: `User: ${userText}\n\nAssistant: ${messageContainer.innerText}`,
    url: window.location.href,
    title: customTitle,
    timestamp: new Date().toISOString(),
    savedAt: new Date().toISOString()
  };

  chrome.runtime.sendMessage({
    action: 'saveConversation',
    data: conversationData
  }, (response) => {
    if (response?.success) {
      showSaveSuccess();
    } else {
      alert('Failed to save conversation');
    }
  });
}

function showSaveSuccess() {
  const notification = document.createElement('div');
  notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg';
  notification.textContent = 'Conversation saved!';
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}