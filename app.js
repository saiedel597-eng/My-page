
​// app.js - التطبيق الرئيسي
const STORAGE_KEYS = {
  USER: 'app_user_session',  DATA: 'app_records_data',  BIOMETRIC_ENABLED: 'app_biometric_enabled',  CREDENTIAL_ID: 'app_biometric_cred_id', };
​const state = {
  currentUser: null,
  activeTab: 'dashboard',
  records: [],
};

// app.js - التطبيق الرئيسي
const STORAGE_KEYS = {
  USER: 'app_user_session',
  DATA: 'app_records_data',
  BIOMETRIC_ENABLED: 'app_biometric_enabled',
  CREDENTIAL_ID: 'app_biometric_cred_id',
};

const state = {
  currentUser: null,
  activeTab: 'dashboard',
  records: [],
};

// دوال المساعدة
const qs = (sel, parent = document) => parent.querySelector(sel);
const qsa = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

function showToast(message, type = 'info') {
  let toast = qs('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `toast show toast-${type}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// 1. تسجيل الدخول والخروج والتحقق البيومتري
function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    state.currentUser = raw ? JSON.parse(raw) : null;
  } catch {
    state.currentUser = null;
  }
  updateAuthUI();
}

function updateAuthUI() {
  const loginSection = qs('#login-section, .login-section');
  const appSection = qs('#app-section, .app-section');

  const userNameEl = qs('#user-name, .user-name');
  if (state.currentUser) {
    if (loginSection) loginSection.classList.add('hidden');
    if (appSection) appSection.classList.remove('hidden');
    if (userNameEl) userNameEl.textContent = state.currentUser.name || state.currentUser.email;
    switchTab(state.activeTab);
  } else {
    if (loginSection) loginSection.classList.remove('hidden');
    if (appSection) appSection.classList.add('hidden');
  }
}

function handleLogin(e) {
  e.preventDefault();
  const emailInput = qs('#login-email, input[type="email"]');
  const passwordInput = qs('#login-password, input[type="password"]');
  const errorEl = qs('#login-error');
  const email = emailInput ? emailInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value.trim() : '';
  if (!email || !password) {
    if (errorEl) errorEl.textContent = 'يرجى إدخال البيانات.';
    showToast('يرجى إدخال جميع الحقول', 'error');
    return;
  }
  if (errorEl) errorEl.textContent = '';
  state.currentUser = { email, name: email.split('@')[0], loggedInAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.currentUser));
  showToast('تم تسجيل الدخول بنجاح', 'success');
  updateAuthUI();
}

function handleLogout() {
  state.currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.USER);
  showToast('تم تسجيل الخروج', 'info');
  updateAuthUI();
}

async function handleBiometricLogin() {
  const isEnabled = localStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED) === 'true';
  if (!window.PublicKeyCredential) {
    showToast('المتصفح لا يدعم التحقق البيومتري.', 'error');
    return;
  }
  try {
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    if (!available) {
      showToast('لا يوجد مستشعر بصمة متاح.', 'error');
      return;
    }
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    if (!isEnabled) {
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: document.title || 'MyApp' },
          user: { id: new Uint8Array(16), name: 'user@app.local', displayName: 'مستخدم التطبيق' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
          authenticatorSelection: { userVerification: 'preferred' },
          timeout: 60000,
        },
      });
      if (credential) {
        localStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, 'true');
        localStorage.setItem(STORAGE_KEYS.CREDENTIAL_ID, credential.id);
      }
    } else {
      await navigator.credentials.get({
        publicKey: { challenge, userVerification: 'preferred', timeout: 60000 },
      });
    }
    state.currentUser = { email: 'biometric@user.local', name: 'مستخدم موثق بيومترياً', method: 'biometric', loggedInAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.currentUser));
    showToast('تم التحقق البيومتري بنجاح', 'success');
  } catch (err) {
    console.error('Biometric error:', err);
    showToast('فشل التحقق البيومتري.', 'error');
  }
}
function deleteRecord(id) {
  state.records = state.records.filter((r) => r.id !== id);
  saveRecords();
  showToast('تم حذف السجل', 'info');
}

function renderRecords(filterText = '') {
  const listEl = qs('#records-list');
  const countEl = qs('#records-count');
  const query = filterText.toLowerCase();
  const filtered = query ? state.records.filter((r) =>
    r.title.toLowerCase().includes(query) || r.note.toLowerCase().includes(query)
  ) : state.records;

  if (listEl) {
    listEl.innerHTML = '';
    if (filtered.length === 0) {
      listEl.innerHTML = '<li \
        class="no-records">لا توجد سجلات مطابقة.</li>';
      if (countEl) countEl.textContent = '0';
      return;
    }
    filtered.forEach((r) => {
      const li = document.createElement('li');
      li.className = 'record-item';
      li.innerHTML = `
        <div class="r-info">
          <h3>${r.title}</h3>
          ${r.note ? `<p>${r.note}</p>` : ''}
          <span class="r-badge ${r.category}">${r.category}</span>
          <span class="r-date">${r.createdAt}</span>
        </div>
        <button class="btn-icon delete-btn" aria-label="حذف" data-id="${r.id}">
          🗑️
        </button>
      `;
      li.querySelector('.delete-btn').addEventListener('click', () => deleteRecord(r.id));
      listEl.appendChild(li);
    });
  }

  if (countEl) countEl.textContent = filtered.length;
}

// 5. وظائف إضافية (بحث، تصدير JSON، مسح)
function filterRecords() {
  const query = qs('#search-input, #filter-records')?.value || '';
  renderRecords(query);
}

function exportRecordsJSON() {
  if (state.records.length === 0) {
    showToast('لا توجد بيانات لتصديرها.', 'info');
    return;
  }
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.records, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute("href", dataStr);
  dlAnchor.setAttribute("download", `records_export_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(dlAnchor);
  dlAnchor.click();
  dlAnchor.remove();
  showToast('تم تصدير البيانات بنجاح', 'success');
}

function clearAllRecords() {
  if (state.records.length === 0) return;
  if (!confirm('هل أنت متأكد من حذف جميع السجلات؟')) return;
  state.records = [];
  saveRecords();
  showToast('تم مسح جميع السجلات', 'info');
}

// تهيئة المستمعين والأحداث
document.addEventListener('DOMContentLoaded', () => {
  loadSession();
  loadRecords();

  const loginForm = qs('#login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const logoutBtn = qs('#logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

  const biometricsBtn = qs('#biometric-btn');
  if (biometricsBtn) biometricsBtn.addEventListener('click', handleBiometricLogin);

  const addForm = qs('#add-record-form');
  if (addForm) addForm.addEventListener('submit', addRecord);

  const searchInput = qs('#search-input, #filter-records');
  if (searchInput) searchInput.addEventListener('input', filterRecords);

  const exportBtn = qs('#export-btn');
  if (exportBtn) exportBtn.addEventListener('click', exportRecordsJSON);

  const clearBtn = qs('#clear-btn');
  if (clearBtn) clearBtn.addEventListener('click', clearAllRecords);

  qsa('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab || btn.getAttribute('aria-controls');
      if (target) switchTab(target);
    });
  });
});

// 5. وظائف إضافية (بحث، تصدير JSON، مسح)
function filterRecords() {
  const query = qs('#search-input, #filter-records')?.value || '';
  renderRecords(query);
}

function exportRecordsJSON() {
  if (state.records.length === 0) {
    showToast('لا توجد بيانات لتصديرها.', 'info');
    return;
  }
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.records, null, 2));
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute("href", dataStr);
  dlAnchor.setAttribute("download", `records_export_${—

