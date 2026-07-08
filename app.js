// Polla Mundialista Cuartos de Final 2026 - Draw Application Core

// 1. Core Data & Configuration
const FIXED_TEAMS = [
  {
    name: 'Francia',
    flag: '/flags/fr.svg',
    matchId: 'live-match-97'
  },
  {
    name: 'Marruecos',
    flag: '/flags/ma.svg',
    matchId: 'live-match-97'
  },
  {
    name: 'España',
    flag: '/flags/es.svg',
    matchId: 'live-match-98'
  },
  {
    name: 'Bélgica',
    flag: '/flags/be.svg',
    matchId: 'live-match-98'
  },
  {
    name: 'Noruega',
    flag: '/flags/no.svg',
    matchId: 'live-match-99'
  },
  {
    name: 'Inglaterra',
    flag: '/flags/gb-eng.svg',
    matchId: 'live-match-99'
  },
  {
    name: 'Argentina',
    flag: '/flags/ar.svg',
    matchId: 'live-match-100'
  },
  {
    name: 'Suiza',
    flag: '/flags/ch.svg',
    matchId: 'live-match-100'
  }
];

const TEAM_DATA = Object.fromEntries(FIXED_TEAMS.map(team => [team.name, team]));

const TOURNAMENT_MATCHES = [
  {
    id: '97',
    phase: 'quarters',
    phaseLabel: 'Cuartos de Final',
    date: '9 Jul, 15:00',
    dateFull: 'Jueves, 9 de julio de 2026',
    stadium: 'Estadio Gillette Stadium (Foxborough, MA) Boston',
    teamA: 'Francia',
    teamB: 'Marruecos'
  },
  {
    id: '98',
    phase: 'quarters',
    phaseLabel: 'Cuartos de Final',
    date: '10 Jul, 14:00',
    dateFull: 'Viernes, 10 de julio de 2026',
    stadium: 'Estadio SoFi Stadium (Inglewood, CA) Los Ángeles',
    teamA: 'España',
    teamB: 'Bélgica'
  },
  {
    id: '99',
    phase: 'quarters',
    phaseLabel: 'Cuartos de Final',
    date: '11 Jul, 16:00',
    dateFull: 'Sábado, 11 de julio de 2026',
    stadium: 'Estadio Hard Rock Stadium (Miami Gardens, FL) Miami',
    teamA: 'Noruega',
    teamB: 'Inglaterra'
  },
  {
    id: '100',
    phase: 'quarters',
    phaseLabel: 'Cuartos de Final',
    date: '11 Jul, 20:00',
    dateFull: 'Sábado, 11 de julio de 2026',
    stadium: 'Estadio Arrowhead Stadium (Kansas City, MO) Kansas City',
    teamA: 'Argentina',
    teamB: 'Suiza'
  },
  {
    id: '101',
    phase: 'semis',
    phaseLabel: 'Semifinal',
    date: '14 Jul, 15:00',
    dateFull: 'Martes, 14 de julio de 2026',
    stadium: 'Estadio Dallas',
    slotA: { type: 'winner', from: '97' },
    slotB: { type: 'winner', from: '98' }
  },
  {
    id: '102',
    phase: 'semis',
    phaseLabel: 'Semifinal',
    date: '15 Jul, 15:00',
    dateFull: 'Miércoles, 15 de julio de 2026',
    stadium: 'Estadio Atlanta',
    slotA: { type: 'winner', from: '99' },
    slotB: { type: 'winner', from: '100' }
  },
  {
    id: '103',
    phase: 'third',
    phaseLabel: 'Tercer Puesto',
    date: '18 Jul, 17:00',
    dateFull: 'Sábado, 18 de julio de 2026',
    stadium: 'Estadio Miami',
    slotA: { type: 'loser', from: '101' },
    slotB: { type: 'loser', from: '102' }
  },
  {
    id: '104',
    phase: 'final',
    phaseLabel: 'Gran Final',
    date: '19 Jul, 15:00',
    dateFull: 'Domingo, 19 de julio de 2026',
    stadium: 'Estadio Nueva York Nueva Jersey',
    slotA: { type: 'winner', from: '101' },
    slotB: { type: 'winner', from: '102' }
  }
];

const MATCH_RESULTS_KEY = 'polla-match-results';
let matchResults = loadMatchResults();

