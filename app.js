/**
 * 도덕 탐험대! 4개의 마음 보석을 찾아라
 * Core Gameplay & Interaction Logic
 */

// ==================== GAME STATE ====================
const gameState = {
  explorerName: '',
  currentChapter: 'map',
  unlockedChapters: {
    1: true,  // Confidence (Always unlocked at start)
    2: false, // Diligence
    3: false, // Happiness
    4: false  // Wisdom
  },
  gemsCollected: {
    confidence: false,
    diligence: false,
    happiness: false,
    wisdom: false
  },
  
  // Chapter 1: Confidence Data
  selectedStrengths: [],
  
  // Chapter 2: Diligence Data
  diligenceMatchedPairs: 0,
  scheduleSlots: {
    morning: null,
    'afternoon-1': null,
    'afternoon-2': null,
    evening: null,
    night: null
  },
  
  // Chapter 3: Happiness Data
  happinessLetter: {
    theme: 'sunset',
    recipient: '사랑하는 엄마께',
    content: '',
    stamp: '💝'
  },
  happinessFruitsOnTree: 0,
  selectedHappinessFruits: new Set(),
  
  // Chapter 4: Wisdom Data
  wisdomSortIndex: 0,
  wisdomQuizIndex: 0,
  wisdomSortedCount: 0
};

// Constant data definitions
const STRENGTHS_POOL = [
  "🤝 배려심", "💪 도전정신", "😊 인사성", "🎨 창의성", 
  "🔥 끈기", "🗣️ 솔직함", "👂 경청하기", "⏰ 약속 지키기",
  "💖 양보하기", "🌟 긍정적인 생각", "🧹 스스로 정리", "📚 독서 사랑"
];

const DILIGENCE_CARDS = [
  { id: 'act-1', pair: '1', type: 'action', text: '⏰ 매일 아침 정해진 시간에 벌떡 일어나기' },
  { id: 'res-1', pair: '1', type: 'result', text: '하루를 여유롭고 활기차게 시작해요!' },
  { id: 'act-2', pair: '2', type: 'action', text: '🧹 사용한 물건 스스로 정리하기' },
  { id: 'res-2', pair: '2', type: 'result', text: '쾌적한 방에서 마음도 상쾌해져요!' },
  { id: 'act-3', pair: '3', type: 'action', text: '📖 미루지 않고 할 일 끝마치기' },
  { id: 'res-3', pair: '3', type: 'result', text: '약속을 잘 지켜 주변에 신뢰를 줘요!' }
];

const SCHEDULE_TASKS = [
  { id: 'task-morning', correctSlot: 'morning', text: '🌅 아침식사 & 등교 준비' },
  { id: 'task-afternoon-1', correctSlot: 'afternoon-1', text: '🏫 학교 공부 & 경청' },
  { id: 'task-afternoon-2', correctSlot: 'afternoon-2', text: '🚴 신체 운동 & 가족 돕기' },
  { id: 'task-evening', correctSlot: 'evening', text: '📚 저녁 정리 & 예습 복습' },
  { id: 'task-night', correctSlot: 'night', text: '🛌 푹 쉬며 꿈나라 여행' }
];

const WISDOM_TRAITS = [
  { text: "지치지 않고 수천 개의 연산을 1초 만에 끝내기", type: "ai" },
  { text: "슬퍼하는 친구에게 공감하며 따뜻하게 위로하기", type: "human" },
  { text: "대량의 뉴스 기사를 수집하여 요약 보고서 만들기", type: "ai" },
  { text: "정의와 양심을 바탕으로 도덕적으로 행동 판단하기", type: "human" },
  { text: "목표를 향해 새로운 정보를 수집하고 지속적으로 배우기", type: "both" },
  { text: "사회에 유용한 문제 해결 방안을 고민하고 실천하기", type: "both" }
];

const WISDOM_QUIZ = [
  {
    question: "인공지능이 그린 그림이 아주 멋집니다. 이것을 통째로 내가 그린 미술 방학 숙제로 제출해도 될까요?",
    options: [
      { text: "A) 그렇다. AI를 사용하는 것도 실력이므로 내 작품으로 낸다.", correct: false },
      { text: "B) 아니다. AI 저작물임을 솔직히 밝히고 원작자의 노력을 존중한다.", correct: true }
    ],
    explanation: "인공지능 도구를 사용할 때는 정직함이 중요해요. 다른 창작자의 데이터가 포함되었을 수 있으므로 스스로의 정성을 들여 과제를 완성하고, AI 사용 여부를 정직히 표현해야 합니다."
  },
  {
    question: "SNS에서 연예인이나 친구의 얼굴을 AI로 교묘하게 합성해 우스꽝스럽게 만든 사진(딥페이크)을 보았을 때 올바른 대처법은?",
    options: [
      { text: "A) 다른 사람들이 보지 못하게 신고하고 사실이 아닌 것을 알린다.", correct: true },
      { text: "B) 너무 웃기고 재미있으므로 단체 대화방에 얼른 퍼트린다.", correct: false }
    ],
    explanation: "AI 기술을 이용한 거짓 정보나 합성 이미지(딥페이크)를 퍼트리는 것은 누군가에게 큰 마음의 상처를 주는 잘못된 행동이에요. 사실 여부를 판단하고 신고해야 합니다."
  },
  {
    question: "인공지능 챗봇(AI 스피커)은 감정이 없는 로봇이므로, 욕설이나 나쁜 말을 마음대로 하며 대화해도 될까요?",
    options: [
      { text: "A) 괜찮다. 컴퓨터 기계일 뿐이므로 욕을 해도 상처받지 않는다.", correct: false },
      { text: "B) 안 된다. 기계를 대할 때도 나 스스로의 바른 언어 습관을 위해 고운 말을 사용한다.", correct: true }
    ],
    explanation: "비록 인공지능이 감정이 없는 기계일지라도, 나쁜 언어를 자주 사용하면 우리의 도덕성과 일상 언어 습관도 굳어지게 돼요. 언제나 고운 말, 바른 말을 실천하는 것이 지혜로운 탐험대원의 자세입니다."
  }
];

