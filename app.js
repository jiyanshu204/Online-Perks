
/* Online Perks - Admin-managed offers */

const CONFIG = window.OP_CONFIG || {
  supabaseUrl: '',
  supabaseAnonKey: ''
};

let sb = null;
let session = null;
let offers = [];
let activeCategory = 'All';
let authMode = 'login';
let isAdmin = false;

const $ = selector => document.querySelector(selector);

function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.remove('hidden');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.add('hidden'), 2800);
}

function safeUrl(raw) {
  try {
    const url = new URL(raw);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '#';
  } catch {
    return '#';
  }
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function renderOffers() {
  const query = $('#searchInput').value.trim().toLowerCase();

  const filtered = offers.filter(offer =>
    (activeCategory === 'All' || offer.category === activeCategory) &&
    [
      offer.title,
      offer.brand,
      offer.description,
      offer.code,
      offer.category
    ].join(' ').toLowerCase().includes(query)
  );

  $('#offerCount').textContent =
    `${filtered.length} ${filtered.length === 1 ? 'offer' : 'offers'}`;

  $('#emptyState').classList.toggle('hidden', filtered.length > 0);

  $('#offerGrid').innerHTML = filtered.map(offer => `
    <article class="offer-card">
      <div class="offer-top">
        <div class="brand-bubble">${escapeHtml(
          (offer.brand || offer.title || 'O').slice(0, 2).toUpperCase()
        )}</div>
        <span class="tag">${escapeHtml(offer.category || 'Offer')}</span>
      </div>
      <h3>${escapeHtml(offer.title)}</h3>
      <p>${escapeHtml(offer.description || 'Check the provider for full details.')}</p>
      <div class="offer-bottom">
        <span class="code">${
          offer.code
            ? `Code: <b>${escapeHtml(offer.code)}</b>`
            : 'Official offer'
        }</span>
        <div class="offer-actions">
          ${offer.code ? `<button class="small-btn" data-copy="${escapeHtml(offer.code)}">Copy</button>` : ''}
          <a class="small-btn visit" href="${safeUrl(offer.url)}"
             target="_blank" rel="noopener">View ↗</a>
        </div>
      </div>
    </article>
  `).join('');

  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        toast('Offer code copied');
      } catch {
        toast('Copy not available');
      }
    });
  });
}

async function loadOffers() {
  if (!sb) {
    offers = [];
    renderOffers();
    return;
  }

  const { data, error } = await sb
    .from('offers')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  if (error) {
    offers = [];
    toast('Could not load offers: ' + error.message);
  } else {
    offers = (data || []).map(item => ({
      ...item,
      code: item.offer_code,
      url: item.offer_url
    }));
  }

  renderOffers();
}

async function renderAdminOffers() {
  if (!isAdmin || !sb) return;

  let list = document.querySelector('#adminOfferList');

  if (!list) {
    list = document.createElement('div');
    list.id = 'adminOfferList';
    $('#adminOfferForm').insertAdjacentElement('afterend', list);
  }

  const { data, error } = await sb
    .from('offers')
    .select('id, title, status')
    .order('created_at', { ascending: false });

  if (error) {
    list.textContent = error.message;
    return;
  }

  list.innerHTML = (data || []).map(offer => `
    <div class="admin-offer-row">
      <span>${escapeHtml(offer.title)} (${escapeHtml(offer.status)})</span>
      <button type="button" class="small-btn"
        data-delete-offer="${offer.id}">Delete</button>
    </div>
  `).join('') || 'No offers found.';

  list.querySelectorAll('[data-delete-offer]').forEach(button => {
    button.addEventListener('click', async () => {
      if (!confirm('Delete this offer permanently?')) return;

      button.disabled = true;

      const { error } = await sb
        .from('offers')
        .delete()
        .eq('id', button.dataset.deleteOffer);

      if (error) {
        toast('Delete failed: ' + error.message);
        button.disabled = false;
        return;
      }

      toast('Offer deleted!');
      await loadOffers();
      await renderAdminOffers();
    });
  });
}
function openAuth(mode = 'login') {
  authMode = mode;

  $('#authTitle').textContent =
    mode === 'login' ? 'Welcome back' : 'Create your account';

  $('#authIntro').textContent =
    mode === 'login'
      ? 'Log in to Online Perks.'
      : 'Join Online Perks to explore offers.';

  $('#authSubmit').textContent =
    mode === 'login' ? 'Log in' : 'Create account';

  $('#toggleAuth').textContent =
    mode === 'login'
      ? 'New here? Create an account'
      : 'Already registered? Log in';

  $('#authMessage').textContent = '';
  $('#authModal').classList.remove('hidden');
}

function updateAccount() {
  const loginButton = $('#loginBtn');
  const joinButton = $('#joinBtn');

  if (session?.user) {
    loginButton.textContent = 'My account';
    joinButton.textContent = 'Log out';
  } else {
    loginButton.textContent = 'Log in';
    joinButton.textContent = 'Join free';
  }
}

