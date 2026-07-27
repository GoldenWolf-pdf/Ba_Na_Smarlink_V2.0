// Initialize Lucide icons on load
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Load initial app data
  refreshAppInfo();
});


// Helper to perform safe fetch, handling non-JSON responses and network issues gracefully
async function safeFetchJson(url, options = {}) {
  try {
    const response = await fetch(url, options);

    // Check Content-Type header to ensure response is JSON
    const contentType = response.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { error: text || `Lỗi HTTP! Trạng thái: ${response.status}` };
    }

    if (!response.ok) {
      throw new Error(data.error || `Yêu cầu thất bại với mã lỗi ${response.status}`);
    }

    return data;
  } catch (err) {
    console.error(`Lỗi kết nối hoặc xử lý dữ liệu cho ${url}:`, err);
    throw err;
  }
}

// DOM Elements
const dragArea = document.getElementById('drag-area');
const fileInput = document.getElementById('file-input');
const fileSelected = document.getElementById('file-selected');
const fileNameDisplay = document.getElementById('file-name-display');
const removeFileBtn = document.getElementById('remove-file-btn');
const ingestBtn = document.getElementById('ingest-btn');
const uploadForm = document.getElementById('upload-form');
const ingestStatus = document.getElementById('ingest-status');
const statusText = document.getElementById('status-text');

const fileList = document.getElementById('file-list');
const fileCount = document.getElementById('file-count');
const resetBtn = document.getElementById('reset-btn');

const chatForm = document.getElementById('chat-form');
const queryInput = document.getElementById('query-input');
const messagesWrapper = document.getElementById('messages-wrapper');
const sendBtn = document.getElementById('send-btn');

const fileFilter = document.getElementById('file-filter');
const chunksGrid = document.getElementById('chunks-grid');

// State Variables
let selectedFile = null;

// --- FILE DRAG & CHOOSE EVENTS ---
dragArea.addEventListener('click', () => fileInput.click());

dragArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  dragArea.classList.add('dragover');
});

dragArea.addEventListener('dragleave', () => {
  dragArea.classList.remove('dragover');
});

dragArea.addEventListener('drop', (e) => {
  e.preventDefault();
  dragArea.classList.remove('dragover');
  if (e.dataTransfer.files.length > 0) {
    handleFileSelected(e.dataTransfer.files[0]);
  }
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleFileSelected(e.target.files[0]);
  }
});

removeFileBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  clearSelectedFile();
});

function handleFileSelected(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (['xlsx', 'xls', 'pdf'].includes(ext)) {
    selectedFile = file;
    fileNameDisplay.textContent = file.name;
    dragArea.classList.add('hidden');
    fileSelected.classList.remove('hidden');
    ingestBtn.disabled = false;
  } else {
    alert('Chỉ chấp nhận file Excel (.xlsx, .xls) hoặc PDF (.pdf).');
    clearSelectedFile();
  }
}

function clearSelectedFile() {
  selectedFile = null;
  fileInput.value = '';
  dragArea.classList.remove('hidden');
  fileSelected.classList.add('hidden');
  ingestBtn.disabled = true;
}

// --- API: INGEST FILE ---
uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!selectedFile) return;

  const formData = new FormData();
  formData.append('file', selectedFile);

  // Set Loading UI
  setIngestLoading(true, `Đang tải file "${selectedFile.name}"...`);

  try {
    const data = await safeFetchJson('/api/ingest', {
      method: 'POST',
      body: formData
    });

    alert(`Nạp tài liệu "${data.file}" thành công!\nTạo được ${data.chunks} chunks.`);
    clearSelectedFile();
    refreshAppInfo();

  } catch (error) {
    console.error('Ingest error:', error);
    alert(`Lỗi: ${error.message}`);
  } finally {
    setIngestLoading(false);
  }
});

function setIngestLoading(isLoading, text = '') {
  if (isLoading) {
    ingestStatus.classList.remove('hidden');
    statusText.textContent = text;
    ingestBtn.disabled = true;
    removeFileBtn.disabled = true;
  } else {
    ingestStatus.classList.add('hidden');
    ingestBtn.disabled = !selectedFile;
    removeFileBtn.disabled = false;
  }
}