// Map Coordinate Points (matches left/top styles in index.html)
const MAP_COORDINATES = {
  1: { x: 120, y: 300, name: 'confidence' },
  2: { x: 310, y: 190, name: 'diligence' },
  3: { x: 490, y: 290, name: 'happiness' },
  4: { x: 680, y: 150, name: 'wisdom' },
  5: { x: 400, y: 220, name: 'center' } // Certificate Center
};

// ==================== WEB AUDIO EFFECTS ====================
class AudioSynth {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playPop() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.12);
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
    
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playFlip() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'triangle';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.1);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playSuccess() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Arpeggio
    const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sine';
      
      const start = now + (idx * 0.08);
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.35);
      
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  playGemCollected() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Magical chime sweeping up
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      const start = now + (idx * 0.06);
      osc.frequency.setValueAtTime(f, start);
      osc.frequency.exponentialRampToValueAtTime(f * 1.05, start + 0.4); // Vibrato effect
      
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      
      osc.start(start);
      osc.stop(start + 0.5);
    });
  }

  playError() {
    this.init();
    if (!this.ctx) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    
    const now = this.ctx.currentTime;
    osc1.frequency.setValueAtTime(130, now); // Low discordant tones
    osc2.frequency.setValueAtTime(135, now);
    
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
    
    osc1.start(now);
    osc2.start(now);
    
    osc1.stop(now + 0.25);
    osc2.stop(now + 0.25);
  }
}

const sfx = new AudioSynth();

// ==================== CONFETTI EFFECT SYSTEM ====================
const confettiSystem = {
  canvas: null,
  ctx: null,
  particles: [],
  active: false,
  colors: ['#f59e0b', '#0ea5e9', '#ec4899', '#10b981', '#6366f1', '#a855f7'],

  init() {
    this.canvas = document.getElementById('confetti-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    if (this.canvas) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
  },

  spawn(count = 100) {
    if (!this.canvas) this.init();
    this.resize();
    
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: -20 - (Math.random() * 100),
        r: Math.random() * 6 + 4,
        d: Math.random() * this.canvas.height,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0,
        vy: Math.random() * 3 + 2,
        vx: Math.random() * 2 - 1
      });
    }
    
    if (!this.active) {
      this.active = true;
      this.loop();
    }
  },

  loop() {
    if (!this.active || !this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    let activeParticles = 0;
    
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.tiltAngle) * 0.5;
      p.tilt = Math.sin(p.tiltAngle - (i / 3)) * 15;
      
      if (p.y <= this.canvas.height + 20) {
        activeParticles++;
        this.ctx.beginPath();
        this.ctx.lineWidth = p.r;
        this.ctx.strokeStyle = p.color;
        this.ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        this.ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        this.ctx.stroke();
      }
    }
    
    if (activeParticles === 0) {
      this.active = false;
      this.particles = [];
    } else {
      requestAnimationFrame(() => this.loop());
    }
  }
};

// ==================== SCREEN NAVIGATION ====================
function showScreen(screenId) {
  // Hide all screens
  document.querySelectorAll('.game-screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  // Show target screen
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
  }
  
  // Update state
  gameState.currentChapter = screenId.replace('screen-', '');
  
  // Reset explorer character positioning on map entrance
  if (screenId === 'screen-map') {
    updateMapState();
  }
}

// Adjust Explorer Avatar positioning on Map
function updateMapState() {
  const avatar = document.getElementById('explorer-avatar');
  if (!avatar) return;
  
  // Determine current chapter level to position character
  let currentLevel = 1;
  if (gameState.unlockedChapters[4]) {
    currentLevel = 4;
  } else if (gameState.unlockedChapters[3]) {
    currentLevel = 3;
  } else if (gameState.unlockedChapters[2]) {
    currentLevel = 2;
  }
  
  const coords = MAP_COORDINATES[currentLevel];
  avatar.style.left = `${coords.x}px`;
  avatar.style.top = `${coords.y}px`;
  
  // Update locked/unlocked nodes visually
  for (let ch = 1; ch <= 4; ch++) {
    const node = document.getElementById(getNodeId(ch));
    if (!node) continue;
    
    if (gameState.gemsCollected[getGemName(ch)]) {
      node.className = 'map-node node-completed';
      node.querySelector('.node-status').textContent = '완료 ✨';
    } else if (gameState.unlockedChapters[ch]) {
      node.className = 'map-node node-unlocked';
      node.querySelector('.node-status').textContent = '탐험 가능';
    } else {
      node.className = 'map-node node-locked';
      node.querySelector('.node-status').textContent = '잠김 🔒';
    }
  }
  
  // Check if certificate button should be enabled
  const certBtn = document.getElementById('btn-goto-certificate');
  const allGemsCollected = Object.values(gameState.gemsCollected).every(val => val === true);
  
  if (allGemsCollected) {
    certBtn.classList.remove('btn-locked');
    certBtn.removeAttribute('disabled');
    certBtn.classList.add('btn-success');
    certBtn.style.animation = 'pulse-border 1.5s infinite';
  } else {
    certBtn.classList.add('btn-locked');
    certBtn.setAttribute('disabled', 'true');
    certBtn.classList.remove('btn-success');
    certBtn.style.animation = 'none';
  }
}

function getNodeId(ch) {
  const mapping = { 1: 'node-confidence', 2: 'node-diligence', 3: 'node-happiness', 4: 'node-wisdom' };
  return mapping[ch];
}

function getGemName(ch) {
  const mapping = { 1: 'confidence', 2: 'diligence', 3: 'happiness', 4: 'wisdom' };
  return mapping[ch];
}

// ==================== GEM INVENTORY CONTROL ====================
function collectGem(gemType) {
  gameState.gemsCollected[gemType] = true;
  
  // Update corresponding UI inventory slot
  const slot = document.getElementById(`slot-gem-${gemType}`);
  if (slot) {
    slot.classList.add('unlocked');
    const symbol = slot.querySelector('.gem-symbol');
    symbol.classList.remove('grayscale');
  }
  
  sfx.playGemCollected();
  confettiSystem.spawn(120);
}

