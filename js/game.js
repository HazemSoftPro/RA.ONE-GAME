// Ra.One: Digital Showdown - محرك اللعبة الكامل

// متغيرات اللعبة الرئيسية
let gameState = {
    currentScreen: 'start',
    currentLevel: 1,
    difficulty: 'medium',
    score: 0,
    heroHealth: 100,
    maxHealth: 100,
    isPaused: false,
    isGameOver: false,
    levelComplete: false
};

// إعدادات الصعوبة
const difficultySettings = {
    easy: {
        enemySpeed: 0.5,
        enemyDamage: 5,
        enemyHealth: 30,
        bossHealth: 150,
        scoreMultiplier: 1
    },
    medium: {
        enemySpeed: 1,
        enemyDamage: 10,
        enemyHealth: 50,
        bossHealth: 250,
        scoreMultiplier: 1.5
    },
    hard: {
        enemySpeed: 1.5,
        enemyDamage: 15,
        enemyHealth: 70,
        bossHealth: 400,
        scoreMultiplier: 2
    }
};

// معلومات المستويات
const levels = [
    {
        id: 1,
        name: 'الهروب من السيرفر',
        description: 'أول اختبار لـ G.One! تعلم التحكم الأساسي وتجاوز العقبات الرقمية للهروب من السيرفر قبل أن يصدق Ra.One وجودك.',
        objectives: [
            'تجاوز 10 عقبات رقمية',
            'استخدم القفز للتغلب على الحواجز',
            'اجمع 5 نقاط طاقة',
            'وصل إلى النهاية في أقل من دقيقتين'
        ],
        duration: 120,
        enemyCount: 0,
        obstacles: 10,
        powerUps: 5
    },
    {
        id: 2,
        name: 'شوارع مومباي',
        description: 'وصل G.One إلى شوارع مومباي! جنود Ra.One الرقميون ينتشرون في كل مكان. قاتلهم وانتقل إلى المستوى التالي!',
        objectives: [
            'هزم 15 جندي رقمي',
            'تجنب ضربات الأعداء',
            'استخدم الضربات والقوى الخاصة',
            'اجمع 10 نقاط طاقة'
        ],
        duration: 180,
        enemyCount: 15,
        obstacles: 5,
        powerUps: 10
    },
    {
        id: 3,
        name: 'معركة على القطار',
        description: 'Ra.One يهاجم قطار مومباي السريع! قاتل الأعداء الموجودين على القطار وانتقل من عربة إلى أخرى.',
        objectives: [
            'هزم 20 جندي على القطار',
            'تجنب السقوط من القطار',
            'استخدم القفز والضربات',
            'وصل إلى مقدمة القطار'
        ],
        duration: 200,
        enemyCount: 20,
        obstacles: 8,
        powerUps: 8
    },
    {
        id: 4,
        name: 'عالم Ra.One الرقمي',
        description: 'الدخول إلى العالم الرقمي الخطير! تحدى الحواجز الإلكترونية وانتقل إلى قلعة Ra.One.',
        objectives: [
            'تجاوز 15 حاجز إلكتروني',
            'هزم 10 حرس رقمي',
            'اجمع 15 نقطة طاقة',
            'وصل إلى بوابة القلعة'
        ],
        duration: 240,
        enemyCount: 10,
        obstacles: 15,
        powerUps: 15
    },
    {
        id: 5,
        name: 'قتال الزعيم Ra.One',
        description: 'المعركة النهائية! واجه Ra.One في معركة حياة أو موت. استخدم كل قواك لهزيمته وإنقاذ العالم!',
        objectives: [
            'هزم Ra.One',
            'استخدم كل القوى الخاصة',
            'تجنب هجمات Ra.One القوية',
            'أنقذ البشرية!'
        ],
        duration: 300,
        enemyCount: 1,
        obstacles: 5,
        powerUps: 20
    }
];

// خصائص البطل G.One
const hero = {
    x: 100,
    y: 300,
    width: 60,
    height: 80,
    speed: 5,
    jumpPower: 15,
    isJumping: false,
    isAttacking: false,
    attackType: null,
    hasShield: false,
    shieldHealth: 0,
    direction: 'right',
    frame: 0,
    animationSpeed: 100
};

