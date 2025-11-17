const socket = io();

function el(id) { return document.getElementById(id); }

const sessionNameInput = el('virusxmd');
const createBtn = el('createBtn');
const refreshBtn = el('refreshBtn');
const sessionsList = el('sessionsList');
const qrWrap = el('qrWrap');
const qrImage = el('qrImage');
const qrName = el('qrName');
const qrState = el('qrState');
const closeQr = el('closeQr');

async function fetchSessions() {
  const res = await fetch('/api/sessions');
  const data = await res.json();
  renderSessions(data.sessions || []);
}

function renderSessions(list) {
  sessionsList.innerHTML = '';
  if (!list.length) {
    sessionsList.innerHTML = '<div>No sessions yet</div>';
    return;
  }
  list.forEach(name => {
    const div = document.createElement('div');
    div.className = 'session';
    div.innerHTML = `<div><strong>${name}</strong></div><div>
      <button data-name="${name}" class="showQr">Show QR</button>
      <button data-stop="${name}" class="stopBtn">Stop</button>
    </div>`;
    sessionsList.appendChild(div);
  });
}

createBtn.addEventListener('click', async () => {
  const name = sessionNameInput.value.trim();
  if (!name) return alert('session name required');
  createBtn.disabled = true;
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: {'content-type':'application/json'},
    body: JSON.stringify({ name })
  });
  createBtn.disabled = false;
  if (!res.ok) {
    const j = await res.json();
    return alert('Error: ' + (j.reason || JSON.stringify(j)));
  }
  sessionNameInput.value = '';
  fetchSessions();
});

refreshBtn.addEventListener('click', fetchSessions);

sessionsList.addEventListener('click', (ev) => {
  const target = ev.target;
  if (target.matches('.showQr')) {
    const name = target.getAttribute('data-name');
    qrName.textContent = name;
    qrImage.src = '';
    qrState.textContent = 'Waiting for QR...';
    qrWrap.classList.remove('hidden');
  } else if (target.matches('.stopBtn')) {
    const name = target.getAttribute('data-stop');
    if (!confirm(`Stop session ${name}?`)) return;
    fetch(`/api/sessions/${encodeURIComponent(name)}/stop`, { method: 'POST' })
      .then(r => r.json())
      .then(() => fetchSessions());
  }
});

closeQr.addEventListener('click', () => { qrWrap.classList.add('hidden'); });

socket.on('hello', (d) => {
  console.log('server says', d);
});

socket.on('session.qr', (d) => {
  // { name, qrDataUrl }
  if (qrName.textContent === d.name) {
    qrImage.src = d.qrDataUrl;
    qrState.textContent = 'QR ready: scan with WhatsApp';
  }
});

socket.on('session.update', (d) => {
  // { name, connection }
  if (qrName.textContent === d.name) {
    qrState.textContent = `state: ${d.connection || 'unknown'}`;
  }
});

fetchSessions();