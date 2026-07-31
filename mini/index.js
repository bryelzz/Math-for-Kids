let currentAnswer = 0;
let score = 0;
let hearts = 3;
let winStreak = 0;
let currentQuestionValue = 1; 

let currentPlayerName = "Kid";
let selectedAvatar = "🚀";
let isQuestionActive = false; 

let timerInterval = null;
let timeLeft = 30;

// ==========================================
// AUDIO & MUSIC SYSTEM SETUP
// ==========================================
const bgMusic = new Audio('bg.m4a');
bgMusic.loop = true; // Built-in audio looping
bgMusic.volume = 0.3; // Default 30% volume

// Guaranteed fallback loop (fixes Safari/iOS looping issues)
bgMusic.addEventListener('ended', function() {
    this.currentTime = 0;
    this.play();
}, false);

let isMuted = false;
let previousVolume = 0.3;

// Starts background music immediately when page opens
function startBackgroundMusic() {
    bgMusic.play().catch(() => {
        console.log("Autoplay restricted. Music will start on the first user interaction.");
        
        const handleFirstInteraction = () => {
            if (!isMuted && bgMusic.paused) {
                bgMusic.play();
            }
            document.removeEventListener('click', handleFirstInteraction);
            document.removeEventListener('touchstart', handleFirstInteraction);
        };

        document.addEventListener('click', handleFirstInteraction);
        document.addEventListener('touchstart', handleFirstInteraction);
    });
}

// Toggles the volume slider popout open/closed
function toggleVolumeSlider() {
    const popout = document.getElementById("volume-popout");
    if (popout) {
        popout.classList.toggle("hidden");
    }
}

// Controls volume from slider
function changeVolume(value) {
    const newVolume = parseFloat(value);
    bgMusic.volume = newVolume;

    const soundBtn = document.getElementById("sound-toggle-btn");
    const muteBtn = document.getElementById("mute-btn");

    if (newVolume === 0) {
        isMuted = true;
        bgMusic.muted = true;
        if (soundBtn) soundBtn.innerText = "🔇";
        if (muteBtn) muteBtn.innerText = "Unmute";
    } else {
        isMuted = false;
        bgMusic.muted = false;
        previousVolume = newVolume;
        if (soundBtn) soundBtn.innerText = newVolume > 0.5 ? "🔊" : "🔉";
        if (muteBtn) muteBtn.innerText = "Mute";
    }
}

// Toggle Mute On / Off
function toggleMute() {
    isMuted = !isMuted;
    bgMusic.muted = isMuted;

    const soundBtn = document.getElementById("sound-toggle-btn");
    const muteBtn = document.getElementById("mute-btn");
    const slider = document.getElementById("volume-slider");

    if (isMuted) {
        if (soundBtn) soundBtn.innerText = "🔇";
        if (muteBtn) muteBtn.innerText = "Unmute";
        if (slider) slider.value = 0;
    } else {
        if (bgMusic.volume === 0) bgMusic.volume = previousVolume || 0.3;
        if (soundBtn) soundBtn.innerText = bgMusic.volume > 0.5 ? "🔊" : "🔉";
        if (muteBtn) muteBtn.innerText = "Mute";
        if (slider) slider.value = bgMusic.volume;
    }
}

function playCustomAudio(isCorrect) {
    if (isMuted) return;

    if (isCorrect) {
        const successAudio = new Audio('videoplayback.m4a');
        successAudio.play().catch(e => console.log("Success audio track unavailable."));
    } else {
        const wrongAudio = new Audio('sike-thats-the-wrong-number-meme.mp3');
        wrongAudio.play().catch(e => console.log("Failure audio track unavailable."));
    }
}

// ==========================================
// LEADERBOARD & STATE INIT
// ==========================================
let systemLeaderboard = [];
try {
    systemLeaderboard = localStorage.getItem("mathLeaderboard") ? JSON.parse(localStorage.getItem("mathLeaderboard")) : [];
} catch(e) {
    systemLeaderboard = [];
}

function applyVisualPolish(type) {
    const activeCard = document.querySelector(".app-card:not([style*='display: none'])");
    if (!activeCard) return;

    activeCard.classList.remove("anim-shake", "anim-pop");
    void activeCard.offsetWidth; 

    if (type === "shake") activeCard.classList.add("anim-shake");
    if (type === "pop") activeCard.classList.add("anim-pop");
}

