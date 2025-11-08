// Content Saver - LinkedIn Content Script
const SAVE_BUTTON_CLASS = 'content-saver-button';
const processedPosts = new Set();

function init() {
  console.log('Content Saver: LinkedIn Initialized');
  processExistingPosts();
  observeNewPosts();
}

function processExistingPosts() {
  const posts = document.querySelectorAll('[data-urn*="urn:li:activity"], .feed-shared-update-v2');
  posts.forEach((post, index) => {
    const postId = `linkedin-${index}`;
    if (!post.querySelector(`.${SAVE_BUTTON_CLASS}`)) {
      injectSaveButton(post, postId);
    }
  });
}

function observeNewPosts() {
  const observer = new MutationObserver(() => {
    setTimeout(() => {
      const posts = document.querySelectorAll('[data-urn*="urn:li:activity"], .feed-shared-update-v2');
      posts.forEach((post, index) => {
        if (!post.querySelector(`.${SAVE_BUTTON_CLASS}`)) {
          const postId = `linkedin-${Date.now()}-${Math.random()}`;
          injectSaveButton(post, postId);
        }
      });
    }, 500);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function injectSaveButton(postContainer, postId) {
  const actionBar = postContainer.querySelector('.social-actions-bar, .feed-shared-social-action-bar');
  
  if (!actionBar) return;

  const button = createSaveButton(postContainer, postId);
  actionBar.appendChild(button);
  processedPosts.add(postId);
}

function createSaveButton(postContainer, postId) {
  const button = document.createElement('button');
  button.className = `${SAVE_BUTTON_CLASS} text-xs bg-green-600 text-white hover:bg-green-700 rounded`;
  button.style.padding = '2px 6px';
  button.style.minWidth = 'auto';
  button.style.width = 'auto';
  button.style.fontSize = '11px';
  button.style.marginLeft = '8px';
  button.textContent = 'Save';

  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSaveClick(postContainer, postId);
  });

  return button;
}

function handleSaveClick(postContainer, postId) {
  const author = postContainer.querySelector('.feed-shared-actor__name, .update-components-actor__name')?.innerText || 'Unknown Author';
  const content = postContainer.querySelector('.feed-shared-text, .update-components-text')?.innerText || postContainer.innerText;
  const customTitle = content.length > 50 ? content.substring(0, 50) + '...' : content;

  const postData = {
    id: postId,
    type: 'linkedin',
    source: 'LinkedIn',
    conversationId: postId,
    turns: [{ user: author, assistant: content }],
    currentMessage: `Author: ${author}\n\n${content}`,
    url: window.location.href,
    title: customTitle,
    timestamp: new Date().toISOString(),
    savedAt: new Date().toISOString()
  };

  chrome.runtime.sendMessage({
    action: 'saveConversation',
    data: postData
  }, (response) => {
    if (response?.success) {
      showSaveSuccess();
    } else {
      alert('Failed to save post');
    }
  });
}

function showSaveSuccess() {
  const notification = document.createElement('div');
  notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
  notification.textContent = 'LinkedIn post saved!';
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