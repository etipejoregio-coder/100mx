// CAMBIO PARA src/app.js
// Agrega estas variables y funciones justo antes de function loadQ():

const FACEOFF_WINDOW_MS = 60;
let faceoffTimer = null;
let faceoffCandidates = [];

function clearFaceoffPending() {
  if (faceoffTimer) clearTimeout(faceoffTimer);
  faceoffTimer = null;
  faceoffCandidates = [];
}

function resolveFaceoff() {
  if (faceoffTimer) clearTimeout(faceoffTimer);
  faceoffTimer = null;

  if (state.screen !== 'board' || state.phase !== 'faceoff' || state.buzzed || !faceoffCandidates.length) {
    faceoffCandidates = [];
    return;
  }

  // Si ambos equipos pulsaron dentro de la ventana, se elige un solo ganador al azar.
  const winner = faceoffCandidates.length > 1
    ? faceoffCandidates[Math.floor(Math.random() * faceoffCandidates.length)]
    : faceoffCandidates[0];

  faceoffCandidates = [];
  state.buzzed = winner;
  play('buzz');
  updateBoard();
}


// 1) Dentro de function loadQ(), agrega clearFaceoffPending() como primera instrucción:
function loadQ() {
  clearFaceoffPending();
  const n = cfg.questions.length;
  if (state.q >= n) state.q = 0;
  Object.assign(state, { revealed: [], strikes: 0, bank: 0, phase: 'faceoff', control: null, buzzed: null, stealTeam: null });
  state.just.clear();
  updateBoard();
  persist();
}


// 2) Reemplaza las funciones buzz() y resetBuzzers() actuales por estas:

function buzz(team, idx) {
  if (state.screen !== 'board' || state.phase !== 'faceoff' || state.buzzed) return;

  // Solo conserva una pulsación por equipo durante esta ventana.
  if (!faceoffCandidates.some((candidate) => candidate.team === team)) {
    faceoffCandidates.push({ team, idx });
  }

  // Si ya pulsaron ambos equipos, resuelve inmediatamente con ganador aleatorio.
  if (faceoffCandidates.length >= 2) {
    resolveFaceoff();
    return;
  }

  // Espera brevemente para detectar si el otro equipo pulsó casi al mismo tiempo.
  if (!faceoffTimer) {
    faceoffTimer = setTimeout(resolveFaceoff, FACEOFF_WINDOW_MS);
  }
}

function resetBuzzers() {
  clearFaceoffPending();
  state.buzzed = null;
  updateBoard();
}