// --- API: ASK QUESTION ---
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const question = queryInput.value.trim();
  if (!question) return;

  // Append user message immediately
  appendMessage('user', question);
  queryInput.value = '';

  // Append chatbot typing placeholder
  const botMessageId = appendMessage('bot-loading', '');
  scrollToBottom();

  try {
    const data = await safeFetchJson('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });

    // Replace loader bubble with real data
    replaceBotMessage(botMessageId, data.answer, data.sources);
    scrollToBottom();

  } catch (error) {
    console.error('Ask error:', error);
    replaceBotMessage(botMessageId, `⚠️ Đã xảy ra lỗi: ${error.message}`, []);
  }
});

// --- API: RESET DATABASE ---
resetBtn.addEventListener('click', async () => {
  if (!confirm('Bạn có chắc chắn muốn xoá toàn bộ dữ liệu Vector Store và tài liệu đã nạp không? Hành động này không thể hoàn tác.')) {
    return;
  }

  try {
    const data = await safeFetchJson('/api/reset', { method: 'POST' });

    alert(data.message);

    // Clear chat UI except welcome message
    messagesWrapper.innerHTML = `
      <div class="message system-msg">
        <div class="msg-avatar"><i data-lucide="bot"></i></div>
        <div class="msg-bubble">
          <p>Đã reset hệ thống. Hãy nạp tài liệu Excel hoặc PDF mới để bắt đầu hỏi đáp!</p>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();

    refreshAppInfo();

  } catch (error) {
    console.error('Reset error:', error);
    alert(`Lỗi: ${error.message}`);
  }
});

// --- FILTER & CHUNKS VIEWER ---
fileFilter.addEventListener('change', () => {
  const selectedDoc = fileFilter.value;
  loadChunks(selectedDoc);
});

// --- UTILITY REFRESH & LOADING FUNCTIONS ---
async function refreshAppInfo() {
  await loadFiles();
  await loadChunks(fileFilter.value);
}

async function loadFiles() {
  try {
    const files = await safeFetchJson('/api/files');

    // Update side lists
    fileCount.textContent = files.length;

    if (files.length === 0) {
      fileList.innerHTML = `<li class="empty-list-text">Chưa có tài liệu nào</li>`;
    } else {
      fileList.innerHTML = files.map(file => {
        const isPdf = file.name.endsWith('.pdf');
        const icon = isPdf ? 'file-text' : 'table-properties';
        return `
          <li>
            <div class="file-info">
              <i data-lucide="${icon}"></i>
              <span class="file-name-text" title="${file.name}">${file.name}</span>
            </div>
            <span class="file-chunks">${file.chunks} chunks</span>
          </li>
        `;
      }).join('');
    }

    // Update filter select dropdown
    const currentSelected = fileFilter.value;
    fileFilter.innerHTML = '<option value="">-- Tất cả tài liệu --</option>' +
      files.map(file => `<option value="${file.name}">${file.name}</option>`).join('');

    // Restore selection if exists
    if (files.some(f => f.name === currentSelected)) {
      fileFilter.value = currentSelected;
    } else {
      fileFilter.value = '';
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }
  } catch (error) {
    console.error('Load files error:', error);
    fileList.innerHTML = `<li class="empty-list-text" style="color: var(--color-danger)">Lỗi tải tài liệu: ${error.message}</li>`;
  }
}

async function loadChunks(fileName = '') {
  try {
    const url = fileName ? `/api/chunks?file=${encodeURIComponent(fileName)}` : '/api/chunks';
    const chunks = await safeFetchJson(url);

    if (chunks.length === 0) {
      chunksGrid.innerHTML = `<div class="no-chunks-message">Chưa có dữ liệu chunk nào được lưu trong Vector Store.</div>`;
      return;
    }

    chunksGrid.innerHTML = chunks.map((chunk, idx) => {
      const src = chunk.source;
      const isPdf = src.file.endsWith('.pdf');
      const typeClass = isPdf ? 'pdf' : 'excel';
      const posLabel = isPdf ? `Trang ${src.page}` : `Sheet: ${src.sheet} | Dòng ${src.row}`;

      return `
        <div class="chunk-card">
          <div class="chunk-text" title="Nhấn để xem đầy đủ" onclick="alert(this.innerText)">${escapeHTML(chunk.text)}</div>
          <div class="chunk-meta">
            <span class="chunk-meta-source" title="${src.file}">
              <span class="chunk-badge ${typeClass}">${typeClass.toUpperCase()}</span>
              ${escapeHTML(src.file)}
            </span>
            <span>${posLabel}</span>
          </div>
        </div>
      `;
    }).join('');

  } catch (error) {
    console.error('Load chunks error:', error);
    chunksGrid.innerHTML = `<div class="no-chunks-message" style="color: var(--color-danger)">Lỗi tải danh sách chunk: ${error.message}</div>`;
  }
}

// --- CHAT MESSAGE LAYOUTS ---
function appendMessage(role, text) {
  const id = 'msg-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  const isUser = role === 'user';

  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${isUser ? 'user-msg' : 'bot-msg'}`;
  msgDiv.id = id;

  const avatarIcon = isUser ? 'user' : 'bot';

  if (role === 'bot-loading') {
    msgDiv.innerHTML = `
      <div class="msg-avatar"><i data-lucide="${avatarIcon}"></i></div>
      <div class="msg-bubble">
        <div class="spinner"></div>
      </div>
    `;
  } else {
    msgDiv.innerHTML = `
      <div class="msg-avatar"><i data-lucide="${avatarIcon}"></i></div>
      <div class="msg-bubble">
        <div class="bubble-content">${escapeHTML(text)}</div>
      </div>
    `;
  }

  messagesWrapper.appendChild(msgDiv);
  if (window.lucide) {
    window.lucide.createIcons();
  }
  return id;
}

function replaceBotMessage(msgId, markdownText, sources) {
  const msgDiv = document.getElementById(msgId);
  if (!msgDiv) return;

  const bubble = msgDiv.querySelector('.msg-bubble');
  if (!bubble) return;

  // Use local marked to render Markdown. Fallback to basic text if marked not loaded.
  let htmlContent = '';
  try {
    if (window.marked && window.marked.parse) {
      htmlContent = window.marked.parse(markdownText);
    } else {
      htmlContent = `<p>${escapeHTML(markdownText).replace(/\n/g, '<br>')}</p>`;
    }
  } catch (e) {
    htmlContent = `<p>${escapeHTML(markdownText).replace(/\n/g, '<br>')}</p>`;
  }

  // Build sources HTML
  let sourcesHTML = '';
  if (sources && sources.length > 0) {
    const sourceBadges = sources.map(src => {
      const isPdf = src.file.endsWith('.pdf');
      const badgeClass = isPdf ? 'pdf' : 'excel';
      const posLabel = isPdf ? `P.${src.page}` : `${src.sheet} : R.${src.row}`;
      const titleText = isPdf
        ? `File: ${src.file}\nTrang: ${src.page}\nScore: ${src.score.toFixed(4)}`
        : `File: ${src.file}\nSheet: ${src.sheet}\nDòng: ${src.row}\nScore: ${src.score.toFixed(4)}`;

      return `
        <div class="source-badge ${badgeClass}" title="${escapeHTML(titleText)}" onclick="alert('${escapeHTML(titleText)}')">
          <i data-lucide="link"></i>
          <span>${escapeHTML(src.file)} (${posLabel})</span>
          <span class="score">${src.score.toFixed(2)}</span>
        </div>
      `;
    }).join('');

    sourcesHTML = `
      <div class="sources-title"><i data-lucide="book-open"></i> Nguồn tham chiếu (${sources.length})</div>
      <div class="sources-container">
        ${sourceBadges}
      </div>
    `;
  }

  bubble.innerHTML = `
    <div class="bubble-content">${htmlContent}</div>
    ${sourcesHTML}
  `;

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Helpers
function scrollToBottom() {
  messagesWrapper.scrollTop = messagesWrapper.scrollHeight;
}

function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
