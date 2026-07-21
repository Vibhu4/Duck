// Register the Voxel Duck Component
AFRAME.registerComponent('voxel-duck', {
    schema: {
        isBad: {type: 'boolean', default: false}
    },
    init: function () {
        const color = this.data.isBad ? '#D32F2F' : '#FFEB3B'; // Red for bad, Yellow for good
        const billColor = '#FF9800'; // Orange
        const eyeColor = '#000000'; // Black
        
        // Body
        const body = document.createElement('a-box');
        body.setAttribute('color', color);
        body.setAttribute('width', '1.0');
        body.setAttribute('height', '0.6');
        body.setAttribute('depth', '1.2');
        this.el.appendChild(body);
        
        // Head
        const head = document.createElement('a-box');
        head.setAttribute('color', color);
        head.setAttribute('width', '0.6');
        head.setAttribute('height', '0.6');
        head.setAttribute('depth', '0.6');
        head.setAttribute('position', '0 0.6 0.3');
        this.el.appendChild(head);
        
        // Bill
        const bill = document.createElement('a-box');
        bill.setAttribute('color', billColor);
        bill.setAttribute('width', '0.4');
        bill.setAttribute('height', '0.2');
        bill.setAttribute('depth', '0.4');
        bill.setAttribute('position', '0 0.5 0.7');
        this.el.appendChild(bill);

        // Eyes
        const leftEye = document.createElement('a-box');
        leftEye.setAttribute('color', eyeColor);
        leftEye.setAttribute('width', '0.1');
        leftEye.setAttribute('height', '0.1');
        leftEye.setAttribute('depth', '0.1');
        leftEye.setAttribute('position', '-0.3 0.7 0.5');
        this.el.appendChild(leftEye);

        const rightEye = document.createElement('a-box');
        rightEye.setAttribute('color', eyeColor);
        rightEye.setAttribute('width', '0.1');
        rightEye.setAttribute('height', '0.1');
        rightEye.setAttribute('depth', '0.1');
        rightEye.setAttribute('position', '0.3 0.7 0.5');
        this.el.appendChild(rightEye);
        
        // Wings
        const leftWing = document.createElement('a-box');
        leftWing.setAttribute('color', color);
        leftWing.setAttribute('width', '0.2');
        leftWing.setAttribute('height', '0.2');
        leftWing.setAttribute('depth', '0.6');
        leftWing.setAttribute('position', '-0.6 0 0');
        this.el.appendChild(leftWing);
        
        const rightWing = document.createElement('a-box');
        rightWing.setAttribute('color', color);
        rightWing.setAttribute('width', '0.2');
        rightWing.setAttribute('height', '0.2');
        rightWing.setAttribute('depth', '0.6');
        rightWing.setAttribute('position', '0.6 0 0');
        this.el.appendChild(rightWing);

        // Hitbox
        const hitBox = document.createElement('a-box');
        hitBox.setAttribute('width', '1.5');
        hitBox.setAttribute('height', '1.5');
        hitBox.setAttribute('depth', '1.5');
        hitBox.setAttribute('material', 'transparent: true; opacity: 0.0');
        hitBox.setAttribute('class', 'clickable');
        this.el.appendChild(hitBox);
    }
});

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
        
        // Randomize spawn side (left or right)
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -15 : 15;
        const endX = fromLeft ? 15 : -15;
        
        // Random height and distance
        const startY = 2 + Math.random() * 5;
        const endY = 2 + Math.random() * 5;
        const z = -6 - Math.random() * 5;
        
        duck.setAttribute('voxel-duck', `isBad: ${isBad}`);
        duck.setAttribute('position', `${startX} ${startY} ${z}`);
        
        if (!fromLeft) {
            duck.setAttribute('rotation', '0 -90 0'); // Face left
        } else {
            duck.setAttribute('rotation', '0 90 0'); // Face right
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