function pickAvatar(element, emojiChar) {
    document.querySelectorAll(".emoji-option").forEach(el => el.classList.remove("selected"));
    element.classList.add("selected");
    selectedAvatar = emojiChar;
}

// NAVIGATION SYSTEM
function showStartScreen() {
    updateLeaderboardSpotlight();
    document.getElementById("game-screen").style.display = "none";
    document.getElementById("leaderboard-screen").style.display = "none";
    document.getElementById("start-screen").style.display = "block";
}

function showLeaderboardScreen() {
    renderLeaderboardRows();
    document.getElementById("start-screen").style.display = "none";
    document.getElementById("game-screen").style.display = "none";
    document.getElementById("leaderboard-screen").style.display = "block";
}

function updateLeaderboardSpotlight() {
    if (systemLeaderboard.length > 0) {
        const leader = systemLeaderboard[0];
        const avatarDisplay = leader.avatar || '👤'; 
        document.getElementById("menu-leader-display").innerText = `${avatarDisplay} ${leader.name} (${leader.score} Pts)`;
    } else {
        document.getElementById("menu-leader-display").innerText = "Nobody (0 Pts)";
    }
}

function initiatePlay() {
    const rawName = document.getElementById("player-name-input").value.trim();
    currentPlayerName = rawName !== "" ? rawName : "Kid";
    
    score = 0;
    hearts = 3;
    winStreak = 0;
    isQuestionActive = false;

    document.getElementById("score").innerText = score;
    document.getElementById("streak-display").innerText = `🔥 Streak: ${winStreak}`;
    document.getElementById("num1").innerText = "?";
    document.getElementById("num2").innerText = "?";
    document.getElementById("timer-display").innerText = "⏱️ --s";
    renderHearts();

    document.getElementById("start-screen").style.display = "none";
    document.getElementById("game-screen").style.display = "block";

    const feedbackDiv = document.getElementById("feedback");
    feedbackDiv.className = "feedback";
    feedbackDiv.innerHTML = `Welcome ${selectedAvatar} <b>${currentPlayerName}</b>!<br>Hit <b style='color:#f39c12'>GENERATE</b> to receive your first math problem!`;
}

function renderHearts() {
    let heartString = "";
    for (let i = 0; i < hearts; i++) heartString += "❤️";
    document.getElementById("hearts-display").innerText = heartString || "💔";
}

function startTimer() {
    clearInterval(timerInterval); 
    timeLeft = 30;
    document.getElementById("timer-display").innerText = `⏱️ ${timeLeft}s`;

    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById("timer-display").innerText = `⏱️ ${timeLeft}s`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleFailure("TIME'S UP! 🤫", true);
        }
    }, 1000);
}

// BALANCED INTEGRATED MATH ENGINE FROM SOURCE FILE
function generateProblem() {
    document.getElementById("user-answer").value = "";
    document.getElementById("feedback").innerText = "";
    document.getElementById("user-answer").focus();

    const operators = ['+', '-', '×', '÷'];
    const randomOp = operators[Math.floor(Math.random() * operators.length)];
    let n1 = 0, n2 = 0;

    if (randomOp === '+') {
        currentQuestionValue = 1; 
        currentAnswer = Math.floor(Math.random() * 11); 
        n1 = Math.floor(Math.random() * (currentAnswer + 1)); 
        n2 = currentAnswer - n1;
    } 
    else if (randomOp === '-') {
        currentQuestionValue = 2; 
        n1 = Math.floor(Math.random() * 11); 
        n2 = Math.floor(Math.random() * (n1 + 1)); 
        currentAnswer = n1 - n2;
    } 
    else if (randomOp === '×') {
        currentQuestionValue = 4; 
        n1 = Math.floor(Math.random() * 11); 
        let maxN2 = (n1 === 0) ? 10 : Math.floor(10 / n1); 
        n2 = Math.floor(Math.random() * (maxN2 + 1));
        currentAnswer = n1 * n2;
    } 
    else if (randomOp === '÷') {
        currentQuestionValue = 4; 
        n2 = Math.floor(Math.random() * 10) + 1; 
        let maxAns = Math.floor(10 / n2);
        currentAnswer = Math.floor(Math.random() * (maxAns + 1)); 
        n1 = n2 * currentAnswer; 
    }

    document.getElementById("num1").innerText = n1;
    document.getElementById("num2").innerText = n2;
    document.getElementById("operator").innerText = randomOp;

    isQuestionActive = true; 
    startTimer();
}