// خصائص الأعداء
let enemies = [];
let obstacles = [];
let powerUps = [];
let projectiles = [];

// Canvas و Context
let canvas, ctx;
let gameLoop;
let lastTime = 0;

// أزرار التحكم المضغوطة
const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    space: false
};

// القدرات الخاصة
const abilities = {
    punch: {
        cooldown: 1000,
        lastUsed: 0,
        damage: 20,
        active: false,
        duration: 200
    },
    jump: {
        cooldown: 500,
        lastUsed: 0
    },
    laser: {
        cooldown: 3000,
        lastUsed: 0,
        damage: 30,
        speed: 10
    },
    shield: {
        cooldown: 5000,
        lastUsed: 0,
        duration: 3000,
        active: false,
        protection: 0.5
    }
};

// عند تحميل الصفحة
window.onload = function() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();
    
    window.addEventListener('resize', resizeCanvas);
    
    // مستمعات لوحة المفاتيح
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    // تحديث UI
    updateUI();
};

// تغيير حجم Canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// اختيار الصعوبة
function selectDifficulty(difficulty) {
    gameState.difficulty = difficulty;
    
    // تحديث واجهة الأزرار
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    document.querySelector(`.diff-btn.${difficulty}`).classList.add('selected');
}

// بدء اللعبة
function startGame() {
    if (!gameState.difficulty) {
        showInstruction('الرجاء اختيار مستوى الصعوبة أولاً!');
        return;
    }
    
    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.heroHealth = 100;
    gameState.isGameOver = false;
    gameState.levelComplete = false;
    
    showLevelScreen(gameState.currentLevel);
}

// عرض شاشة المستوى
function showLevelScreen(levelNum) {
    const level = levels[levelNum - 1];
    
    document.getElementById('level-title').textContent = `المستوى ${level.id}`;
    document.getElementById('level-subtitle').textContent = level.name;
    document.getElementById('level-description').textContent = level.description;
    
    const objectivesList = document.getElementById('level-objectives-list');
    objectivesList.innerHTML = '';
    level.objectives.forEach(obj => {
        const li = document.createElement('li');
        li.textContent = obj;
        objectivesList.appendChild(li);
    });
    
    switchScreen('level-screen');
}

// بدء المستوى
function startLevel() {
    const level = levels[gameState.currentLevel - 1];
    
    // إعادة تعيين حالة البطل
    hero.x = 100;
    hero.y = canvas.height - 200;
    hero.isJumping = false;
    hero.isAttacking = false;
    hero.hasShield = false;
    
    // تهيئة المستوى
    initializeLevel(level);
    
    switchScreen('game-screen');
    gameState.isPaused = false;
    
    // بدء حلقة اللعبة
    lastTime = performance.now();
    gameLoop = requestAnimationFrame(update);
    
    // عرض تعليمات Prateek
    setTimeout(() => {
        showPrateekInstruction(level.id);
    }, 1000);
}

// تهيئة المستوى
function initializeLevel(level) {
    enemies = [];
    obstacles = [];
    powerUps = [];
    projectiles = [];
    
    const settings = difficultySettings[gameState.difficulty];
    
    // إنشاء الأعداء
    for (let i = 0; i < level.enemyCount; i++) {
        createEnemy(settings, level.id);
    }
    
    // إنشاء العقبات
    for (let i = 0; i < level.obstacles; i++) {
        createObstacle();
    }
    
    // إنشاء نقاط الطاقة
    for (let i = 0; i < level.powerUps; i++) {
        createPowerUp();
    }
    
    updateUI();
}

// إنشاء عدو
function createEnemy(settings, levelId) {
    const isBoss = levelId === 5 && enemies.length === 0;
    
    const enemy = {
        x: canvas.width - Math.random() * 500 - 200,
        y: canvas.height - 180,
        width: isBoss ? 100 : 50,
        height: isBoss ? 120 : 70,
        speed: settings.enemySpeed * (isBoss ? 1.5 : 1),
        health: isBoss ? settings.bossHealth : settings.enemyHealth,
        maxHealth: isBoss ? settings.bossHealth : settings.enemyHealth,
        damage: settings.enemyDamage * (isBoss ? 2 : 1),
        isBoss: isBoss,
        type: isBoss ? 'boss' : 'soldier',
        direction: 'left',
        isAttacking: false,
        frame: 0
    };
    
    enemies.push(enemy);
}