// ==================== CHAPTER 1: CONFIDENCE IMPLEMENTATION ====================
function initConfidenceChapter() {
  gameState.selectedStrengths = [];
  document.getElementById('selected-strength-count').textContent = '0';
  document.getElementById('selected-strengths').innerHTML = '<span class="placeholder-text">장점 보물을 터치해 담아보세요!</span>';
  document.getElementById('btn-confidence-to-step2').setAttribute('disabled', 'true');
  
  // Set default form values
  document.getElementById('cartoon-input-name').value = gameState.explorerName;
  document.getElementById('cartoon-input-hobby').value = '';
  document.getElementById('cartoon-strengths-list').textContent = '(장점보물을 찾아주세요)';
  
  // Show Step 1
  document.getElementById('confidence-step1').classList.add('active');
  document.getElementById('confidence-step2').classList.remove('active');
  
  // Populate bubble area
  const container = document.getElementById('bubble-container');
  container.innerHTML = '';
  
  const width = container.clientWidth || 650;
  const height = container.clientHeight || 250;
  
  STRENGTHS_POOL.forEach((str, index) => {
    const bubble = document.createElement('div');
    bubble.className = 'bubble-item';
    bubble.textContent = str;
    
    // Random placement with margin boundaries
    const bubbleX = Math.random() * (width - 90) + 10;
    const bubbleY = Math.random() * (height - 90) + 10;
    
    bubble.style.left = `${bubbleX}px`;
    bubble.style.top = `${bubbleY}px`;
    
    // Floating delay offset
    bubble.style.animationDelay = `${Math.random() * 2}s`;
    bubble.style.animationDuration = `${3 + Math.random() * 3}s`;
    
    bubble.addEventListener('click', () => popBubble(bubble, str));
    container.appendChild(bubble);
  });
}

function popBubble(bubbleEl, strengthText) {
  if (bubbleEl.classList.contains('popped')) return;
  
  sfx.playPop();
  bubbleEl.classList.add('popped');
  
  // Handle Selection Limit (3 strengths)
  if (gameState.selectedStrengths.length < 3 && !gameState.selectedStrengths.includes(strengthText)) {
    gameState.selectedStrengths.push(strengthText);
    updateSelectedStrengthsUI();
  }
}

function updateSelectedStrengthsUI() {
  const container = document.getElementById('selected-strengths');
  const countSpan = document.getElementById('selected-strength-count');
  
  countSpan.textContent = gameState.selectedStrengths.length;
  
  if (gameState.selectedStrengths.length === 0) {
    container.innerHTML = '<span class="placeholder-text">장점 보물을 터치해 담아보세요!</span>';
    document.getElementById('btn-confidence-to-step2').setAttribute('disabled', 'true');
    return;
  }
  
  container.innerHTML = '';
  gameState.selectedStrengths.forEach(str => {
    const tag = document.createElement('span');
    tag.className = 'strength-tag';
    tag.innerHTML = `${str} <button class="btn-remove-tag" title="제거">&times;</button>`;
    
    tag.querySelector('.btn-remove-tag').addEventListener('click', (e) => {
      e.stopPropagation();
      removeStrengthTag(str);
    });
    
    container.appendChild(tag);
  });
  
  // Check completion to enable next button
  const nextBtn = document.getElementById('btn-confidence-to-step2');
  if (gameState.selectedStrengths.length === 3) {
    nextBtn.removeAttribute('disabled');
    nextBtn.classList.add('pulse');
  } else {
    nextBtn.setAttribute('disabled', 'true');
    nextBtn.classList.remove('pulse');
  }
}

function removeStrengthTag(str) {
  gameState.selectedStrengths = gameState.selectedStrengths.filter(item => item !== str);
  
  // Unpop bubble on board
  const bubbles = document.querySelectorAll('.bubble-item');
  bubbles.forEach(b => {
    if (b.textContent === str && b.classList.contains('popped')) {
      b.classList.remove('popped');
    }
  });
  
  updateSelectedStrengthsUI();
}

function proceedToConfidenceStep2() {
  // Transition to cartoon editing screen
  document.getElementById('confidence-step1').classList.remove('active');
  document.getElementById('confidence-step2').classList.add('active');
  
  // Inject Selected Strengths into Panel 3
  const strengthsDisplay = document.getElementById('cartoon-strengths-list');
  strengthsDisplay.innerHTML = gameState.selectedStrengths.map(str => `<span style="display:inline-block;margin:2px;background:#fef3c7;padding:2px 6px;border-radius:10px;">${str}</span>`).join(' ');
}

// ==================== CHAPTER 2: DILIGENCE IMPLEMENTATION ====================
function initDiligenceChapter() {
  gameState.diligenceMatchedPairs = 0;
  document.getElementById('btn-diligence-to-step2').setAttribute('disabled', 'true');
  
  // Reset schedule slots
  Object.keys(gameState.scheduleSlots).forEach(key => {
    gameState.scheduleSlots[key] = null;
    const dropzone = document.getElementById(`slot-${key}`);
    if (dropzone) dropzone.innerHTML = '';
  });
  
  document.getElementById('btn-diligence-complete').setAttribute('disabled', 'true');
  
  // Show Step 1
  document.getElementById('diligence-step1').classList.add('active');
  document.getElementById('diligence-step2').classList.remove('active');
  
  // Setup Matching Game
  const grid = document.getElementById('diligence-cards-grid');
  grid.innerHTML = '';
  
  // Shuffle cards
  const shuffledCards = [...DILIGENCE_CARDS].sort(() => Math.random() - 0.5);
  
  let firstFlippedCard = null;
  let secondFlippedCard = null;
  let lockBoard = false;
  
  shuffledCards.forEach(cardData => {
    const cardEl = document.createElement('div');
    cardEl.className = 'matching-card';
    cardEl.dataset.id = cardData.id;
    cardEl.dataset.pair = cardData.pair;
    cardEl.dataset.type = cardData.type;
    
    const inner = document.createElement('div');
    inner.className = 'card-inner';
    
    const front = document.createElement('div');
    front.className = 'card-front';
    front.innerHTML = `
      <div class="card-front-pattern">❓</div>
      <div class="card-front-text">성실 미션</div>
    `;
    
    const back = document.createElement('div');
    back.className = 'card-back';
    
    const label = cardData.type === 'action' ? '실천 행동' : '참 결과';
    const labelClass = cardData.type === 'action' ? 'card-type-action' : 'card-type-result';
    
    back.innerHTML = `
      <span class="card-type-indicator ${labelClass}">${label}</span>
      <div style="margin-top:15px;">${cardData.text}</div>
    `;
    
    inner.appendChild(front);
    inner.appendChild(back);
    cardEl.appendChild(inner);
    
    cardEl.addEventListener('click', () => {
      if (lockBoard) return;
      if (cardEl === firstFlippedCard) return;
      if (cardEl.classList.contains('matched') || cardEl.classList.contains('flipped')) return;
      
      sfx.playFlip();
      cardEl.classList.add('flipped');
      
      if (!firstFlippedCard) {
        firstFlippedCard = cardEl;
        return;
      }
      
      secondFlippedCard = cardEl;
      lockBoard = true;
      
      // Match check
      const isMatch = firstFlippedCard.dataset.pair === secondFlippedCard.dataset.pair && 
                      firstFlippedCard.dataset.type !== secondFlippedCard.dataset.type;
                      
      if (isMatch) {
        // Correct match
        setTimeout(() => {
          firstFlippedCard.classList.add('matched');
          secondFlippedCard.classList.add('matched');
          
          gameState.diligenceMatchedPairs++;
          sfx.playSuccess();
          
          firstFlippedCard = null;
          secondFlippedCard = null;
          lockBoard = false;
          
          // Check if game cleared (3 pairs matched)
          if (gameState.diligenceMatchedPairs === 3) {
            document.getElementById('btn-diligence-to-step2').removeAttribute('disabled');
          }
        }, 600);
      } else {
        // Wrong match
        sfx.playError();
        setTimeout(() => {
          firstFlippedCard.classList.remove('flipped');
          secondFlippedCard.classList.remove('flipped');
          
          firstFlippedCard = null;
          secondFlippedCard = null;
          lockBoard = false;
        }, 1200);
      }
    });
    
    grid.appendChild(cardEl);
  });
}