// Preload team flag SVG images for high-performance canvas rendering
const teamFlagImages = {};
function preloadFlagImages() {
  FIXED_TEAMS.forEach(team => {
    const img = new Image();
    img.src = team.flag;
    img.onload = () => {
      if (orderWheel) orderWheel.draw();
      if (teamWheel) teamWheel.draw();
    };
    teamFlagImages[team.name] = img;
  });
}

// Color palette matching the official visual identity logo
const WHEEL_COLORS = [
  '#ef233c', // Red
  '#1d4ed8', // Blue
  '#9ee310', // Lime Green
  '#ff7300', // Orange
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#c084fc', // Lavender
  '#ffd700'  // Gold
];

// State variables
let players = [];
let fee = 30000;
let prize = 240000;

let remainingPlayersToDrawOrder = [];
let drawnPlayerOrder = []; // Positions 1 to 8

let remainingTeamsToDraw = [];
let playerTeamAssignments = {}; // { teamName: playerName }
let currentPlayerTurnIndex = 0;

// Wheel objects
let orderWheel = null;
let teamWheel = null;

// Audio Context
let audioCtx = null;

// Confetti object
let confetti = null;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Preload flag SVG images
  preloadFlagImages();

  // Initialize Confetti
  const confettiCanvas = document.getElementById('confetti-canvas');
  confetti = new ConfettiEngine(confettiCanvas);

  // Setup Event Listeners
  setupEventListeners();

  // Setup inputs behavior
  setupFeeSelection();
});

// 2. Event Listeners Setup
function setupEventListeners() {
  // Config section buttons
  document.getElementById('btn-clear-players').addEventListener('click', clearPlayerNames);
  document.getElementById('btn-start-sorteo').addEventListener('click', startOrderPhase);

  // Phase 1 navigation & controls
  document.getElementById('btn-back-to-config').addEventListener('click', backToConfig);
  document.getElementById('btn-spin-order').addEventListener('click', spinOrderWheel);
  document.getElementById('btn-go-to-teams').addEventListener('click', startTeamsPhase);

  // Phase 2 controls
  document.getElementById('btn-spin-team').addEventListener('click', spinTeamWheel);
  document.getElementById('btn-go-to-results').addEventListener('click', showResultsPhase);

  // Phase 3 controls
  document.getElementById('btn-copy-whatsapp').addEventListener('click', copyResultsToClipboard);
  document.getElementById('btn-restart-sorteo').addEventListener('click', confirmRestart);
}

// 3. Audio Synthesis
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTickSound() {
  initAudio();
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(900, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.04);

  gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

function playWinSound() {
  initAudio();
  if (!audioCtx) return;

  const t = audioCtx.currentTime;
  const notes = [261.63, 329.63, 392.00, 523.25];
  notes.forEach((freq, index) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t + index * 0.08);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.15, t + index * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + index * 0.08 + 0.6);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(t + index * 0.08);
    osc.stop(t + index * 0.08 + 0.7);
  });
}

// 4. Configuration Phase Logic
function clearPlayerNames() {
  const inputs = document.querySelectorAll('.player-input');
  inputs.forEach(input => {
    input.value = '';
  });
  inputs[0].focus();
}

function setupFeeSelection() {
  const options = document.querySelectorAll('.fee-option-inline');
  const prizeDisplay = document.getElementById('prize-display');
  const prizeFormula = document.getElementById('prize-formula');

  function updatePrizeDisplay() {
    const formattedFee = fee.toLocaleString('es-CO');
    if (prizeDisplay) {
      prizeDisplay.textContent = `$${prize.toLocaleString('es-CO')}`;
    }
    if (prizeFormula) {
      prizeFormula.textContent = `8 participantes × $${formattedFee}`;
    }
  }

  options.forEach(option => {
    option.addEventListener('click', () => {
      options.forEach(opt => opt.classList.remove('active'));
      const input = option.querySelector('input[type="radio"]');
      input.checked = true;
      option.classList.add('active');

      fee = parseInt(input.value, 10);
      prize = fee * 8;
      updatePrizeDisplay();
    });
  });

  updatePrizeDisplay();
}

