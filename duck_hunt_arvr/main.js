AFRAME.registerComponent('voxel-duck', {
    schema: {
        isBad: {type: 'boolean', default: false}
    },
    init: function () {
        const color = this.data.isBad ? '#D32F2F' : '#FFEB3B'; 
        const billColor = '#FF9800'; 
        const eyeColor = '#000000'; 
        
        const body = document.createElement('a-box');
        body.setAttribute('color', color);
        body.setAttribute('width', '1.0');
        body.setAttribute('height', '0.6');
        body.setAttribute('depth', '1.2');
        this.el.appendChild(body);
        
        const head = document.createElement('a-box');
        head.setAttribute('color', color);
        head.setAttribute('width', '0.6');
        head.setAttribute('height', '0.6');
        head.setAttribute('depth', '0.6');
        head.setAttribute('position', '0 0.6 0.3');
        this.el.appendChild(head);
        
        const bill = document.createElement('a-box');
        bill.setAttribute('color', billColor);
        bill.setAttribute('width', '0.4');
        bill.setAttribute('height', '0.2');
        bill.setAttribute('depth', '0.4');
        bill.setAttribute('position', '0 0.5 0.7');
        this.el.appendChild(bill);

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
let points = 0; // Currency for shop
let isPlaying = false;
let spawnInterval;
let baseDuckDuration = 4000; // Milliseconds to cross screen

document.addEventListener('DOMContentLoaded', () => {
    const menuBoard = document.getElementById('menu-board');
    const startBtn = document.getElementById('start-btn');
    const upgradeSlowBtn = document.getElementById('upgrade-slow-btn');
    const upgradeLifeBtn = document.getElementById('upgrade-life-btn');
    
    const hudScore = document.getElementById('hud-score');
    const hudLives = document.getElementById('hud-lives');
    const hudPoints = document.getElementById('hud-points');
    const menuSubtitle = document.getElementById('menu-subtitle');
    const upgradeMsg = document.getElementById('upgrade-msg');
    
    const leftController = document.getElementById('left-controller');
    const rightController = document.getElementById('right-controller');

    function triggerHaptic() {
        if (leftController && leftController.components.haptics) leftController.components.haptics.pulse(0.5, 50);
        if (rightController && rightController.components.haptics) rightController.components.haptics.pulse(0.5, 50);
    }

    startBtn.addEventListener('mousedown', () => {
        triggerHaptic();
        startGame();
    });

    upgradeSlowBtn.addEventListener('mousedown', () => {
        triggerHaptic();
        if (points >= 200) {
            points -= 200;
            baseDuckDuration += 1000; // Slower ducks
            updateHUD();
            showUpgradeMsg("Upgraded! Ducks are slower.", "#4CAF50");
        } else {
            showUpgradeMsg("Not enough points!", "#F44336");
        }
    });

    upgradeLifeBtn.addEventListener('mousedown', () => {
        triggerHaptic();
        if (points >= 500) {
            points -= 500;
            lives++;
            updateHUD();
            showUpgradeMsg("Upgraded! +1 Life.", "#4CAF50");
        } else {
            showUpgradeMsg("Not enough points!", "#F44336");
        }
    });

    function showUpgradeMsg(msg, color) {
        upgradeMsg.setAttribute('value', msg);
        upgradeMsg.setAttribute('color', color);
        setTimeout(() => { upgradeMsg.setAttribute('value', ''); }, 2000);
    }

    function startGame() {
        score = 0;
        lives = 3;
        isPlaying = true;
        updateHUD();
        
        // Hide Menu
        menuBoard.setAttribute('visible', 'false');
        startBtn.classList.remove('clickable');
        upgradeSlowBtn.classList.remove('clickable');
        upgradeLifeBtn.classList.remove('clickable');
        
        const container = document.getElementById('duck-container');
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }

        spawnInterval = setInterval(spawnDuck, 2000);
    }

    function gameOver() {
        isPlaying = false;
        clearInterval(spawnInterval);
        
        // Show Menu
        menuBoard.setAttribute('visible', 'true');
        menuSubtitle.setAttribute('value', `GAME OVER. Final Score: ${score}`);
        
        startBtn.classList.add('clickable');
        upgradeSlowBtn.classList.add('clickable');
        upgradeLifeBtn.classList.add('clickable');
    }

    function updateHUD() {
        hudScore.setAttribute('value', `SCORE: ${score}`);
        hudLives.setAttribute('value', `LIVES: ${lives}`);
        hudPoints.setAttribute('value', `POINTS: ${points}`);
        
        if (lives <= 0 && isPlaying) {
            gameOver();
        }
    }

    function spawnDuck() {
        if (!isPlaying) return;

        const container = document.getElementById('duck-container');
        const duck = document.createElement('a-entity');
        
        const isBad = Math.random() < 0.2;
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -15 : 15;
        const endX = fromLeft ? 15 : -15;
        const startY = 2 + Math.random() * 5;
        const endY = 2 + Math.random() * 5;
        const z = -6 - Math.random() * 5;
        
        duck.setAttribute('voxel-duck', `isBad: ${isBad}`);
        duck.setAttribute('position', `${startX} ${startY} ${z}`);
        
        if (!fromLeft) {
            duck.setAttribute('rotation', '0 -90 0'); 
        } else {
            duck.setAttribute('rotation', '0 90 0'); 
        }
        
        const duration = baseDuckDuration + Math.random() * 2000; 
        duck.setAttribute('animation__flight', `property: position; to: ${endX} ${endY} ${z}; dur: ${duration}; easing: linear`);
        
        let isDead = false;

        duck.addEventListener('mousedown', function() {
            if (!isPlaying || isDead) return;
            triggerHaptic();
            isDead = true;
            
            if (isBad) {
                lives--;
            } else {
                score += 100;
                points += 50;
            }
            updateHUD();
            
            // DEATH EFFECT
            duck.removeAttribute('animation__flight');
            
            const currentPos = duck.getAttribute('position');
            duck.setAttribute('animation__fall', `property: position; to: ${currentPos.x} -5 ${currentPos.z}; dur: 1000; easing: easeInQuad`);
            duck.setAttribute('animation__spin', `property: rotation; to: 720 720 720; dur: 1000; easing: linear`);
            
            const hitbox = duck.querySelector('.clickable');
            if(hitbox) {
                hitbox.classList.remove('clickable');
            }

            setTimeout(() => {
                if (duck.parentNode) {
                    duck.parentNode.removeChild(duck);
                }
            }, 1000);
        });
        
        duck.addEventListener('animationcomplete__flight', function() {
            if (isDead) return;
            if (duck.parentNode) {
                duck.parentNode.removeChild(duck);
                if (!isBad && isPlaying) {
                    lives--;
                    updateHUD();
                }
            }
        });

        container.appendChild(duck);
    }
});