function proceedToDiligenceStep2() {
  document.getElementById('diligence-step1').classList.remove('active');
  document.getElementById('diligence-step2').classList.add('active');
  
  // Setup Drag-and-Drop Scheduler
  const pool = document.getElementById('tasks-pool');
  pool.innerHTML = '';
  
  // Shuffle tasks
  const shuffledTasks = [...SCHEDULE_TASKS].sort(() => Math.random() - 0.5);
  
  shuffledTasks.forEach(task => {
    const el = document.createElement('div');
    el.className = 'task-item';
    el.draggable = true;
    el.dataset.id = task.id;
    el.dataset.correct = task.correctSlot;
    el.textContent = task.text;
    
    // Drag Start/End events
    el.addEventListener('dragstart', (e) => {
      el.classList.add('dragging');
      e.dataTransfer.setData('text/plain', task.id);
    });
    
    el.addEventListener('dragend', () => {
      el.classList.remove('dragging');
    });
    
    // Click events as Touch-friendly alternative
    el.addEventListener('click', () => handleTaskClick(el));
    
    pool.appendChild(el);
  });
  
  setupDropZones();
}

let activeSelectedTask = null; // Click-to-assign active task pointer

function handleTaskClick(taskEl) {
  // Toggle selection
  if (activeSelectedTask === taskEl) {
    taskEl.style.outline = 'none';
    activeSelectedTask = null;
    return;
  }
  
  if (activeSelectedTask) {
    activeSelectedTask.style.outline = 'none';
  }
  
  activeSelectedTask = taskEl;
  taskEl.style.outline = '3px solid var(--primary-color)';
}

function setupDropZones() {
  document.querySelectorAll('.slot-dropzone').forEach(zone => {
    const slotKey = zone.id.replace('slot-', '');
    
    // Drag/Over events
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.parentElement.classList.add('dragover');
    });
    
    zone.addEventListener('dragleave', () => {
      zone.parentElement.classList.remove('dragover');
    });
    
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.parentElement.classList.remove('dragover');
      const taskId = e.dataTransfer.getData('text/plain');
      const taskEl = document.querySelector(`.task-item[data-id="${taskId}"]`);
      if (taskEl) {
        assignTaskToSlot(taskEl, zone, slotKey);
      }
    });
    
    // Click target support (fallback)
    zone.addEventListener('click', () => {
      if (activeSelectedTask) {
        assignTaskToSlot(activeSelectedTask, zone, slotKey);
        activeSelectedTask.style.outline = 'none';
        activeSelectedTask = null;
      } else {
        // If slot is occupied, clicking returns it to pool
        const child = zone.querySelector('.task-item');
        if (child) {
          returnTaskToPool(child, zone, slotKey);
        }
      }
    });
  });
}

function assignTaskToSlot(taskEl, zone, slotKey) {
  const correctSlot = taskEl.dataset.correct;
  
  // Validation Check: Must place in correct chronological slot to build a balanced day!
  if (correctSlot === slotKey) {
    // Correct Slot
    sfx.playSuccess();
    zone.innerHTML = ''; // Clear slot
    zone.appendChild(taskEl);
    taskEl.draggable = false;
    gameState.scheduleSlots[slotKey] = taskEl.dataset.id;
    
    checkScheduleCompletion();
  } else {
    // Incorrect Slot
    sfx.playError();
    taskEl.style.animation = 'float-bubble 0.4s ease-out'; // visual shake
    setTimeout(() => {
      taskEl.style.animation = '';
    }, 400);
  }
}

function returnTaskToPool(taskEl, zone, slotKey) {
  sfx.playFlip();
  const pool = document.getElementById('tasks-pool');
  pool.appendChild(taskEl);
  taskEl.draggable = true;
  gameState.scheduleSlots[slotKey] = null;
  checkScheduleCompletion();
}

function checkScheduleCompletion() {
  const allFilled = Object.values(gameState.scheduleSlots).every(val => val !== null);
  const completeBtn = document.getElementById('btn-diligence-complete');
  
  if (allFilled) {
    completeBtn.removeAttribute('disabled');
  } else {
    completeBtn.setAttribute('disabled', 'true');
  }
}