function startOrderPhase() {
  initAudio();

  players = [];
  let hasEmpty = false;

  const inputs = document.querySelectorAll('.player-input');
  inputs.forEach((input, index) => {
    const val = input.value.trim();
    if (!val) {
      hasEmpty = true;
      input.classList.add('input-error');
      setTimeout(() => input.classList.remove('input-error'), 1500);
    } else {
      players.push(val);
    }
  });

  if (hasEmpty) {
    alert('Por favor completa los nombres de los 8 participantes.');
    return;
  }

  remainingPlayersToDrawOrder = [...players];
  drawnPlayerOrder = [];

  switchView('config-section', 'order-draw-section');

  const slots = document.querySelectorAll('#order-list-display .order-slot');
  slots.forEach(slot => {
    slot.classList.remove('filled');
    slot.querySelector('.slot-name').textContent = 'Esperando sorteo...';
    slot.querySelector('.slot-name').classList.add('empty');
  });
  document.getElementById('order-phase-next-bar').classList.add('hidden');
  document.getElementById('btn-spin-order').disabled = false;

  const canvas = document.getElementById('order-wheel-canvas');
  orderWheel = new RouletteWheel(canvas, remainingPlayersToDrawOrder, {
    colors: WHEEL_COLORS,
    onTick: playTickSound
  });
  orderWheel.draw();

  updateOrderAnnouncement();
}

function updateOrderAnnouncement() {
  const nextPos = drawnPlayerOrder.length + 1;
  const ann = document.getElementById('order-turn-announcement');
  if (nextPos <= 8) {
    ann.innerHTML = `Próximo turno: ¡Gira para definir la posición <strong class="active-player-highlight">#${nextPos}</strong>!`;
  } else {
    ann.innerHTML = `🎉 ¡Orden de sorteo definido con éxito!`;
  }
}

function spinOrderWheel() {
  if (remainingPlayersToDrawOrder.length === 0 || orderWheel.isSpinning) return;

  const btn = document.getElementById('btn-spin-order');
  btn.disabled = true;

  const targetIndex = Math.floor(Math.random() * remainingPlayersToDrawOrder.length);

  orderWheel.spin(targetIndex, 5000, (winningPlayer) => {
    playWinSound();
    confetti.burst(100);

    drawnPlayerOrder.push(winningPlayer);
    remainingPlayersToDrawOrder = remainingPlayersToDrawOrder.filter(p => p !== winningPlayer);

    const pos = drawnPlayerOrder.length;
    const slot = document.querySelector(`#order-list-display .order-slot[data-slot="${pos}"]`);
    if (slot) {
      slot.classList.add('filled');
      const nameNode = slot.querySelector('.slot-name');
      nameNode.textContent = winningPlayer;
      nameNode.classList.remove('empty');
    }

    if (remainingPlayersToDrawOrder.length > 0) {
      orderWheel.setItems(remainingPlayersToDrawOrder);
      btn.disabled = false;
      updateOrderAnnouncement();
    } else {
      updateOrderAnnouncement();
      document.getElementById('order-phase-next-bar').classList.remove('hidden');
    }
  });
}

function backToConfig() {
  switchView('order-draw-section', 'config-section');
}

function startTeamsPhase() {
  switchView('order-draw-section', 'team-draw-section');

  remainingTeamsToDraw = [...FIXED_TEAMS];
  playerTeamAssignments = {};
  currentPlayerTurnIndex = 0;

  const assignedLabels = document.querySelectorAll('.competitor .player-assigned');
  assignedLabels.forEach(lbl => {
    lbl.textContent = 'Sin asignar';
    lbl.classList.add('empty');
  });

  const competitors = document.querySelectorAll('.competitor');
  competitors.forEach(c => c.classList.remove('highlight-assignment'));

  document.getElementById('team-phase-next-bar').classList.add('hidden');
  document.getElementById('btn-spin-team').disabled = false;

  const canvas = document.getElementById('team-wheel-canvas');
  teamWheel = new RouletteWheel(canvas, remainingTeamsToDraw, {
    colors: WHEEL_COLORS,
    onTick: playTickSound
  });
  teamWheel.draw();

  updateTeamAnnouncement();
}

function updateTeamAnnouncement() {
  const activePlayer = drawnPlayerOrder[currentPlayerTurnIndex];
  const activePos = currentPlayerTurnIndex + 1;
  const nameHighlight = document.getElementById('active-player-name');
  const posHighlight = document.getElementById('active-player-position');

  nameHighlight.textContent = activePlayer;
  posHighlight.textContent = activePos;
}

