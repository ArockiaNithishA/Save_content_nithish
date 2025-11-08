// Content Saver - Universal Content Script
// Enables drag and save functionality on all websites

let selectedText = '';
let draggedElement = null;

function init() {
  console.log('Content Saver: Universal drag-save initialized');
  setupTextSelection();
  setupDragAndDrop();
}

function setupTextSelection() {
  document.addEventListener('mouseup', () => {
    const selection = window.getSelection();
    selectedText = selection.toString().trim();
    
    if (selectedText.length > 0) {
      showSaveButton();
    } else {
      hideSaveButton();
    }
  });
}

function setupDragAndDrop() {
  document.addEventListener('dragstart', (e) => {
    draggedElement = e.target;
    const text = e.target.innerText || e.target.textContent || '';
    if (text.trim()) {
      e.dataTransfer.setData('text/plain', text.trim());
    }
  });
}

function showSaveButton() {
  hideSaveButton(); // Remove existing button
  
  const button = document.createElement('button');
  button.id = 'universal-save-button';
  button.className = 'universal-save-btn';
  button.textContent = 'Save Text';
  button.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    padding: 8px 12px;
    background: #16a34a;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 12px;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  
  button.addEventListener('click', () => {
    saveSelectedText();
    hideSaveButton();
  });
  
  document.body.appendChild(button);
  
  // Auto-hide after 5 seconds
  setTimeout(() => {
    hideSaveButton();
  }, 5000);
}

function hideSaveButton() {
  const existingButton = document.getElementById('universal-save-button');
  if (existingButton) {
    existingButton.remove();
  }
}

function saveSelectedText() {
  if (!selectedText) return;
  
  const customTitle = selectedText.length > 50 ? selectedText.substring(0, 50) + '...' : selectedText;
  const domain = window.location.hostname;
  
  const textData = {
    id: `text-${Date.now()}-${Math.random()}`,
    type: 'text',
    source: `Text from ${domain}`,
    conversationId: `text-${Date.now()}`,
    turns: [{ user: 'Selected Text', assistant: selectedText }],
    currentMessage: selectedText,
    url: window.location.href,
    title: customTitle,
    timestamp: new Date().toISOString(),
    savedAt: new Date().toISOString()
  };
  
  chrome.runtime.sendMessage({
    action: 'saveConversation',
    data: textData
  }, (response) => {
    if (response?.success) {
      showSaveSuccess();
    } else {
      showSaveError();
    }
  });
}

function showSaveSuccess() {
  const notification = document.createElement('div');
  notification.className = 'save-notification';
  notification.textContent = 'Text saved successfully!';
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10000;
    padding: 12px 16px;
    background: #16a34a;
    color: white;
    border-radius: 6px;
    font-size: 14px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

function showSaveError() {
  const notification = document.createElement('div');
  notification.className = 'save-notification';
  notification.textContent = 'Failed to save text';
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10000;
    padding: 12px 16px;
    background: #dc2626;
    color: white;
    border-radius: 6px;
    font-size: 14px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'showSaveSuccess') {
    showSaveSuccess();
  } else if (message.action === 'showSaveError') {
    showSaveError();
  }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}