// إنشاء عقبة
function createObstacle() {
    const obstacle = {
        x: canvas.width - Math.random() * 800,
        y: canvas.height - 100,
        width: 30 + Math.random() * 30,
        height: 50 + Math.random() * 50,
        type: Math.random() > 0.5 ? 'digital' : 'physical'
    };
    
    obstacles.push(obstacle);
}

// إنشاء نقطة طاقة
function createPowerUp() {
    const powerUp = {
        x: Math.random() * (canvas.width - 100) + 50,
        y: canvas.height - 200 - Math.random() * 150,
        width: 30,
        height: 30,
        type: Math.random() > 0.7 ? 'special' : 'health',
        collected: false
    };
    
    powerUps.push(powerUp);
}

// حلقة تحديث اللعبة
function update(currentTime) {
    if (gameState.isPaused || gameState.isGameOver) return;
    
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    // تحديث البطل
    updateHero(deltaTime);
    
    // تحديث الأعداء
    updateEnemies(deltaTime);
    
    // تحديث المقذوفات
    updateProjectiles(deltaTime);
    
    // فحص التصادم
    checkCollisions();
    
    // رسم اللعبة
    draw();
    
    // تحديث UI
    updateUI();
    
    // فحص حالة المستوى
    checkLevelStatus();
    
    gameLoop = requestAnimationFrame(update);
}

// تحديث البطل
function updateHero(deltaTime) {
    // الحركة الأفقية
    if (keys.right) {
        hero.x += hero.speed;
        hero.direction = 'right';
    }
    if (keys.left) {
        hero.x -= hero.speed;
        hero.direction = 'left';
    }
    
    // القفز
    if (keys.space && !hero.isJumping) {
        hero.isJumping = true;
        hero.velocityY = -hero.jumpPower;
    }
    
    // الجاذبية
    if (hero.isJumping) {
        hero.velocityY = (hero.velocityY || 0) + 0.5; // الجاذبية
        hero.y += hero.velocityY;
        
        // الهبوط
        if (hero.y >= canvas.height - 180) {
            hero.y = canvas.height - 180;
            hero.isJumping = false;
            hero.velocityY = 0;
        }
    }
    
    // حدود الشاشة
    hero.x = Math.max(0, Math.min(canvas.width - hero.width, hero.x));
    
    // تحديث حالة الهجوم
    if (hero.isAttacking) {
        if (Date.now() - hero.attackStartTime > 200) {
            hero.isAttacking = false;
            hero.attackType = null;
        }
    }
}

// تحديث الأعداء
function updateEnemies(deltaTime) {
    const settings = difficultySettings[gameState.difficulty];
    
    enemies.forEach((enemy, index) => {
        // تحرك نحو البطل
        if (enemy.x > hero.x) {
            enemy.x -= enemy.speed;
            enemy.direction = 'left';
        } else {
            enemy.x += enemy.speed;
            enemy.direction = 'right';
        }
        
        // هجوم العدو
        if (!enemy.isAttacking && Math.abs(enemy.x - hero.x) < 80) {
            enemy.isAttacking = true;
            
            if (!hero.hasShield) {
                takeDamage(enemy.damage);
            } else {
                takeDamage(enemy.damage * abilities.shield.protection);
            }
            
            setTimeout(() => {
                enemy.isAttacking = false;
            }, 1000);
        }
        
        // تحريك الأعداء خارج الشاشة
        if (enemy.x < -100 || enemy.x > canvas.width + 100) {
            enemy.x = Math.random() * canvas.width;
        }
    });
}

// تحديث المقذوفات
function updateProjectiles(deltaTime) {
    projectiles.forEach((proj, index) => {
        proj.x += proj.speed * proj.direction;
        
        // إزالة المقذوفات خارج الشاشة
        if (proj.x < -50 || proj.x > canvas.width + 50) {
            projectiles.splice(index, 1);
        }
    });
}

