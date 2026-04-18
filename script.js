// Pomodoro Timer Configuration
const CONFIG = {
    FOCUS_TIME: 25 * 60,      // 25 minutes in seconds
    SHORT_BREAK: 5 * 60,      // 5 minutes in seconds
    LONG_BREAK: 15 * 60,      // 15 minutes in seconds
    SESSIONS_UNTIL_LONG: 4
};

// State
let state = {
    timeLeft: CONFIG.FOCUS_TIME,
    totalTime: CONFIG.FOCUS_TIME,
    isRunning: false,
    mode: 'focus', // 'focus', 'short-break', 'long-break'
    sessionsCompleted: 0,
    intervalId: null
};

// DOM Elements
const timerDisplay = document.querySelector('.timer-text');
const modeIndicator = document.querySelector('.mode-text');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const progressCircle = document.querySelector('.progress-ring-circle');
const sessionDots = document.querySelectorAll('.dot');
const taskInput = document.querySelector('.task-input');

// Progress Ring Setup
const radius = progressCircle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = circumference;

// Initialize
function init() {
    updateDisplay();
    updateProgress();
    updateSessionDots();
    initParticles();
    animateParticles();
}

// Format time as MM:SS
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Update timer display
function updateDisplay() {
    timerDisplay.textContent = formatTime(state.timeLeft);
}

// Update progress ring
function updateProgress() {
    const progress = state.timeLeft / state.totalTime;
    const offset = circumference - (progress * circumference);
    progressCircle.style.strokeDashoffset = offset;
}

// Update session counter dots
function updateSessionDots() {
    sessionDots.forEach((dot, index) => {
        if (index < state.sessionsCompleted) {
            dot.classList.add('completed');
        } else {
            dot.classList.remove('completed');
        }
    });
}

// Switch mode (focus/break)
function switchMode(newMode) {
    state.mode = newMode;
    
    // Update time based on mode
    switch(newMode) {
        case 'focus':
            state.totalTime = CONFIG.FOCUS_TIME;
            state.timeLeft = CONFIG.FOCUS_TIME;
            modeIndicator.textContent = 'FOCUS SESSION';
            document.body.classList.remove('break-mode');
            break;
        case 'short-break':
            state.totalTime = CONFIG.SHORT_BREAK;
            state.timeLeft = CONFIG.SHORT_BREAK;
            modeIndicator.textContent = 'SHORT BREAK';
            document.body.classList.add('break-mode');
            break;
        case 'long-break':
            state.totalTime = CONFIG.LONG_BREAK;
            state.timeLeft = CONFIG.LONG_BREAK;
            modeIndicator.textContent = 'LONG BREAK';
            document.body.classList.add('break-mode');
            break;
    }
    
    updateDisplay();
    updateProgress();
}

// Play notification sound
function playNotificationSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Timer tick function
function tick() {
    if (state.timeLeft > 0) {
        state.timeLeft--;
        updateDisplay();
        updateProgress();
    } else {
        // Timer completed
        handleTimerComplete();
    }
}

// Handle timer completion
function handleTimerComplete() {
    playNotificationSound();
    
    if (state.mode === 'focus') {
        state.sessionsCompleted++;
        updateSessionDots();
        
        // Check if it's time for long break
        if (state.sessionsCompleted % CONFIG.SESSIONS_UNTIL_LONG === 0) {
            switchMode('long-break');
        } else {
            switchMode('short-break');
        }
        
        // Auto-start break (optional - remove if you want manual start)
        setTimeout(() => {
            start();
        }, 1000);
    } else {
        // Break completed, switch to focus
        switchMode('focus');
        stop();
    }
}

// Start timer
function start() {
    if (!state.isRunning) {
        state.isRunning = true;
        state.intervalId = setInterval(tick, 1000);
        startBtn.disabled = true;
        pauseBtn.disabled = false;
    }
}

// Pause timer
function pause() {
    if (state.isRunning) {
        state.isRunning = false;
        clearInterval(state.intervalId);
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }
}

// Stop timer (used internally)
function stop() {
    state.isRunning = false;
    clearInterval(state.intervalId);
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

// Reset timer
function reset() {
    stop();
    state.sessionsCompleted = 0;
    switchMode('focus');
    updateSessionDots();
    taskInput.value = '';
}

// Event listeners
startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', pause);
resetBtn.addEventListener('click', reset);

// Particle System
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function initParticles() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particleCount = 100;
    particles = [];
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2 + 0.5,
            speedY: -Math.random() * 0.5 - 0.2,
            speedX: (Math.random() - 0.5) * 0.3,
            opacity: Math.random() * 0.5 + 0.2
        });
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(particle => {
        // Update position
        particle.y += particle.speedY;
        particle.x += particle.speedX;
        
        // Reset particle if it goes off screen
        if (particle.y < -10) {
            particle.y = canvas.height + 10;
            particle.x = Math.random() * canvas.width;
        }
        if (particle.x < -10 || particle.x > canvas.width + 10) {
            particle.x = Math.random() * canvas.width;
        }
        
        // Draw particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
        ctx.fill();
    });
    
    requestAnimationFrame(animateParticles);
}

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Initialize app
init();