// ==================== CHAPTER 3: HAPPINESS IMPLEMENTATION ====================
function initHappinessChapter() {
  gameState.happinessFruitsOnTree = 0;
  gameState.selectedHappinessFruits.clear();
  
  document.getElementById('tree-fruits-count').textContent = '0';
  document.getElementById('btn-happiness-complete').setAttribute('disabled', 'true');
  
  // Reset Tree SVG Active layer
  document.getElementById('tree-active-elements').innerHTML = '';
  
  // Reset Fruit Palette buttons
  document.querySelectorAll('.fruit-item-btn').forEach(btn => {
    btn.className = 'fruit-item-btn';
    btn.removeAttribute('disabled');
  });
  
  // Letter resets
  document.getElementById('letter-content').value = '';
  document.getElementById('btn-happiness-to-step2').setAttribute('disabled', 'true');
  
  // Show Step 1
  document.getElementById('screen-happiness-step1').classList.add('active');
  document.getElementById('screen-happiness-step2').classList.remove('active');
  
  setupLetterEventListeners();
}

function setupLetterEventListeners() {
  const recipientSelect = document.getElementById('letter-recipient');
  const recipientCustom = document.getElementById('letter-recipient-custom');
  const contentArea = document.getElementById('letter-content');
  const previewTo = document.getElementById('preview-to');
  const nextBtn = document.getElementById('btn-happiness-to-step2');
  
  // Handle Recipient Changes
  recipientSelect.addEventListener('change', () => {
    if (recipientSelect.value === '기타') {
      recipientCustom.classList.remove('hidden');
      previewTo.textContent = '...께,';
    } else {
      recipientCustom.classList.add('hidden');
      previewTo.textContent = recipientSelect.value + ',';
    }
    validateLetter();
  });
  
  recipientCustom.addEventListener('input', () => {
    previewTo.textContent = recipientCustom.value + ',';
    validateLetter();
  });
  
  // Handle presets insertion
  const phraseContainer = document.querySelector('.preset-phrases');
  // Avoid duplicating listeners
  phraseContainer.onclick = (e) => {
    if (e.target.classList.contains('phrase-btn')) {
      sfx.playFlip();
      const textToAppend = e.target.textContent;
      if (contentArea.value.length > 0) {
        contentArea.value += '\n' + textToAppend;
      } else {
        contentArea.value = textToAppend;
      }
      validateLetter();
    }
  };
  
  // Text area inputs
  contentArea.addEventListener('input', validateLetter);
  
  // Themes
  document.querySelectorAll('.theme-select-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.playFlip();
      document.querySelectorAll('.theme-select-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const theme = btn.dataset.theme;
      const sheet = document.getElementById('letter-sheet');
      sheet.className = `letter-sheet ${theme}`;
      gameState.happinessLetter.theme = theme;
    };
  });
  
  // Stamps
  document.querySelectorAll('.stamp-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.playPop();
      document.querySelectorAll('.stamp-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const stamp = btn.dataset.stamp;
      document.getElementById('preview-stamp').textContent = stamp;
      gameState.happinessLetter.stamp = stamp;
    };
  });
  
  function validateLetter() {
    let toName = recipientSelect.value;
    if (toName === '기타') {
      toName = recipientCustom.value.trim();
    }
    
    const content = contentArea.value.trim();
    
    if (toName.length > 0 && content.length > 5) {
      nextBtn.removeAttribute('disabled');
    } else {
      nextBtn.setAttribute('disabled', 'true');
    }
  }
}

function proceedToHappinessStep2() {
  document.getElementById('screen-happiness-step1').classList.remove('active');
  document.getElementById('screen-happiness-step2').classList.add('active');
  
  // Setup Fruit Palette clicks
  const fruitsPalette = document.getElementById('fruits-palette');
  
  fruitsPalette.onclick = (e) => {
    const btn = e.target.closest('.fruit-item-btn');
    if (!btn || btn.classList.contains('added')) return;
    
    const fruitValue = btn.dataset.fruit;
    
    // Add Fruit on Tree
    if (gameState.happinessFruitsOnTree < 4) {
      sfx.playPop();
      btn.classList.add('added');
      btn.setAttribute('disabled', 'true');
      
      gameState.selectedHappinessFruits.add(fruitValue);
      gameState.happinessFruitsOnTree++;
      
      document.getElementById('tree-fruits-count').textContent = gameState.happinessFruitsOnTree;
      
      // Draw SVG Fruit/Leaf on Tree
      growFruitOnTree(fruitValue, gameState.happinessFruitsOnTree);
      
      if (gameState.happinessFruitsOnTree === 4) {
        document.getElementById('btn-happiness-complete').removeAttribute('disabled');
      }
    }
  };
}

// Tree Coordinates mapping for gorgeous blossoms
const TREE_BRANCHES = [
  { cx: 160, cy: 150, leafColor: '#4ade80', fruitColor: '#f43f5e' }, // Top-Left
  { cx: 330, cy: 170, leafColor: '#22c55e', fruitColor: '#fb923c' }, // Top-Right
  { cx: 210, cy: 110, leafColor: '#4ade80', fruitColor: '#eab308' }, // Peak Left
  { cx: 270, cy: 100, leafColor: '#86efac', fruitColor: '#ec4899' }, // Peak Right
  { cx: 120, cy: 200, leafColor: '#16a34a', fruitColor: '#a855f7' }, // Outer Left
  { cx: 370, cy: 210, leafColor: '#4ade80', fruitColor: '#f43f5e' }  // Outer Right
];

