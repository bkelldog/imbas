const $ = id => document.getElementById(id);

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function normalizeType(type) {
  return type
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

function isSafeUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function showLogin() {
  $('loading-msg').style.display = 'none';
  $('login-view').style.display = 'flex';
  $('portal-view').style.display = 'none';
}

function showPortal(name, documents) {
  // Hide all other UI
  $('loading-msg').style.display = 'none';
  $('login-view').style.display = 'none';
  $('portal-view').style.display = 'block';

  // Calculate user's first name
  const displayName = name || localStorage.getItem('user_name') || ' ';
  $('greeting').textContent = `Welcome, ${displayName}`;

  const list = $('doc-list');
  list.innerHTML = '';

  if (documents.length === 0) {
    list.innerHTML = '<li class="empty">No documents on file yet.</li>';
    return;
  }

  // Group fetched documents by type
  const groups = {};
  for (const doc of documents) {
    const type = doc.type || 'other';
    if (!groups[type]) groups[type] = [];
    groups[type].push(doc);
  }

  // Build list of documents
  for (const [type, docs] of Object.entries(groups)) {
    // Build group header
    const header = document.createElement('li');
    header.className = 'doc-type-header';
    header.textContent = normalizeType(type);
    list.appendChild(header);

    for (const doc of docs) {
      // Build list item for each document, consisting of
      // title, date created, and download button.
      const li = document.createElement('li');
      li.className = 'doc-item';
      li.innerHTML = `<div class="doc-info">
          <span class="doc-name">${escapeHtml(doc.name)}</span>
          <span class="doc-meta">${escapeHtml(formatDate(doc.created_at))}</span>
        </div>
        ${doc.url && isSafeUrl(doc.url) ? `<a class="doc-download" href="${escapeHtml(doc.url)}" target="_blank" rel="noopener noreferrer" title="Download ${escapeHtml(doc.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M12 3v13"/>
              <path d="M7 11l5 5 5-5"/>
              <path d="M5 20h14"/>
            </svg>
          </a>` : ''}
      `;
      list.appendChild(li);
    }
  }
}

async function fetchDocuments() {
  const token = localStorage.getItem('portal_token');
  if (!token) return null;

  const res = await fetch('/api/documents', {
    headers: { 'Authorization': `Bearer ${token}` }
  });

  if (!res.ok) {
    localStorage.removeItem('portal_token');
    return null;
  }

  return res.json();
}

async function init() {
  // Show loading bar while initial data is fetched
  $('loading-msg').style.display = 'block';
  $('login-view').style.display = 'none';
  $('portal-view').style.display = 'none';

  try {
    // If data returns, we have a valid user and active session.
    const data = await fetchDocuments();
    if (data) {
      showPortal(data.client, data.documents);
    } else {
      showLogin();
    }
  } catch {
    showLogin();
  }
}

$('login-btn').addEventListener('click', async () => {
  const password = $('password-input').value.trim();
  if (!password) return;

  $('login-btn').disabled = true;
  $('error-msg').style.display = 'none';

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      const { first_name, token } = await res.json();
      localStorage.setItem('portal_token', token);
      localStorage.setItem('user_name', first_name);
      const data = await fetchDocuments();
      showPortal(first_name, data?.documents ?? []);
    } else {
      $('error-msg').textContent = 'Incorrect password.';
      $('error-msg').style.display = 'block';
    }
  } catch {
    $('error-msg').textContent = 'Something went wrong. Try again.';
    $('error-msg').style.display = 'block';
  } finally {
    $('login-btn').disabled = false;
  }
});

$('password-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('login-btn').click();
});

$('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('portal_token');
  localStorage.removeItem('user_name');
  $('password-input').value = '';
  showLogin();
});

init();