async function checkAdmin() {   isAdmin = false;    if (sb && session?.user) {     const { data, error } = await sb       .from('profiles')       .select('role')       .eq('id', session.user.id)       .maybeSingle();      isAdmin = !error && data?.role === 'admin';   }    document.body.classList.toggle('is-admin', isAdmin);   $('#admin').classList.toggle('hidden', !isAdmin);    if (isAdmin) {     await renderAdminOffers();   } }   isAdmin = false;    if (sb && session?.user) {     const { data, error } = await sb       .from('profiles')       .select('role')       .eq('id', session.user.id)       .maybeSingle();      isAdmin = !error && data?.role === 'admin';   }    document.body.classList.toggle('is-admin', isAdmin);   $('#admin').classList.toggle('hidden', !isAdmin);    if (isAdmin) {     await renderAdminOffers();   } }
  isAdmin = false;

  if (sb && session?.user) {
    const { data, error } = await sb
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .maybeSingle();

    isAdmin = !error && data?.role === 'admin';
  }

  document.body.classList.toggle('is-admin', isAdmin);
  $('#admin').classList.toggle('hidden', !isAdmin);
}

async function init() {
  if (CONFIG.supabaseUrl && CONFIG.supabaseAnonKey && window.supabase) {
    sb = window.supabase.createClient(
      CONFIG.supabaseUrl,
      CONFIG.supabaseAnonKey
    );

    const { data } = await sb.auth.getSession();
    session = data.session;

    sb.auth.onAuthStateChange((_event, newSession) => {
      session = newSession;
      updateAccount();
      checkAdmin();
    });
  }

  updateAccount();
  await loadOffers();
  await checkAdmin();
}

$('#searchInput').addEventListener('input', renderOffers);

$('#categoryChips').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;

  activeCategory = button.dataset.category;

  document.querySelectorAll('.chip').forEach(chip => {
    chip.classList.toggle('active', chip === button);
  });

  renderOffers();
});

$('#loginBtn').onclick = () => {
  session ? toast(`Signed in as ${session.user.email}`) : openAuth('login');
};

$('#joinBtn').onclick = async () => {
  if (session) {
    if (sb) await sb.auth.signOut();
    session = null;
    isAdmin = false;
    updateAccount();
    await checkAdmin();
    toast('Logged out');
  } else {
    openAuth('signup');
  }
};

$('#closeModal').onclick = () =>
  $('#authModal').classList.add('hidden');

$('#authModal').addEventListener('click', event => {
  if (event.target.id === 'authModal') {
    $('#authModal').classList.add('hidden');
  }
});

$('#toggleAuth').onclick = () =>
  openAuth(authMode === 'login' ? 'signup' : 'login');

$('#authForm').addEventListener('submit', async event => {
  event.preventDefault();

  if (!sb) {
    $('#authMessage').textContent =
      'Account services are not configured. Check config.js.';
    return;
  }

  const form = new FormData(event.target);
  const email = form.get('email');
  const password = form.get('password');

  $('#authSubmit').disabled = true;

  const result = authMode === 'login'
    ? await sb.auth.signInWithPassword({ email, password })
    : await sb.auth.signUp({ email, password });

  $('#authSubmit').disabled = false;

  if (result.error) {
    $('#authMessage').textContent = result.error.message;
    return;
  }

  session = result.data.session;
  updateAccount();

  if (authMode === 'signup' && !session) {
    $('#authMessage').textContent =
      'Check your email to confirm your account.';
    return;
  }

  $('#authModal').classList.add('hidden');
  toast('Welcome to Online Perks');

  await checkAdmin();
});

$('#adminOfferForm').addEventListener('submit', async event => {
  event.preventDefault();

  if (!sb || !session || !isAdmin) {
    toast('Admin login required');
    return;
  }

  const form = new FormData(event.target);

  const row = {
    title: form.get('title').trim(),
    brand: form.get('brand').trim(),
    category: form.get('category'),
    description: form.get('description').trim(),
    offer_code: form.get('code').trim() || null,
    offer_url: form.get('url').trim(),
    status: 'approved',
    submitted_by: session.user.id
  };

  const button = event.target.querySelector('button[type="submit"]');
  button.disabled = true;

  const { error } = await sb.from('offers').insert(row);

  button.disabled = false;

  $('#adminOfferMessage').textContent = error
    ? error.message
    : 'Offer published successfully!';

  if (!error) {
    event.target.reset();
    await loadOffers();
  }
});

$('#menuBtn').onclick = () => {
  const nav = $('.desktop-nav');
  nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
  nav.style.position = 'absolute';
  nav.style.top = '65px';
  nav.style.left = '0';
  nav.style.right = '0';
  nav.style.padding = '18px';
  nav.style.background = '#fff';
  nav.style.flexDirection = 'column';
  nav.style.borderBottom = '1px solid #eceaf4';
};

$('#year').textContent = new Date().getFullYear();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

init();