function spinTeamWheel() {
  if (remainingTeamsToDraw.length === 0 || teamWheel.isSpinning) return;

  const btn = document.getElementById('btn-spin-team');
  btn.disabled = true;

  const targetIndex = Math.floor(Math.random() * remainingTeamsToDraw.length);

  teamWheel.spin(targetIndex, 5000, (winningTeam) => {
    playWinSound();
    confetti.burst(100);

    const activePlayer = drawnPlayerOrder[currentPlayerTurnIndex];
    playerTeamAssignments[winningTeam.name] = activePlayer;

    const competitorElement = document.querySelector(`.competitor[data-team="${winningTeam.name}"]`);
    if (competitorElement) {
      competitorElement.classList.add('highlight-assignment');
      const playerLabel = competitorElement.querySelector('.player-assigned');
      playerLabel.textContent = activePlayer;
      playerLabel.classList.remove('empty');
    }

    const announcement = document.getElementById('team-turn-announcement');
    announcement.innerHTML = `🎉 ¡<span class="active-player-highlight">${activePlayer}</span> obtuvo a <img src="${winningTeam.flag}" alt="${winningTeam.name}" class="team-flag-inline" width="28" height="20"> <strong>${winningTeam.name}</strong>!`;

    remainingTeamsToDraw = remainingTeamsToDraw.filter(t => t.name !== winningTeam.name);

    currentPlayerTurnIndex++;

    setTimeout(() => {
      if (currentPlayerTurnIndex < 8) {
        teamWheel.setItems(remainingTeamsToDraw);
        btn.disabled = false;
        updateTeamAnnouncement();
      } else {
        announcement.innerHTML = "🎉 ¡Asignaciones completas!";
        document.getElementById('team-phase-next-bar').classList.remove('hidden');
        confetti.start();
      }
    }, 2500);
  });
}

// 7. Phase 3: Results Summary with Flags (MODIFIED)
function showResultsPhase() {
  confetti.stop();
  switchView('team-draw-section', 'results-section');

  confetti.burst(150);

  // Fill in prize summary details
  const formattedFee = fee.toLocaleString('es-CO');
  const formattedPrize = prize.toLocaleString('es-CO');
  document.getElementById('summary-fee').textContent = `$${formattedFee}`;
  document.getElementById('summary-prize').textContent = `$${formattedPrize}`;
  const summaryFormula = document.getElementById('summary-formula');
  if (summaryFormula) {
    summaryFormula.textContent = `8 × $${formattedFee}`;
  }

  // Update results with player names
  FIXED_TEAMS.forEach(team => {
    const playerLabel = document.getElementById(`res-team-${team.name}`);
    if (playerLabel) {
      // Update the text content with the player name
      playerLabel.textContent = playerTeamAssignments[team.name] || 'N/A';
    }
  });

  // Prepare and show WhatsApp message
  buildWhatsAppMessage();
}

// MODIFIED: WhatsApp message with better flag representation
function buildWhatsAppMessage() {
  const formattedFee = fee.toLocaleString('es-CO');
  const formattedPrize = prize.toLocaleString('es-CO');

  // Map team names to emoji flags for WhatsApp
  const teamEmojis = {
    'Francia': '🇫🇷',
    'Marruecos': '🇲🇦',
    'España': '🇪🇸',
    'Bélgica': '🇧🇪',
    'Noruega': '🇳🇴',
    'Inglaterra': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    'Argentina': '🇦🇷',
    'Suiza': '🇨🇭'
  };

  let text = `🏆⚽ *POLLA - CUARTOS DE FINAL MUNDIAL 2026* ⚽🏆\n\n`;
  text += `¡Sorteo oficial finalizado! 🎰🍀\n\n`;
  text += `💰 *Valor de Cuota:* $${formattedFee} COP por persona\n`;
  text += `🥇 *Premio al Ganador:* $${formattedPrize} COP\n`;
  text += `🔒 *Transparencia:* Todo el dinero recaudado será guardado en un bolsillo de Nequi y permanecerá allí hasta la finalización de la gran final, momento en el que se entregará el premio al ganador.\n\n`;
  text += `⚽ *ASIGNACIÓN DE EQUIPOS Y ENFRENTAMIENTOS:* \n\n`;

  // Group teams by matchId
  const matchGroups = {};
  FIXED_TEAMS.forEach(team => {
    if (!matchGroups[team.matchId]) {
      matchGroups[team.matchId] = [];
    }
    matchGroups[team.matchId].push(team);
  });

  const matchDetails = {
    'live-match-97': { date: 'Jueves, 9 de julio | 16:00', stadium: 'Estadio Boston' },
    'live-match-98': { date: 'Viernes, 10 de julio | 15:00', stadium: 'Estadio Los Ángeles' },
    'live-match-99': { date: 'Sábado, 11 de julio | 17:00', stadium: 'Estadio Miami' },
    'live-match-100': { date: 'Sábado, 11 de julio | 21:00', stadium: 'Estadio Kansas City' }
  };

  Object.keys(matchGroups).forEach(matchId => {
    const teams = matchGroups[matchId];
    if (teams.length === 2) {
      const team1 = teams[0];
      const team2 = teams[1];
      const player1 = playerTeamAssignments[team1.name] || '';
      const player2 = playerTeamAssignments[team2.name] || '';
      const details = matchDetails[matchId] || { date: '', stadium: '' };

      text += `${teamEmojis[team1.name] || '🏳️'} *${team1.name}* (${player1}) vs ${teamEmojis[team2.name] || '🏳️'} *${team2.name}* (${player2})\n`;
      text += `🗓️ ${details.date} | ${details.stadium}\n\n`;
    }
  });

  text += `🍀 ¡Mucha suerte para todos y que gane el mejor! ⚽🏆`;

  const txtArea = document.getElementById('whatsapp-text-area');
  txtArea.value = text;
}