function checkAnswer() {
    const feedbackDiv = document.getElementById("feedback");

    if (!isQuestionActive) {
        feedbackDiv.className = "feedback";
        feedbackDiv.innerHTML = "Click <b style='color:#f39c12'>GENERATE</b> to pull up a challenge first!";
        return;
    }

    const inputField = document.getElementById("user-answer");
    const userAnswer = parseInt(inputField.value);

    if (isNaN(userAnswer)) {
        feedbackDiv.className = "feedback incorrect";
        feedbackDiv.innerText = "Type your answer first!";
        return;
    }

    clearInterval(timerInterval); 

    if (userAnswer === currentAnswer) {
        isQuestionActive = false; 
        winStreak++;
        score += currentQuestionValue;
        
        let systemMsg = `Good Job! +${currentQuestionValue} Points 🎉`;
        
        if (winStreak === 3) {
            winStreak = 0; 
            if (hearts < 3) {
                hearts++;
                renderHearts();
                systemMsg = `⭐ 3-IN-A-ROW COMBO! +1 Heart Restored! ⭐`;
            } else {
                score += 3; 
                systemMsg = `🔥 Combo Max! +3 Bonus Points Awarded! 🔥`;
            }
        }

        document.getElementById("score").innerText = score;
        document.getElementById("streak-display").innerText = `🔥 Streak: ${winStreak}`;
        
        feedbackDiv.className = "feedback correct";
        feedbackDiv.innerHTML = `${systemMsg}<br><span style='font-size:1rem; color:#333;'>Press Generate for the next question!</span>`;
        
        applyVisualPolish("pop");
        playCustomAudio(true); 
    } else {
        handleFailure("SIKE! That's the wrong number! 🤫", false);
    }
}

function handleFailure(message, isTimeout) {
    clearInterval(timerInterval);
    winStreak = 0; 
    document.getElementById("streak-display").innerText = `🔥 Streak: ${winStreak}`;
    
    hearts--;
    renderHearts();
    applyVisualPolish("shake");
    playCustomAudio(false);

    const feedbackDiv = document.getElementById("feedback");
    feedbackDiv.className = "feedback incorrect";

    if (hearts <= 0) {
        isQuestionActive = false; 
        feedbackDiv.innerText = "GAME OVER! 💔";
        setTimeout(executeGameOver, 2000);
        return;
    }

    if (isTimeout) {
        isQuestionActive = false; 
        feedbackDiv.innerHTML = `${message}<br><span style='font-size:1rem; color:#333;'>Click Generate to load another problem!</span>`;
    } else {
        isQuestionActive = true; 
        feedbackDiv.innerHTML = `${message}<br><span style='font-size:1rem; color:#333;'>Recalculate and try again!</span>`;
        document.getElementById("user-answer").value = "";
        document.getElementById("user-answer").focus();
        startTimer();
    }
}

function executeGameOver() {
    alert(`GAME OVER! You secured ${score} points.`);
    
    systemLeaderboard.push({ name: currentPlayerName, score: score, avatar: selectedAvatar });
    systemLeaderboard.sort((a, b) => b.score - a.score);
    systemLeaderboard = systemLeaderboard.slice(0, 10);
    
    localStorage.setItem("mathLeaderboard", JSON.stringify(systemLeaderboard));
    showLeaderboardScreen();
}

function renderLeaderboardRows() {
    const container = document.getElementById("leaderboard-container");
    container.innerHTML = ""; 

    if (systemLeaderboard.length === 0) {
        container.innerHTML = "<div style='text-align:center; padding: 20px; color:#888;'>Leaderboard empty. Claim your throne! 🚀</div>";
        return;
    }

    systemLeaderboard.forEach((record, index) => {
        let rankVisual = `${index + 1}.`;
        if (index === 0) rankVisual = "🥇";
        if (index === 1) rankVisual = "🥈";
        if (index === 2) rankVisual = "🥉";

        const row = document.createElement("div");
        row.className = "leaderboard-item";
        row.innerHTML = `
            <span>
                <span class="rank-badge">${rankVisual}</span> 
                <span class="player-avatar">${record.avatar || '👤'}</span>
                <span>${record.name}</span>
            </span>
            <span class="player-score-tag">${record.score} Pts</span>
        `;
        container.appendChild(row);
    });
}

// Executed as soon as the window loads
window.onload = function() {
    updateLeaderboardSpotlight();
    startBackgroundMusic();
};