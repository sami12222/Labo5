/**
 * Fichier : script.js
 * Auteur  : Sami Abdelkhalek
 * Date    : Octobre 2025
 * Description :
 *  Script côté client.
 *  - Gère les appels REST (fetch).
 *  - Reçoit les mises à jour Socket.io.
 *  - Rafraîchit dynamiquement la liste des items dans la page HTML.
 */

const wsStatus = document.getElementById('wsStatus');
const mqttStatus = document.getElementById('mqttStatus');
const tbody = document.querySelector('#itemsTable tbody');

let sortState = { field: 'id', dir: 'asc' };

function fmtDate(d) {
  const dt = new Date(d);
  return dt.toLocaleString();
}

function draw(items) {
  // tri côté client selon sortState (Partie 4, tri dynamique)
  const sorted = [...items].sort((a,b) => {
    let va = a[sortState.field];
    let vb = b[sortState.field];
    if (sortState.field === 'dateCreation') {
      va = new Date(va).getTime();
      vb = new Date(vb).getTime();
    }
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    if (va < vb) return sortState.dir === 'asc' ? -1 : 1;
    if (va > vb) return sortState.dir === 'asc' ? 1 : -1;
    return 0;
  });

  tbody.innerHTML = sorted.map(it => `
    <tr>
      <td>${it.id}</td>
      <td>${it.nom}</td>
      <td>${Number(it.prix).toFixed(2)}</td>
      <td>${fmtDate(it.dateCreation)}</td>
    </tr>
  `).join('');
}

async function fetchItems() {
  const r = await fetch('/api/items');
  const data = await r.json();
  draw(data);
}

function setFeedback(el, msg, ok = true) {
  el.className = 'feedback ' + (ok ? 'ok' : 'err');
  el.textContent = msg;
}

// ====== Forms ======
document.getElementById('formAdd').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const nom = fd.get('nom');
  const prix = fd.get('prix');
  const fb = document.getElementById('fbAdd');
  try {
    const r = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom, prix })
    });
    if (!r.ok) throw new Error((await r.json()).error || 'Erreur add');
    setFeedback(fb, 'Ajout réussi !', true);
    e.target.reset();
  } catch (err) {
    console.error(err);
    setFeedback(fb, 'Ajout impossible : ' + err.message, false);
  }
});

document.getElementById('formDelId').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = new FormData(e.target).get('id');
  const fb = document.getElementById('fbDelId');
  try {
    const r = await fetch('/api/items/id/' + id, { method: 'DELETE' });
    if (!r.ok) throw new Error((await r.json()).error || 'Erreur delete ID');
    setFeedback(fb, 'Suppression par ID réussie !', true);
    e.target.reset();
  } catch (err) {
    console.warn(err);
    setFeedback(fb, 'Suppression par ID impossible : ' + err.message, false);
  }
});

document.getElementById('formDelName').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nom = new FormData(e.target).get('nom');
  const fb = document.getElementById('fbDelName');
  try {
    const r = await fetch('/api/items/name/' + encodeURIComponent(nom), { method: 'DELETE' });
    if (!r.ok) throw new Error((await r.json()).error || 'Erreur delete nom');
    setFeedback(fb, 'Suppression par nom réussie !', true);
    e.target.reset();
  } catch (err) {
    console.warn(err);
    setFeedback(fb, 'Suppression par nom impossible : ' + err.message, false);
  }
});

document.getElementById('formUpdate').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const id = fd.get('id');
  const nom = fd.get('nom');
  const prix = fd.get('prix');
  const payload = {};
  if (nom) payload.nom = nom;
  if (prix !== '') payload.prix = Number(prix);
  const fb = document.getElementById('fbUpdate');

  try {
    const r = await fetch('/api/items/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!r.ok) throw new Error((await r.json()).error || 'Erreur update');
    setFeedback(fb, 'Modification réussie !', true);
    e.target.reset();
  } catch (err) {
    console.warn(err);
    setFeedback(fb, 'Modification impossible : ' + err.message, false);
  }
});

// ====== Tri dynamique du tableau (Partie 4 - #1) ======
document.querySelectorAll('#itemsTable thead th').forEach(th => {
  th.addEventListener('click', () => {
    const field = th.dataset.field;
    if (sortState.field === field) {
      sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc';
    } else {
      sortState.field = field;
      sortState.dir = 'asc';
    }
    fetchItems(); // redraw with new sort
  });
});

// ====== Socket.io temps réel ======
const socket = io();
socket.on('connect', () => {
  wsStatus.textContent = 'Socket: connecté';
});
socket.on('disconnect', () => {
  wsStatus.textContent = 'Socket: déconnecté';
});
socket.on('items', (items) => {
  draw(items);
});

// ====== Ping MQTT status via REST simple (optionnel) ======
// (On n'a pas un vrai statut MQTT côté client, on peut juste informer via WebSocket côté serveur plus tard si besoin)
mqttStatus.textContent = 'MQTT: connecté (serveur)'; // indicatif pour l’UI

// Init
fetchItems();