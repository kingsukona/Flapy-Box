document.addEventListener('DOMContentLoaded', () => {
    // Game Variables
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    const flapSound = document.getElementById('flapSound');
    const bgMusic = document.getElementById('bgMusic'); // 🎹 piano music

    const difficultySelection = document.getElementById('difficultySelection');
    const gameContainer = document.getElementById('gameContainer');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const scoreDisplay = document.getElementById('scoreDisplay');
    const finalScore = document.getElementById('finalScore');

    let bird = { x: 50, y: 300, width: 20, height: 20, dy: 0 };
    let pipes = [];
    let score = 0;
    let gameRunning = false;
    let gameOver = false;
    let difficulty = 'medium';
    let pipeSpeed = 3;
    let pipeGap = 150;
    let gravity = 0.5;
    let flapPower = -8;
    let skyOffset = 0;
    let groundOffset = 0;
    let musicStarted = false; // 🔥 autoplay fix

    // Difficulty Settings
    const difficulties = {
        easy: { speed: 2, gap: 200, gravity: 0.3, flapPower: -7 },
        medium: { speed: 3, gap: 150, gravity: 0.5, flapPower: -8 },
        hard: { speed: 4, gap: 100, gravity: 0.7, flapPower: -9 }
    };

    // Event Listeners
    document.getElementById('easyBtn').addEventListener('click', () => setDifficulty('easy'));
    document.getElementById('mediumBtn').addEventListener('click', () => setDifficulty('medium'));
    document.getElementById('hardBtn').addEventListener('click', () => setDifficulty('hard'));
    document.getElementById('backBtn').addEventListener('click', backToMenu);
    document.getElementById('tryAgainBtn').addEventListener('click', restartGame);

    document.addEventListener('keydown', handleKey);
    canvas.addEventListener('click', flap);

    // 🎵 Start music on first user interaction
    function startMusic() {
        if (!musicStarted) {
            bgMusic.volume = 0.45; // VIP balanced
            bgMusic.play();
            musicStarted = true;
        }
    }

    // --- All other functions below ---
    function setDifficulty(level) {
        startMusic();
        difficulty = level;
        const settings = difficulties[level];
        pipeSpeed = settings.speed;
        pipeGap = settings.gap;
        gravity = settings.gravity;
        flapPower = settings.flapPower;

        difficultySelection.style.display = 'none';
        gameContainer.style.display = 'flex';
        startGame();
    }

    function backToMenu() {
        gameRunning = false;
        gameOver = false;
        bgMusic.pause();
        bgMusic.currentTime = 0;
        musicStarted = false;

        gameContainer.style.display = 'none';
        difficultySelection.style.display = 'flex';
        gameOverScreen.style.display = 'none';
    }

    function handleKey(e) {
        if (e.code === 'Space') {
            e.preventDefault();
            startMusic();
            if (gameOver) {
                restartGame();
            } else if (gameRunning) {
                flap();
            }
        }
    }

    function flap() {
        if (gameRunning && !gameOver) {
            bird.dy = flapPower;
            flapSound.currentTime = 0;
            flapSound.play();
        }
    }

    function startGame() {
        bird.y = 300;
        bird.dy = 0;
        pipes = [];
        score = 0;
        gameRunning = true;
        gameOver = false;
        skyOffset = 0;
        groundOffset = 0;
        gameOverScreen.style.display = 'none';
        requestAnimationFrame(gameLoop);
    }

    function gameLoop() {
        if (!gameRunning) return;

        skyOffset -= 0.5;
        groundOffset -= pipeSpeed;
        if (skyOffset <= -400) skyOffset = 0;
        if (groundOffset <= -400) groundOffset = 0;

        bird.y += bird.dy;
        bird.dy += gravity;

        pipes.forEach(pipe => pipe.x -= pipeSpeed);
        pipes = pipes.filter(pipe => pipe.x > -50);

        if (pipes.length === 0 || pipes[pipes.length - 1].x < 250) {
            let topHeight = Math.random() * 200 + 50;
            pipes.push({ x: 400, width: 50, top: topHeight, bottom: canvas.height - topHeight - pipeGap });
        }

        if (bird.y <= 0 || bird.y >= canvas.height - bird.height - 50) endGame();

        pipes.forEach(pipe => {
            if (bird.x < pipe.x + pipe.width && bird.x + bird.width > pipe.x) {
                if (bird.y < pipe.top || bird.y + bird.height > canvas.height - pipe.bottom) {
                    endGame();
                }
            }
        });

        pipes.forEach(pipe => {
            if (pipe.x + pipe.width < bird.x && !pipe.scored) {
                score++;
                pipe.scored = true;
            }
        });

        draw();
        requestAnimationFrame(gameLoop);
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        for (let i = 0; i < 5; i++) {
            ctx.fillRect((i * 100 + skyOffset) % 500, 50 + i * 20, 50, 20);
        }

        ctx.fillStyle = '#8B4513';
        ctx.fillRect(groundOffset, canvas.height - 50, canvas.width, 50);
        ctx.fillRect(groundOffset + canvas.width, canvas.height - 50, canvas.width, 50);

        pipes.forEach(pipe => {
            let gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
            gradient.addColorStop(0, '#32CD32');
            gradient.addColorStop(1, '#228B22');
            ctx.fillStyle = gradient;
            ctx.fillRect(pipe.x, 0, pipe.width, pipe.top);
            ctx.fillRect(pipe.x, canvas.height - pipe.bottom, pipe.width, pipe.bottom);
        });

        ctx.fillStyle = '#FFD700';
        ctx.fillRect(bird.x, bird.y, bird.width, bird.height);

        scoreDisplay.textContent = 'Score: ' + score;
    }

    function endGame() {
        gameRunning = false;
        gameOver = true;
        bgMusic.pause();
        finalScore.textContent = 'Score: ' + score;
        gameOverScreen.style.display = 'block';
    }

    function restartGame() {
        bgMusic.currentTime = 0;
        bgMusic.play();
        startGame();
    }

});
