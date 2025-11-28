(function(){
  const root = document.getElementById('ai-chat-widget');
  if (!root) return;
  const toggleBtn = document.getElementById('ai-chat-toggle');
  const panel = document.getElementById('ai-chat-panel');
  const closeBtn = document.getElementById('ai-chat-close');
  const messagesEl = document.getElementById('ai-chat-messages');
  const form = document.getElementById('ai-chat-form');
  const input = document.getElementById('ai-chat-input');
  const clearBtn = document.getElementById('ai-chat-clear');
  const storeKey = 'swiftgo_ai_chat_history_v1';

  let history = [];

  function loadHistory(){
    try {
      const raw = localStorage.getItem(storeKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data)){
        history = data;
        data.forEach(msg => appendMessage(msg.role, msg.content, false));
      }
    } catch(e){ /* ignore */ }
  }

  function saveHistory(){
    try { localStorage.setItem(storeKey, JSON.stringify(history.slice(-50))); } catch(e){ }
  }

  function scrollToEnd(){
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function createBubble(role, content){
    const wrap = document.createElement('div');
    wrap.className = 'ai-msg';
    const avatar = document.createElement('div');
    avatar.className = 'ai-avatar ' + role;
    avatar.textContent = role === 'assistant' ? 'AI' : (role === 'user' ? 'Bạn' : 'SYS');
    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble ' + role;
    bubble.textContent = content;
    wrap.appendChild(avatar);
    wrap.appendChild(bubble);
    return { wrap, bubble };
  }

  function appendMessage(role, content, push=true){
    const { wrap } = createBubble(role, content);
    messagesEl.appendChild(wrap);
    if (push) {
      history.push({ role, content });
      saveHistory();
    }
    scrollToEnd();
  }

  function appendLoading(){
    const wrap = document.createElement('div');
    wrap.className = 'ai-msg';
    const avatar = document.createElement('div');
    avatar.className = 'ai-avatar assistant';
    avatar.textContent = 'AI';
    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble assistant loading';
    bubble.textContent = 'Đang suy nghĩ';
    wrap.appendChild(avatar);
    wrap.appendChild(bubble);
    messagesEl.appendChild(wrap);
    scrollToEnd();
    return wrap;
  }

  function setPanel(open){
    if (!panel) return;
    panel.classList.toggle('open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open){
      input.focus();
    }
  }

  function sendPrompt(prompt){
    const loadingEl = appendLoading();
    fetch((window.swiftgoChat && window.swiftgoChat.ajaxUrl) ? window.swiftgoChat.ajaxUrl : '/wp-admin/admin-ajax.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ action: 'ai_chat', prompt })
    }).then(r => r.json()).then(data => {
      loadingEl.remove();
      if (data && data.success && data.data && data.data.reply){
        appendMessage('assistant', data.data.reply, true);
      } else {
        appendMessage('assistant', 'Không nhận được phản hồi hợp lệ (kiểm tra API key).', true);
      }
    }).catch(err => {
      loadingEl.remove();
      appendMessage('assistant', 'Lỗi mạng: ' + err.message, true);
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const prompt = input.value.trim();
    if (!prompt) return;
    appendMessage('user', prompt, true);
    input.value = '';
    sendPrompt(prompt);
  });

  toggleBtn.addEventListener('click', () => {
    const isOpen = panel.classList.contains('open');
    setPanel(!isOpen);
  });
  closeBtn.addEventListener('click', () => setPanel(false));
  clearBtn.addEventListener('click', () => {
    history = [];
    messagesEl.innerHTML = '';
    saveHistory();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setPanel(false);
  });

  // Accessibility: focus trap basic
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = panel.querySelectorAll('button,textarea');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first){
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last){
      e.preventDefault(); first.focus();
    }
  });

  loadHistory();
})();