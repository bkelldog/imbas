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

    function showLogin() {
      $('loading-msg').style.display = 'none';
      $('login-view').style.display = 'block';
      $('portal-view').style.display = 'none';
    }

    function showPortal(name, documents) {
      $('loading-msg').style.display = 'none';
      $('login-view').style.display = 'none';
      $('portal-view').style.display = 'block';
      $('greeting').textContent = `Welcome, ${name}`;

      const list = $('doc-list');
      list.innerHTML = '';

      if (documents.length === 0) {
        list.innerHTML = '<p class="empty">No documents on file yet.</p>';
        return;
      }

      for (const doc of documents) {
        const li = document.createElement('li');
        li.className = 'doc-item';
        li.innerHTML = `
          <div>
            <span class="doc-name">${doc.name}</span>
            ${doc.url ? `<a class="doc-link" href="${doc.url}" target="_blank" rel="noopener">Download &rarr;</a>` : ''}
          </div>
          <span class="doc-meta">${formatSize(doc.size)}${doc.size && doc.created_at ? ' &middot; ' : ''}${formatDate(doc.created_at)}</span>
        `;
        list.appendChild(li);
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
      try {
        const data = await fetchDocuments();
        if (data) {
          console.log(data);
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
      $('login-btn').textContent = 'Checking\u2026';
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
        $('login-btn').textContent = 'Enter';
      }
    });

    $('password-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') $('login-btn').click();
    });

    $('logout-btn').addEventListener('click', () => {
      localStorage.removeItem('portal_token');
      $('password-input').value = '';
      showLogin();
    });

    init();