function copyResultsToClipboard() {
  const txtArea = document.getElementById('whatsapp-text-area');
  txtArea.select();
  txtArea.setSelectionRange(0, 99999);

  try {
    navigator.clipboard.writeText(txtArea.value);
  } catch (err) {
    document.execCommand('copy');
  }

  const toast = document.getElementById('copy-toast');
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

function confirmRestart() {
  if (confirm('¿Estás seguro de que deseas reiniciar el sorteo? Se perderán las asignaciones actuales.')) {
    switchView('results-section', 'config-section');
  }
}

// 8. General Helpers
function switchView(fromId, toId) {
  document.getElementById(fromId).classList.remove('active');
  document.getElementById(toId).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================================
// ROULETTE WHEEL ENGINE
// ============================================================================
class RouletteWheel {
  constructor(canvas, items, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = items;
    this.rotation = 0;
    this.isSpinning = false;
    this.colors = options.colors || WHEEL_COLORS;
    this.onTick = options.onTick || null;
    this.onFinished = options.onFinished || null;
  }

  setItems(newItems) {
    this.items = newItems;
    this.draw();
  }

  draw() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2 - 15;

    this.ctx.clearRect(0, 0, w, h);

    const N = this.items.length;
    if (N === 0) return;
    const slice = (2 * Math.PI) / N;

    this.ctx.save();
    this.ctx.translate(cx, cy);
    this.ctx.rotate(this.rotation);

    for (let i = 0; i < N; i++) {
      const startAngle = i * slice;
      const endAngle = (i + 1) * slice;
      const midAngle = startAngle + slice / 2;

      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.arc(0, 0, r, startAngle, endAngle);
      this.ctx.closePath();

      this.ctx.fillStyle = this.colors[i % this.colors.length];
      this.ctx.fill();

      this.ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      this.ctx.save();
      this.ctx.rotate(midAngle);

      const bg = this.colors[i % this.colors.length];
      this.ctx.fillStyle = (bg === '#ffffff' || bg === '#ffd700' || bg === '#00f2fe') ? '#0b0d19' : '#ffffff';
      this.ctx.font = 'bold 15px Outfit, sans-serif';
      this.ctx.textAlign = 'right';
      this.ctx.textBaseline = 'middle';

      const item = this.items[i];
      const isTeam = typeof item === 'object';
      const text = isTeam ? item.name : item;

      if (isTeam) {
        const img = teamFlagImages[item.name];
        if (img && img.complete) {
          this.ctx.drawImage(img, r - 42, -10, 28, 20);
          this.ctx.fillText(text, r - 52, 0);
        } else {
          this.ctx.fillText(text, r - 30, 0);
        }
      } else {
        this.ctx.fillText(text, r - 30, 0);
      }
      this.ctx.restore();
    }

    this.ctx.beginPath();
    this.ctx.arc(0, 0, 32, 0, 2 * Math.PI);
    this.ctx.fillStyle = '#0b0d19';
    this.ctx.strokeStyle = '#ffd700';
    this.ctx.lineWidth = 4;
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(0, 0, 10, 0, 2 * Math.PI);
    this.ctx.fillStyle = '#ffd700';
    this.ctx.fill();

    this.ctx.restore();
  }

  spin(targetIndex, duration = 5000, callback) {
    if (this.isSpinning) return;
    this.isSpinning = true;

    const N = this.items.length;
    const slice = (2 * Math.PI) / N;

    const targetWedgeAngle = (targetIndex + 0.5) * slice;
    let targetRotation = (3 * Math.PI / 2) - targetWedgeAngle;

    while (targetRotation < 0) {
      targetRotation += 2 * Math.PI;
    }

    const spinsCount = 7 + Math.floor(Math.random() * 3);
    const startRotation = this.rotation % (2 * Math.PI);
    const finalRotation = startRotation + (spinsCount * 2 * Math.PI) + (targetRotation - startRotation);

    const startTime = performance.now();
    let lastSegment = -1;

    const animate = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const ease = 1 - Math.pow(1 - progress, 5);
      this.rotation = startRotation + (finalRotation - startRotation) * ease;

      const currentSegment = this.getCurrentSegment();
      if (currentSegment !== lastSegment && lastSegment !== -1) {
        if (this.onTick) this.onTick();
      }
      lastSegment = currentSegment;

      this.draw();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isSpinning = false;
        this.rotation = finalRotation % (2 * Math.PI);
        this.draw();
        if (callback) callback(this.items[targetIndex]);
        if (this.onFinished) this.onFinished(this.items[targetIndex]);
      }
    };

    requestAnimationFrame(animate);
  }

  getCurrentSegment() {
    const N = this.items.length;
    if (N === 0) return -1;
    const slice = (2 * Math.PI) / N;

    let targetAngle = (3 * Math.PI / 2 - this.rotation) % (2 * Math.PI);
    if (targetAngle < 0) {
      targetAngle += 2 * Math.PI;
    }

    return Math.floor(targetAngle / slice) % N;
  }
}

