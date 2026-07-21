let score = 0;
let lives = 3;
let isPlaying = false;
let spawnInterval;
let ducks = [];

document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const vrBtn = document.getElementById('vr-btn');
    const startScreen = document.getElementById('start-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const hud = document.getElementById('hud');
    const scoreDisplay = document.getElementById('score');
    const livesDisplay = document.getElementById('lives');
    const finalScoreDisplay = document.getElementById('final-score');
    const scene = document.querySelector('a-scene');
    
    vrBtn.addEventListener('click', () => {
        scene.enterVR();
    });

    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);

    function startGame() {
        score = 0;
        lives = 3;
        isPlaying = true;
        updateHUD();
        
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        hud.classList.remove('hidden');
        
        const container = document.getElementById('duck-container');
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }
        ducks = [];

        document.getElementById('ui-layer').style.pointerEvents = 'none';

        // Spawn duck every 2 seconds
        spawnInterval = setInterval(spawnDuck, 2000);
    }

    function gameOver() {
        isPlaying = false;
        clearInterval(spawnInterval);
        
        hud.classList.add('hidden');
        gameOverScreen.classList.remove('hidden');
        finalScoreDisplay.innerText = score;
        
        document.getElementById('ui-layer').style.pointerEvents = 'auto';
    }

    function updateHUD() {
        scoreDisplay.innerText = score;
        livesDisplay.innerText = lives;
        if (lives <= 0) {
            gameOver();
        }
    }

    function spawnDuck() {
        if (!isPlaying) return;

        const container = document.getElementById('duck-container');
        const duck = document.createElement('a-entity');
        
        // 20% chance of a bad duck (lose a life if shot)
        const isBad = Math.random() < 0.2;
        const textureId = isBad ? '#bad-duck-texture' : '#duck-texture';
        
        // Randomize spawn side (left or right)
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -15 : 15;
        const endX = fromLeft ? 15 : -15;
        
        // Random height and distance
        const startY = 2 + Math.random() * 5;
        const endY = 2 + Math.random() * 5;
        const z = -6 - Math.random() * 5;
        
        duck.setAttribute('position', `${startX} ${startY} ${z}`);
        // Keep plane size
        duck.setAttribute('geometry', 'primitive: plane; width: 2; height: 2');
        duck.setAttribute('material', `src: ${textureId}; transparent: true; side: double; alphaTest: 0.5; shader: flat`);
        duck.setAttribute('class', 'clickable');
        
        if (!fromLeft) {
            duck.setAttribute('rotation', '0 180 0'); // Flip texture horizontally
        }
        
        // Flight animation
        const duration = 3000 + Math.random() * 2000; 
        duck.setAttribute('animation', `property: position; to: ${endX} ${endY} ${z}; dur: ${duration}; easing: linear`);
        
        duck.addEventListener('mousedown', function() {
            if (!isPlaying) return;
            
            if (isBad) {
                lives--; // Shot the wrong duck!
            } else {
                score += 100;
            }
            updateHUD();
            
            if (duck.parentNode) {
                duck.parentNode.removeChild(duck);
            }
        });
        
        duck.addEventListener('animationcomplete', function() {
            if (duck.parentNode) {
                duck.parentNode.removeChild(duck);
                if (!isBad && isPlaying) {
                    // Missed a good duck, lose a life
                    lives--;
                    updateHUD();
                }
            }
        });

        container.appendChild(duck);
    }
});
