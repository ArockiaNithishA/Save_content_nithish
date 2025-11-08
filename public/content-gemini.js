// Content Saver - Gemini Content Script
const SAVE_BUTTON_CLASS = 'content-saver-button';
const processedMessages = new Set();

function init() {
  console.log('Content Saver: Gemini Initialized');
  processExistingMessages();
  observeNewMessages();
}

function processExistingMessages() {
  const messages = document.querySelectorAll('message-content, .model-response-text, [data-message-id]');
  messages.forEach((message, index) => {
    const messageId = `gemini-${index}`;
    if (!processedMessages.has(messageId)) {
      injectSaveButton(message, messageId);
    }
  });
}

function observeNewMessages() {
  const observer = new MutationObserver(() => {
    const messages = document.querySelectorAll('message-content, .model-response-text, [data-message-id]');
    messages.forEach((message, index) => {
      const messageId = `gemini-${index}`;
      if (!processedMessages.has(messageId)) {
        injectSaveButton(message, messageId);
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function injectSaveButton(messageContainer, messageId) {
  if (messageContainer.querySelector(`.${SAVE_BUTTON_CLASS}`)) {
    return;
  }

  const button = createSaveButton(messageContainer, messageId);
  messageContainer.appendChild(button);
  processedMessages.add(messageId);
}

function createSaveButton(messageContainer, messageId) {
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
    handleSaveClick(messageContainer, messageId);
  });

  return button;
}

function handleSaveClick(messageContainer, messageId) {
  const messageData = {
    id: messageId,
    type: 'gemini',
    source: 'Google Gemini',
    messageId: messageId,
    turns: [{ user: 'User message', assistant: messageContainer.innerText }],
    currentMessage: messageContainer.innerText,
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString(),
    savedAt: new Date().toISOString()
  };

  chrome.runtime.sendMessage({
    action: 'saveConversation',
    data: messageData
  }, (response) => {
    if (response?.success) {
      showSaveSuccess();
    } else {
      alert('Failed to save message');
    }
  });
}

function showSaveSuccess() {
  const notification = document.createElement('div');
  notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg';
  notification.textContent = 'Message saved!';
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