// ============================================================================
// CONFETTI ENGINE
// ============================================================================
class ConfettiEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.active = false;
    this.animId = null;

    window.addEventListener('resize', () => {
      if (this.active) {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      }
    });
  }

  start() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.particles = [];
    this.active = true;

    const colors = ['#ffd700', '#00f2fe', '#4facfe', '#00e676', '#ff007f', '#ffffff'];
    for (let i = 0; i < 180; i++) {
      this.particles.push(this.createParticle(colors, true));
    }

    if (this.animId) cancelAnimationFrame(this.animId);
    this.animate();
  }

  stop() {
    this.active = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  burst(count = 100) {
    const wasActive = this.active;
    if (!wasActive) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      this.active = true;
    }

    const colors = ['#ffd700', '#00f2fe', '#4facfe', '#00e676', '#ff007f', '#ffffff'];
    const originX = this.canvas.width / 2;
    const originY = this.canvas.height + 10;

    for (let i = 0; i < count; i++) {
      const angle = Math.PI + (Math.random() * Math.PI - Math.PI / 2) * 0.7;
      const speed = Math.random() * 12 + 8;

      this.particles.push({
        x: originX,
        y: originY,
        r: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.08 + 0.03,
        tiltAngle: 0,
        vy: Math.sin(angle) * speed,
        vx: Math.cos(angle) * speed,
        gravity: 0.25,
        isBurst: true
      });
    }

    if (!wasActive) {
      if (this.animId) cancelAnimationFrame(this.animId);
      this.animate();
    }
  }

  createParticle(colors, randomY = false) {
    return {
      x: Math.random() * this.canvas.width,
      y: randomY ? (Math.random() * this.canvas.height - this.canvas.height) : -20,
      r: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.07 + 0.02,
      tiltAngle: 0,
      vy: Math.random() * 3 + 2,
      vx: Math.random() * 2 - 1,
      gravity: 0,
      isBurst: false
    };
  }

  animate() {
    if (!this.active) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    let remaining = 0;
    const colors = ['#ffd700', '#00f2fe', '#4facfe', '#00e676', '#ff007f', '#ffffff'];

    this.particles.forEach((p, index) => {
      p.tiltAngle += p.tiltAngleIncremental;

      if (p.isBurst) {
        p.vy += p.gravity;
        p.x += p.vx + Math.sin(p.tiltAngle) * 0.3;
        p.y += p.vy;
      } else {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.tiltAngle) * 0.5;
      }

      p.tilt = Math.sin(p.tiltAngle) * 5;

      if (p.y < this.canvas.height + 20 && p.x > -20 && p.x < this.canvas.width + 20) {
        remaining++;
        this.ctx.beginPath();
        this.ctx.lineWidth = p.r;
        this.ctx.strokeStyle = p.color;
        this.ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        this.ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        this.ctx.stroke();
      } else if (!p.isBurst) {
        this.particles[index] = this.createParticle(colors, false);
        remaining++;
      }
    });

    if (remaining > 0) {
      this.animId = requestAnimationFrame(() => this.animate());
    } else {
      this.stop();
    }
  }
}