function growFruitOnTree(fruitName, fruitNum) {
  const activeLayer = document.getElementById('tree-active-elements');
  if (!activeLayer) return;
  
  // Grab coordinates
  const coord = TREE_BRANCHES[fruitNum - 1];
  if (!coord) return;
  
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('class', 'tree-fruit-group');
  group.style.transformOrigin = `${coord.cx}px ${coord.cy}px`;
  group.style.animation = 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
  
  // 1. Draw Green Leaves
  const leaf1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  leaf1.setAttribute('d', `M ${coord.cx} ${coord.cy} Q ${coord.cx - 24} ${coord.cy - 12} ${coord.cx - 30} ${coord.cy} Q ${coord.cx - 15} ${coord.cy + 15} ${coord.cx} ${coord.cy}`);
  leaf1.setAttribute('fill', coord.leafColor);
  
  const leaf2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  leaf2.setAttribute('d', `M ${coord.cx} ${coord.cy} Q ${coord.cx + 24} ${coord.cy - 12} ${coord.cx + 30} ${coord.cy} Q ${coord.cx + 15} ${coord.cy + 15} ${coord.cx} ${coord.cy}`);
  leaf2.setAttribute('fill', coord.leafColor);
  
  // 2. Draw Shiny Fruit Circle
  const fruit = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  fruit.setAttribute('cx', coord.cx);
  fruit.setAttribute('cy', coord.cy + 10);
  fruit.setAttribute('r', '14');
  fruit.setAttribute('fill', coord.fruitColor);
  
  // Highlight gloss on fruit
  const gloss = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  gloss.setAttribute('cx', coord.cx - 4);
  gloss.setAttribute('cy', coord.cy + 6);
  gloss.setAttribute('r', '3');
  gloss.setAttribute('fill', 'white');
  gloss.setAttribute('opacity', '0.7');
  
  // 3. Floating label tag
  const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  label.setAttribute('x', coord.cx);
  label.setAttribute('y', coord.cy + 36);
  label.setAttribute('fill', '#1e293b');
  label.setAttribute('font-size', '10px');
  label.setAttribute('font-weight', 'bold');
  label.setAttribute('text-anchor', 'middle');
  
  // Cut emoji prefix for textual simplicity on branches
  const textLabel = fruitName.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '').trim();
  label.textContent = textLabel;
  
  group.appendChild(leaf1);
  group.appendChild(leaf2);
  group.appendChild(fruit);
  group.appendChild(gloss);
  group.appendChild(label);
  
  activeLayer.appendChild(group);
}

// ==================== CHAPTER 4: WISDOM IMPLEMENTATION ====================
function initWisdomChapter() {
  gameState.wisdomSortIndex = 0;
  gameState.wisdomQuizIndex = 0;
  gameState.wisdomSortedCount = 0;
  
  document.getElementById('btn-wisdom-to-step2').setAttribute('disabled', 'true');
  document.getElementById('btn-wisdom-complete').setAttribute('disabled', 'true');
  
  // Clear lists
  document.getElementById('bucket-ai').querySelector('.bucket-list').innerHTML = '';
  document.getElementById('bucket-human').querySelector('.bucket-list').innerHTML = '';
  document.getElementById('bucket-both').querySelector('.bucket-list').innerHTML = '';
  
  // Show Step 1
  document.getElementById('screen-wisdom-step1').classList.add('active');
  document.getElementById('screen-wisdom-step2').classList.remove('active');
  
  loadNextWisdomSortingCard();
  setupWisdomDragAndDrop();
}

function loadNextWisdomSortingCard() {
  const container = document.getElementById('wisdom-card-container');
  container.innerHTML = '';
  
  if (gameState.wisdomSortIndex >= WISDOM_TRAITS.length) {
    container.innerHTML = '<div style="color:var(--success-color);font-weight:700;">✅ 분류 활동을 완료했습니다! 다음 단계로 넘어가세요.</div>';
    document.getElementById('btn-wisdom-to-step2').removeAttribute('disabled');
    return;
  }
  
  const trait = WISDOM_TRAITS[gameState.wisdomSortIndex];
  
  const card = document.createElement('div');
  card.className = 'sortable-card';
  card.draggable = true;
  card.textContent = trait.text;
  card.dataset.type = trait.type;
  
  // Drag start
  card.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', trait.type);
    card.classList.add('dragging');
  });
  
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
  });
  
  // Fallback buttons for non-drag layouts (click target to sort)
  // Let's create helper buttons underneath if on small screens or simple inputs
  const controlsDiv = document.createElement('div');
  controlsDiv.style.display = 'flex';
  controlsDiv.style.gap = '8px';
  controlsDiv.style.marginTop = '12px';
  controlsDiv.style.width = '100%';
  controlsDiv.style.justifyContent = 'center';
  
  const bAi = document.createElement('button');
  bAi.className = 'btn btn-outline btn-icon';
  bAi.textContent = '🤖 AI';
  bAi.onclick = () => submitSortSelection('ai', trait.type);
  
  const bBoth = document.createElement('button');
  bBoth.className = 'btn btn-outline btn-icon';
  bBoth.textContent = '🔄 둘 다';
  bBoth.onclick = () => submitSortSelection('both', trait.type);
  
  const bHuman = document.createElement('button');
  bHuman.className = 'btn btn-outline btn-icon';
  bHuman.textContent = '👩 사람';
  bHuman.onclick = () => submitSortSelection('human', trait.type);
  
  controlsDiv.appendChild(bAi);
  controlsDiv.appendChild(bBoth);
  controlsDiv.appendChild(bHuman);
  
  const cardWrapper = document.createElement('div');
  cardWrapper.style.width = '100%';
  cardWrapper.style.display = 'flex';
  cardWrapper.style.flexDirection = 'column';
  cardWrapper.style.alignItems = 'center';
  
  cardWrapper.appendChild(card);
  cardWrapper.appendChild(controlsDiv);
  
  container.appendChild(cardWrapper);
}

function setupWisdomDragAndDrop() {
  document.querySelectorAll('.drop-bucket').forEach(bucket => {
    bucket.addEventListener('dragover', (e) => {
      e.preventDefault();
      bucket.classList.add('dragover');
    });
    
    bucket.addEventListener('dragleave', () => {
      bucket.classList.remove('dragover');
    });
    
    bucket.addEventListener('drop', (e) => {
      e.preventDefault();
      bucket.classList.remove('dragover');
      
      const draggedType = e.dataTransfer.getData('text/plain');
      const targetBucketType = bucket.dataset.target;
      
      submitSortSelection(targetBucketType, draggedType);
    });
  });
}