// فحص التصادم
function checkCollisions() {
    // تصادم البطل مع الأعداء
    enemies.forEach((enemy, index) => {
        if (isColliding(hero, enemy)) {
            if (hero.isAttacking && hero.attackType === 'punch') {
                damageEnemy(enemy, abilities.punch.damage);
            }
        }
    });
    
    // تصادم المقذوفات مع الأعداء
    projectiles.forEach((proj, projIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            if (isColliding(proj, enemy)) {
                damageEnemy(enemy, proj.damage);
                projectiles.splice(projIndex, 1);
            }
        });
    });
    
    // تصادم البطل مع العقبات
    obstacles.forEach((obstacle, index) => {
        if (isColliding(hero, obstacle)) {
            takeDamage(5);
        }
    });
    
    // جمع نقاط الطاقة
    powerUps.forEach((powerUp, index) => {
        if (!powerUp.collected && isColliding(hero, powerUp)) {
            collectPowerUp(powerUp);
            powerUp.collected = true;
            powerUps.splice(index, 1);
        }
    });
}

// فحص التصادم بين كائنين
function isColliding(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// إلحاق الضرر بالعدو
function damageEnemy(enemy, damage) {
    enemy.health -= damage;
    
    if (enemy.health <= 0) {
        // إزالة العدو
        const index = enemies.indexOf(enemy);
        enemies.splice(index, 1);
        
        // إضافة نقاط
        const points = enemy.isBoss ? 1000 : 100;
        gameState.score += points * difficultySettings[gameState.difficulty].scoreMultiplier;
        
        // فحص إذا كان المستوى مكتمل
        checkLevelStatus();
    }
}

// تلقي الضرر
function takeDamage(damage) {
    if (hero.hasShield) {
        damage *= abilities.shield.protection;
    }
    
    gameState.heroHealth -= damage;
    
    if (gameState.heroHealth <= 0) {
        gameState.heroHealth = 0;
        gameOver(false);
    }
}

// جمع نقطة طاقة
function collectPowerUp(powerUp) {
    if (powerUp.type === 'health') {
        gameState.heroHealth = Math.min(gameState.maxHealth, gameState.heroHealth + 20);
    } else {
        gameState.score += 50 * difficultySettings[gameState.difficulty].scoreMultiplier;
    }
}

// تنفيذ إجراء
function performAction(action) {
    const now = Date.now();
    
    switch(action) {
        case 'punch':
            if (now - abilities.punch.lastUsed >= abilities.punch.cooldown) {
                abilities.punch.lastUsed = now;
                hero.isAttacking = true;
                hero.attackType = 'punch';
                hero.attackStartTime = now;
                
                // إنشاء تأثير الضربة
                createAttackEffect();
            }
            break;
            
        case 'jump':
            if (now - abilities.jump.lastUsed >= abilities.jump.cooldown && !hero.isJumping) {
                abilities.jump.lastUsed = now;
                hero.isJumping = true;
                hero.velocityY = -hero.jumpPower;
            }
            break;
            
        case 'laser':
            if (now - abilities.laser.lastUsed >= abilities.laser.cooldown) {
                abilities.laser.lastUsed = now;
                fireLaser();
            }
            break;
            
        case 'shield':
            if (now - abilities.shield.lastUsed >= abilities.shield.cooldown && !hero.hasShield) {
                abilities.shield.lastUsed = now;
                hero.hasShield = true;
                
                setTimeout(() => {
                    hero.hasShield = false;
                }, abilities.shield.duration);
            }
            break;
    }
    
    updateAbilityUI();
}

// إنشاء تأثير الضربة
function createAttackEffect() {
    // تأثير بصري للضربة
    const effect = {
        x: hero.x + (hero.direction === 'right' ? hero.width : -30),
        y: hero.y,
        width: 30,
        height: hero.height,
        duration: 200
    };
}

// إطلاق الليزر
function fireLaser() {
    const projectile = {
        x: hero.x + (hero.direction === 'right' ? hero.width : 0),
        y: hero.y + hero.height / 2 - 5,
        width: 30,
        height: 10,
        speed: abilities.laser.speed,
        direction: hero.direction === 'right' ? 1 : -1,
        damage: abilities.laser.damage,
        color: '#00f0ff'
    };
    
    projectiles.push(projectile);
}

// فحص حالة المستوى
function checkLevelStatus() {
    const level = levels[gameState.currentLevel - 1];
    
    let levelComplete = false;
    
    // شروط إكمال المستوى
    if (gameState.currentLevel === 1) {
        // المستوى 1: تجاوز العقبات
        levelComplete = obstacles.filter(obs => obs.x < -100).length >= level.obstacles;
    } else if (gameState.currentLevel === 5) {
        // المستوى 5: هزم الزعيم
        levelComplete = enemies.length === 0;
    } else {
        // المستويات الأخرى: هزم جميع الأعداء
        levelComplete = enemies.length === 0;
    }
    
    if (levelComplete && !gameState.levelComplete) {
        gameState.levelComplete = true;
        setTimeout(() => {
            completeLevel();
        }, 1000);
    }
}

// إكمال المستوى
function completeLevel() {
    cancelAnimationFrame(gameLoop);
    
    if (gameState.currentLevel < levels.length) {
        gameState.currentLevel++;
        gameState.levelComplete = false;
        
        // مكافأة إكمال المستوى
        gameState.score += 500 * difficultySettings[gameState.difficulty].scoreMultiplier;
        gameState.heroHealth = Math.min(gameState.maxHealth, gameState.heroHealth + 30);
        
        showLevelScreen(gameState.currentLevel);
    } else {
        // فوز في اللعبة
        gameOver(true);
    }
}

// نهاية اللعبة
function gameOver(victory) {
    cancelAnimationFrame(gameLoop);
    gameState.isGameOver = true;
    
    const title = document.getElementById('game-over-title');
    const message = document.getElementById('game-over-message');
    const finalLevel = document.getElementById('final-level');
    const finalScore = document.getElementById('final-score');
    
    if (victory) {
        title.textContent = '🎉 انتصرت! 🎉';
        title.style.color = '#10b981';
        message.textContent = 'مباروك! لقد هزمت Ra.One وأنقذت البشرية! G.One هو البطل الحقيقي!';
    } else {
        title.textContent = '💀 انتهت اللعبة 💀';
        title.style.color = '#ef4444';
        message.textContent = 'لقد هزمك Ra.One... لكن لا تستسلم! جرب مرة أخرى!';
    }
    
    finalLevel.textContent = gameState.currentLevel;
    finalScore.textContent = Math.floor(gameState.score);
    
    switchScreen('game-over-screen');
}

// إعادة اللعب
function restartGame() {
    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.heroHealth = 100;
    gameState.isGameOver = false;
    gameState.levelComplete = false;
    
    startGame();
}

// العودة للقائمة
function goToMenu() {
    cancelAnimationFrame(gameLoop);
    gameState.currentScreen = 'start';
    gameState.currentLevel = 1;
    gameState.score = 0;
    gameState.heroHealth = 100;
    gameState.isGameOver = false;
    
    switchScreen('start-screen');
}

// رسم اللعبة
function draw() {
    // مسح الشاشة
    ctx.fillStyle = '#0a0e27';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // رسم الخلفية (مومباي)
    drawBackground();
    
    // رسم الأرضية
    drawGround();
    
    // رسم العقبات
    obstacles.forEach(obstacle => drawObstacle(obstacle));
    
    // رسم نقاط الطاقة
    powerUps.forEach(powerUp => drawPowerUp(powerUp));
    
    // رسم الأعداء
    enemies.forEach(enemy => drawEnemy(enemy));
    
    //绘制 المقذوفات
    projectiles.forEach(proj => drawProjectile(proj));
    
    // رسم البطل
    drawHero();
    
    // رسم الدرع
    if (hero.hasShield) {
        drawShield();
    }
}

// رسم الخلفية
function drawBackground() {
    // سماء متدرجة
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0e27');
    gradient.addColorStop(0.5, '#1a1f3a');
    gradient.addColorStop(1, '#2a2f4a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // مباني مومباي
    ctx.fillStyle = '#1a1f3a';
    for (let i = 0; i < canvas.width; i += 80) {
        const height = 100 + Math.random() * 200;
        ctx.fillRect(i, canvas.height - height - 100, 60, height);
        
        // نوافذ المباني
        ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
        for (let j = 0; j < height - 20; j += 30) {
            if (Math.random() > 0.5) {
                ctx.fillRect(i + 10, canvas.height - height - 80 + j, 15, 20);
                ctx.fillRect(i + 35, canvas.height - height - 80 + j, 15, 20);
            }
        }
        ctx.fillStyle = '#1a1f3a';
    }
}

// رسم الأرضية
function drawGround() {
    ctx.fillStyle = '#2a2f4a';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
    
    // خطوط الطريق
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([20, 20]);
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 50);
    ctx.lineTo(canvas.width, canvas.height - 50);
    ctx.stroke();
    ctx.setLineDash([]);
}

// رسم البطل
function drawHero() {
    ctx.save();
    
    // تأثير التوهج
    ctx.shadowColor = '#3b82f6';
    ctx.shadowBlur = 20;
    
    // جسم G.One
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(hero.x, hero.y, hero.width, hero.height);
    
    // تفاصيل البطل
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(hero.x + 10, hero.y + 10, hero.width - 20, hero.height - 20);
    
    // العيون
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(hero.x + 15, hero.y + 15, 10, 10);
    ctx.fillRect(hero.x + hero.width - 25, hero.y + 15, 10, 10);
    
    // رمز H.A.R.T
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(hero.x + hero.width / 2, hero.y + hero.height / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // تأثير الهجوم
    if (hero.isAttacking) {
        ctx.fillStyle = 'rgba(0, 240, 255, 0.5)';
        const attackX = hero.direction === 'right' ? hero.x + hero.width : hero.x - 40;
        ctx.fillRect(attackX, hero.y, 40, hero.height);
    }
    
    ctx.restore();
}

// رسم العدو
function drawEnemy(enemy) {
    ctx.save();
    
    // تأثير التوهج
    ctx.shadowColor = enemy.isBoss ? '#ef4444' : '#8b5cf6';
    ctx.shadowBlur = enemy.isBoss ? 30 : 15;
    
    // جسم العدو
    ctx.fillStyle = enemy.isBoss ? '#ef4444' : '#8b5cf6';
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // تفاصيل العدو
    ctx.fillStyle = enemy.isBoss ? '#f87171' : '#a78bfa';
    ctx.fillRect(enemy.x + 5, enemy.y + 5, enemy.width - 10, enemy.height - 10);
    
    // العيون
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(enemy.x + 10, enemy.y + 10, enemy.isBoss ? 15 : 10, enemy.isBoss ? 15 : 10);
    
    // شريط الصحة
    const healthPercent = (enemy.health / enemy.maxHealth) * 100;
    ctx.fillStyle = '#333';
    ctx.fillRect(enemy.x, enemy.y - 15, enemy.width, 10);
    ctx.fillStyle = healthPercent > 50 ? '#10b981' : healthPercent > 25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(enemy.x, enemy.y - 15, (enemy.width * healthPercent) / 100, 10);
    
    ctx.restore();
}

// رسم العقبة
function drawObstacle(obstacle) {
    ctx.save();
    
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 10;
    
    ctx.fillStyle = obstacle.type === 'digital' ? 'rgba(0, 240, 255, 0.7)' : 'rgba(139, 92, 246, 0.7)';
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    
    // تأثير رقمي
    if (obstacle.type === 'digital') {
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    }
    
    ctx.restore();
}

// رسم نقطة الطاقة
function drawPowerUp(powerUp) {
    ctx.save();
    
    ctx.shadowColor = powerUp.type === 'health' ? '#10b981' : '#f59e0b';
    ctx.shadowBlur = 15;
    
    ctx.fillStyle = powerUp.type === 'health' ? '#10b981' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // رمز
    ctx.fillStyle = '#fff';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(powerUp.type === 'health' ? '+' : '⚡', powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2 + 5);
    
    ctx.restore();
}

// رسم المقذوف
function drawProjectile(proj) {
    ctx.save();
    
    ctx.shadowColor = proj.color;
    ctx.shadowBlur = 20;
    
    ctx.fillStyle = proj.color;
    ctx.fillRect(proj.x, proj.y, proj.width, proj.height);
    
    ctx.restore();
}

// رسم الدرع
function drawShield() {
    ctx.save();
    
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 30;
    
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(hero.x + hero.width / 2, hero.y + hero.height / 2, 50, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(0, 240, 255, 0.1)';
    ctx.fill();
    
    ctx.restore();
}

// تحديث واجهة المستخدم
function updateUI() {
    document.getElementById('current-level').textContent = gameState.currentLevel;
    document.getElementById('level-name').textContent = levels[gameState.currentLevel - 1].name;
    document.getElementById('score').textContent = Math.floor(gameState.score);
    
    const heroHealthBar = document.getElementById('hero-health');
    const heroHealthText = document.getElementById('hero-health-text');
    const healthPercent = (gameState.heroHealth / gameState.maxHealth) * 100;
    
    heroHealthBar.style.width = healthPercent + '%';
    heroHealthText.textContent = Math.floor(healthPercent) + '%';
    
    if (healthPercent > 50) {
        heroHealthBar.style.background = 'linear-gradient(90deg, #3b82f6, #10b981)';
    } else if (healthPercent > 25) {
        heroHealthBar.style.background = 'linear-gradient(90deg, #f59e0b, #d97706)';
    } else {
        heroHealthBar.style.background = 'linear-gradient(90deg, #ef4444, #dc2626)';
    }
}

// تحديث واجهة القدرات
function updateAbilityUI() {
    const now = Date.now();
    
    Object.keys(abilities).forEach(key => {
        const ability = abilities[key];
        const element = document.getElementById(`ability-${key}`);
        const cooldownElement = element.querySelector('.ability-cooldown');
        
        const cooldownRemaining = Math.max(0, ability.cooldown - (now - ability.lastUsed));
        const cooldownPercent = (cooldownRemaining / ability.cooldown) * 100;
        
        cooldownElement.style.height = cooldownPercent + '%';
        
        if (cooldownRemaining > 0) {
            element.classList.add('on-cooldown');
        } else {
            element.classList.remove('on-cooldown');
        }
    });
}

// عرض تعليمات Prateek
function showPrateekInstruction(levelId) {
    const instructions = [
        'مرحباً G.One! أنا Prateek. استخدم الأسهم للتحرك، ومفتاح المسافة للقفز. اضغط Q للضرب، E لليزر، R للدرع. تجاوز العقبات واجمع نقاط الطاقة!',
        'G.One! الجنود الرقميون في كل مكان! استخدم ضرباتك للقضاء عليهم. لا تنسَ جمع نقاط الطاقة لتعزيز قوتك!',
        'تحذير! القطار متحرك بسرعة! كن حذراً عند القفز بين العربات. استخدم قواك بحكمة!',
        'أنت الآن في العالم الرقمي! الحواجز الإلكترونية خطيرة. استخدم الدرع للحماية والليزر لتدمير الحرس!',
        'المعركة النهائية! Ra.One قوي جداً. استخدم كل قواك وتجنب هجماته. أنا أثق فيك G.One!'
    ];
    
    document.getElementById('instruction-text').textContent = instructions[levelId - 1];
    document.getElementById('instruction-box').classList.remove('hidden');
}

function hideInstruction() {
    document.getElementById('instruction-box').classList.add('hidden');
}

function showInstruction(text) {
    document.getElementById('instruction-text').textContent = text;
    document.getElementById('instruction-box').classList.remove('hidden');
}

// تبديل الشاشات
function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(screenId).classList.remove('hidden');
}

// معالجة ضغطات المفاتيح
function handleKeyDown(e) {
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            keys.up = true;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            keys.down = true;
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            keys.left = true;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            keys.right = true;
            break;
        case ' ':
            e.preventDefault();
            keys.space = true;
            performAction('jump');
            break;
        case 'q':
        case 'Q':
            performAction('punch');
            break;
        case 'e':
        case 'E':
            performAction('laser');
            break;
        case 'r':
        case 'R':
            performAction('shield');
            break;
    }
}

// معالجة رفع المفاتيح
function handleKeyUp(e) {
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            keys.up = false;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            keys.down = false;
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            keys.left = false;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            keys.right = false;
            break;
        case ' ':
            keys.space = false;
            break;
    }
}

// وظائف التحكم بالموبايل
function moveUp(active) {
    keys.up = active;
    if (active) performAction('jump');
}

function moveDown(active) {
    keys.down = active;
}

function moveLeft(active) {
    keys.left = active;
}

function moveRight(active) {
    keys.right = active;
}

// تحديث دوري لواجهة القدرات
setInterval(updateAbilityUI, 100);