function submitSortSelection(chosenBucket, correctAnswer) {
  if (chosenBucket === correctAnswer) {
    // Correct
    sfx.playSuccess();
    
    // Add item to bucket UI list
    const bucketEl = document.getElementById(`bucket-${chosenBucket}`).querySelector('.bucket-list');
    const traitText = WISDOM_TRAITS[gameState.wisdomSortIndex].text;
    
    const item = document.createElement('div');
    item.className = 'bucket-card-item';
    item.textContent = traitText;
    bucketEl.appendChild(item);
    
    gameState.wisdomSortIndex++;
    loadNextWisdomSortingCard();
  } else {
    // Incorrect
    sfx.playError();
    
    // Shake card effect
    const card = document.querySelector('.sortable-card');
    if (card) {
      card.style.animation = 'float-bubble 0.2s ease-in-out infinite';
      card.style.background = 'linear-gradient(135deg, #fecaca 0%, #ef4444 100%)';
      setTimeout(() => {
        card.style.animation = '';
        card.style.background = '';
      }, 400);
    }
  }
}

function proceedToWisdomStep2() {
  document.getElementById('screen-wisdom-step1').classList.remove('active');
  document.getElementById('screen-wisdom-step2').classList.add('active');
  
  gameState.wisdomQuizIndex = 0;
  loadQuizQuestion();
}

function loadQuizQuestion() {
  // Hide feedback overlay
  document.getElementById('quiz-feedback').classList.add('hidden');
  
  const currentNumSpan = document.getElementById('quiz-current-num');
  const progressFill = document.getElementById('quiz-progress-fill');
  const questionText = document.getElementById('quiz-question-text');
  const optionsDiv = document.getElementById('quiz-options');
  
  const quizLength = WISDOM_QUIZ.length;
  currentNumSpan.textContent = gameState.wisdomQuizIndex + 1;
  progressFill.style.width = `${((gameState.wisdomQuizIndex + 1) / quizLength) * 100}%`;
  
  const qData = WISDOM_QUIZ[gameState.wisdomQuizIndex];
  questionText.textContent = qData.question;
  
  optionsDiv.innerHTML = '';
  qData.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    btn.textContent = opt.text;
    btn.onclick = () => submitQuizAnswer(opt.correct, qData.explanation);
    optionsDiv.appendChild(btn);
  });
}

function submitQuizAnswer(isCorrect, explanationText) {
  const feedback = document.getElementById('quiz-feedback');
  const icon = document.getElementById('quiz-feedback-icon');
  const title = document.getElementById('quiz-feedback-title');
  const desc = document.getElementById('quiz-feedback-explanation');
  const nextBtn = document.getElementById('btn-quiz-next');
  
  feedback.classList.remove('hidden');
  desc.textContent = explanationText;
  
  if (isCorrect) {
    sfx.playSuccess();
    feedback.className = 'quiz-feedback correct';
    icon.textContent = '⭕';
    title.textContent = '참으로 현명한 선택입니다!';
  } else {
    sfx.playError();
    feedback.className = 'quiz-feedback incorrect';
    icon.textContent = '❌';
    title.textContent = '다시 한 번 고민해 보아요!';
  }
  
  // Decide next step button text
  if (gameState.wisdomQuizIndex < WISDOM_QUIZ.length - 1) {
    nextBtn.textContent = '다음 문제 풀기 ➡️';
    nextBtn.onclick = () => {
      if (isCorrect) {
        gameState.wisdomQuizIndex++;
        loadQuizQuestion();
      } else {
        feedback.classList.add('hidden'); // Retry same question
      }
    };
  } else {
    nextBtn.textContent = '지혜 장벽 해결 완료!';
    nextBtn.onclick = () => {
      if (isCorrect) {
        feedback.classList.add('hidden');
        document.getElementById('btn-wisdom-complete').removeAttribute('disabled');
      } else {
        feedback.classList.add('hidden'); // Retry same question
      }
    };
  }
}

// ==================== CERTIFICATE RENDER ====================
function triggerCertificateModal() {
  // If player name already filled, skip name input screen
  if (gameState.explorerName.trim().length > 0) {
    document.getElementById('input-explorer-name').value = gameState.explorerName;
  }
  
  const modal = document.getElementById('name-modal');
  modal.classList.add('active');
}

function issueCertificate() {
  const nameInput = document.getElementById('input-explorer-name').value.trim();
  
  if (nameInput.length === 0) {
    sfx.playError();
    alert('도덕 탐험대장님의 멋진 성함을 입력해 주세요!');
    return;
  }
  
  gameState.explorerName = nameInput;
  document.getElementById('name-modal').classList.remove('active');
  
  // Render details inside printable certificate
  document.getElementById('cert-name-display').textContent = gameState.explorerName;
  
  // Dynamic Date string formatting
  const today = new Date();
  const dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  document.getElementById('cert-date-display').textContent = dateStr;
  
  // Show fullscreen certificate
  document.getElementById('screen-certificate').classList.add('active');
  
  sfx.playGemCollected();
  confettiSystem.spawn(150);
}

// Draw Certificate to Canvas for Image Downloader (Premium Feature!)
function downloadCertificateAsImage() {
  const target = document.getElementById('printable-certificate');
  if (!target) return;
  
  // Quick dynamic canvas rendering
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Higher resolution for print-friendly clean text
  canvas.width = 800;
  canvas.height = 1100;
  
  // Draw Background
  const gradient = ctx.createRadialGradient(400, 550, 200, 400, 550, 700);
  gradient.addColorStop(0, '#fdfcf7');
  gradient.addColorStop(1, '#fef3c7');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 800, 1100);
  
  // Double borders
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 14;
  ctx.strokeRect(30, 30, 740, 1040);
  
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, 704, 1004);
  
  // Content Texts
  ctx.fillStyle = '#78350f';
  ctx.textAlign = 'center';
  
  // Crown
  ctx.font = '50px sans-serif';
  ctx.fillText('👑', 400, 140);
  
  // Title
  ctx.font = 'bold 52px "Noto Sans KR"';
  ctx.fillText('도덕 탐험왕 인증서', 400, 230);
  
  // Recipient Name
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 30px "Noto Sans KR"';
  ctx.fillText(`성명: ${gameState.explorerName}`, 400, 340);
  
  // Line separator
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(280, 360);
  ctx.lineTo(520, 360);
  ctx.stroke();
  
  // Body Content
  ctx.fillStyle = '#451a03';
  ctx.font = '22px "Noto Sans KR"';
  const lines = [
    '위 사람은 「도덕 탐험대! 4개의 마음 보석을 찾아라」의',
    '모든 험난한 미션을 훌륭하게 완수하여, 마음속에 고귀한',
    '4가지 가치인 자신감(🌟), 성실(💎), 행복(❤️), 지혜(🤖) 보석을',
    '가득 채웠습니다.',
    '',
    '이에 일상생활 속에서도 늘 올바른 도덕심을 실천하는',
    '자랑스러운 도덕 탐험왕으로 임명하며 본 인증서를 수여합니다.'
  ];
  
  let startY = 440;
  lines.forEach(line => {
    ctx.fillText(line, 400, startY);
    startY += 38;
  });
  
  // Draw Gem Icons Row representation
  ctx.font = '32px sans-serif';
  ctx.fillText('🌟       💎       ❤️       🤖', 400, 770);
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 16px "Noto Sans KR"';
  ctx.fillText('자신감       성실함       행복함       지혜로움', 400, 810);
  
  // Date
  ctx.fillStyle = '#64748b';
  const today = new Date();
  const dateText = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  ctx.font = '20px "Noto Sans KR"';
  ctx.fillText(dateText, 400, 890);
  
  // Signature Team
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 24px "Noto Sans KR"';
  ctx.fillText('도덕 탐험 교육 본부', 400, 960);
  
  // Seal Stamp
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(580, 955, 30, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('도덕', 580, 950);
  ctx.fillText('인증', 580, 965);
  
  // Download link trigger
  const link = document.createElement('a');
  link.download = `도덕탐험왕_인증서_${gameState.explorerName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ==================== INIT GAME HANDLERS ====================
function initEventBindings() {
  
  // Header Reset
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('모든 보석 기록을 지우고 처음부터 다시 탐험을 시작할까요?')) {
      resetGameData();
    }
  });
  
  // Map Stop node click listeners
  document.querySelectorAll('.map-node').forEach(node => {
    node.addEventListener('click', () => {
      const chId = parseInt(node.dataset.chapter);
      if (gameState.unlockedChapters[chId]) {
        sfx.playFlip();
        
        // Relocate avatar on map node first
        const coords = MAP_COORDINATES[chId];
        const avatar = document.getElementById('explorer-avatar');
        avatar.style.left = `${coords.x}px`;
        avatar.style.top = `${coords.y}px`;
        
        // Delayed transition to show explorer "walking" to node!
        setTimeout(() => {
          if (chId === 1) {
            initConfidenceChapter();
            showScreen('screen-confidence');
          } else if (chId === 2) {
            initDiligenceChapter();
            showScreen('screen-diligence');
          } else if (chId === 3) {
            initHappinessChapter();
            showScreen('screen-happiness');
          } else if (chId === 4) {
            initWisdomChapter();
            showScreen('screen-wisdom');
          }
        }, 600);
      } else {
        sfx.playError();
      }
    });
  });
  
  // Home buttons (Return to map)
  document.querySelectorAll('.btn-home').forEach(btn => {
    btn.onclick = () => {
      sfx.playFlip();
      showScreen('screen-map');
    };
  });
  
  // Chapter 1: Confidence
  document.getElementById('btn-confidence-to-step2').onclick = proceedToConfidenceStep2;
  
  document.getElementById('cartoon-input-name').addEventListener('input', (e) => {
    gameState.explorerName = e.target.value;
  });
  
  // Character expression options mapping
  document.querySelectorAll('.expression-btn').forEach(btn => {
    btn.onclick = () => {
      sfx.playFlip();
      document.querySelectorAll('.expression-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const exp = btn.dataset.exp;
      const characterFace = document.querySelector('.character-happy .face-expression');
      if (characterFace) {
        characterFace.className = `face-expression ${exp}`;
      }
    };
  });
  
  document.getElementById('btn-confidence-complete').onclick = () => {
    collectGem('confidence');
    gameState.unlockedChapters[2] = true; // Unlock Chapter 2
    showScreen('screen-map');
  };
  
  // Chapter 2: Diligence
  document.getElementById('btn-diligence-to-step2').onclick = proceedToDiligenceStep2;
  document.getElementById('btn-diligence-complete').onclick = () => {
    collectGem('diligence');
    gameState.unlockedChapters[3] = true; // Unlock Chapter 3
    showScreen('screen-map');
  };
  
  // Chapter 3: Happiness
  document.getElementById('btn-happiness-to-step2').onclick = proceedToHappinessStep2;
  document.getElementById('btn-happiness-complete').onclick = () => {
    collectGem('happiness');
    gameState.unlockedChapters[4] = true; // Unlock Chapter 4
    showScreen('screen-map');
  };
  
  // Chapter 4: Wisdom
  document.getElementById('btn-wisdom-to-step2').onclick = proceedToWisdomStep2;
  document.getElementById('btn-wisdom-complete').onclick = () => {
    collectGem('wisdom');
    showScreen('screen-map');
  };
  
  // Certificate trigger and modal closures
  document.getElementById('btn-goto-certificate').onclick = triggerCertificateModal;
  document.getElementById('btn-submit-name').onclick = issueCertificate;
  document.getElementById('btn-cert-print').onclick = () => window.print();
  document.getElementById('btn-cert-download').onclick = downloadCertificateAsImage;
  document.getElementById('btn-cert-close').onclick = () => {
    document.getElementById('screen-certificate').classList.remove('active');
  };
  
  // Modal overlay click closure
  document.getElementById('name-modal').onclick = (e) => {
    if (e.target === document.getElementById('name-modal')) {
      document.getElementById('name-modal').classList.remove('active');
    }
  };
}

function resetGameData() {
  gameState.explorerName = '';
  gameState.unlockedChapters = { 1: true, 2: false, 3: false, 4: false };
  gameState.gemsCollected = { confidence: false, diligence: false, happiness: false, wisdom: false };
  
  // Reset UI slots
  document.querySelectorAll('.gem-slot').forEach(slot => {
    slot.className = `gem-slot`;
    slot.querySelector('.gem-symbol').className = 'gem-symbol grayscale';
  });
  
  // Close cert overlays
  document.getElementById('screen-certificate').classList.remove('active');
  document.getElementById('name-modal').classList.remove('active');
  
  sfx.playFlip();
  showScreen('screen-map');
}

// Entry Point
window.addEventListener('DOMContentLoaded', () => {
  confettiSystem.init();
  initEventBindings();
  updateMapState();
});
