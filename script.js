// Configuração do canvas e contexto
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configurações do jogo
const GAME_CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 400,
    PLAYER_SIZE: 20,
    BALL_SIZE: 8,
    PLAYER_SPEED: 5,
    BALL_FRICTION: 0.98,
    BALL_BOUNCE: 0.8,
    GOAL_WIDTH: 80,
    GOAL_HEIGHT: 120,
    MAX_SCORE: 5
};

// Estado do jogo
let gameState = {
    player1Score: 0,
    player2Score: 0,
    gameRunning: true,
    keys: {}
};

// Jogador 1 (esquerda)
let player1 = {
    x: 100,
    y: GAME_CONFIG.CANVAS_HEIGHT / 2,
    width: GAME_CONFIG.PLAYER_SIZE,
    height: GAME_CONFIG.PLAYER_SIZE,
    color: '#ff0000ff',
    speed: GAME_CONFIG.PLAYER_SPEED
};

// Jogador 2 (direita)
let player2 = {
    x: GAME_CONFIG.CANVAS_WIDTH - 100,
    y: GAME_CONFIG.CANVAS_HEIGHT / 2,
    width: GAME_CONFIG.PLAYER_SIZE,
    height: GAME_CONFIG.PLAYER_SIZE,
    color: '#000000ff',
    speed: GAME_CONFIG.PLAYER_SPEED
};

// Bola
let ball = {
    x: GAME_CONFIG.CANVAS_WIDTH / 2,
    y: GAME_CONFIG.CANVAS_HEIGHT / 2,
    radius: GAME_CONFIG.BALL_SIZE,
    vx: 0,
    vy: 0,
    color: '#FFFFFF'
};

// Gols
const goals = {
    left: {
        x: 0,
        y: (GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GOAL_HEIGHT) / 2,
        width: 20,
        height: GAME_CONFIG.GOAL_HEIGHT
    },
    right: {
        x: GAME_CONFIG.CANVAS_WIDTH - 20,
        y: (GAME_CONFIG.CANVAS_HEIGHT - GAME_CONFIG.GOAL_HEIGHT) / 2,
        width: 20,
        height: GAME_CONFIG.GOAL_HEIGHT
    }
};

// Event listeners para teclado
document.addEventListener('keydown', (e) => {
    gameState.keys[e.key.toLowerCase()] = true;
    gameState.keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    gameState.keys[e.key.toLowerCase()] = false;
    gameState.keys[e.code] = false;
});

// Botão de reset
document.getElementById('resetButton').addEventListener('click', resetGame);

// Função para desenhar o campo
function drawField() {
    // Fundo do campo
    ctx.fillStyle = '#0c9408ff';
    ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);
    
    // Linhas do campo
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    
    // Linha do meio
    ctx.beginPath();
    ctx.moveTo(GAME_CONFIG.CANVAS_WIDTH / 2, 0);
    ctx.lineTo(GAME_CONFIG.CANVAS_WIDTH / 2, GAME_CONFIG.CANVAS_HEIGHT);
    ctx.stroke();
    
    // Círculo central
    ctx.beginPath();
    ctx.arc(GAME_CONFIG.CANVAS_WIDTH / 2, GAME_CONFIG.CANVAS_HEIGHT / 2, 50, 0, Math.PI * 2);
    ctx.stroke();
    
    // Áreas de gol
    ctx.strokeRect(goals.left.x, goals.left.y, goals.left.width, goals.left.height);
    ctx.strokeRect(goals.right.x, goals.right.y, goals.right.width, goals.right.height);
    
    // Áreas maiores dos gols
    ctx.strokeRect(0, goals.left.y - 30, 60, goals.left.height + 60);
    ctx.strokeRect(GAME_CONFIG.CANVAS_WIDTH - 60, goals.right.y - 30, 60, goals.right.height + 60);
}

// Função para desenhar jogadores
function drawPlayer(player) {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x - player.width/2, player.y - player.height/2, player.width, player.height);
    
    // Contorno
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x - player.width/2, player.y - player.height/2, player.width, player.height);
}

// Função para desenhar a bola
function drawBall() {
    ctx.fillStyle = ball.color;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Contorno
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// Função para atualizar posição dos jogadores
function updatePlayers() {
    // Jogador 1 (WASD)
    if (gameState.keys['w']) {
        player1.y = Math.max(player1.height/2, player1.y - player1.speed);
    }
    if (gameState.keys['s']) {
        player1.y = Math.min(GAME_CONFIG.CANVAS_HEIGHT - player1.height/2, player1.y + player1.speed);
    }
    if (gameState.keys['a']) {
        player1.x = Math.max(player1.width/2, player1.x - player1.speed);
    }
    if (gameState.keys['d']) {
        player1.x = Math.min(GAME_CONFIG.CANVAS_WIDTH - player1.width/2, player1.x + player1.speed);
    }
    
    // Jogador 2 (Setas)
    if (gameState.keys['ArrowUp']) {
        player2.y = Math.max(player2.height/2, player2.y - player2.speed);
    }
    if (gameState.keys['ArrowDown']) {
        player2.y = Math.min(GAME_CONFIG.CANVAS_HEIGHT - player2.height/2, player2.y + player2.speed);
    }
    if (gameState.keys['ArrowLeft']) {
        player2.x = Math.max(player2.width/2, player2.x - player2.speed);
    }
    if (gameState.keys['ArrowRight']) {
        player2.x = Math.min(GAME_CONFIG.CANVAS_WIDTH - player2.width/2, player2.x + player2.speed);
    }
}

// Função para verificar colisão entre círculo e retângulo
function circleRectCollision(circle, rect) {
    const distX = Math.abs(circle.x - rect.x - rect.width/2);
    const distY = Math.abs(circle.y - rect.y - rect.height/2);
    
    if (distX > (rect.width/2 + circle.radius)) return false;
    if (distY > (rect.height/2 + circle.radius)) return false;
    
    if (distX <= (rect.width/2)) return true;
    if (distY <= (rect.height/2)) return true;
    
    const dx = distX - rect.width/2;
    const dy = distY - rect.height/2;
    return (dx*dx + dy*dy <= (circle.radius*circle.radius));
}

// Função para atualizar a bola
function updateBall() {
    // Aplicar movimento
    ball.x += ball.vx;
    ball.y += ball.vy;
    
    // Aplicar atrito
    ball.vx *= GAME_CONFIG.BALL_FRICTION;
    ball.vy *= GAME_CONFIG.BALL_FRICTION;
    
    // Colisão com paredes superior e inferior
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= GAME_CONFIG.CANVAS_HEIGHT) {
        ball.vy = -ball.vy * GAME_CONFIG.BALL_BOUNCE;
        ball.y = ball.y - ball.radius <= 0 ? ball.radius : GAME_CONFIG.CANVAS_HEIGHT - ball.radius;
    }
    
    // Colisão com paredes laterais (fora das áreas de gol)
    if (ball.x - ball.radius <= 0) {
        if (ball.y < goals.left.y || ball.y > goals.left.y + goals.left.height) {
            ball.vx = -ball.vx * GAME_CONFIG.BALL_BOUNCE;
            ball.x = ball.radius;
        }
    }
    
    if (ball.x + ball.radius >= GAME_CONFIG.CANVAS_WIDTH) {
        if (ball.y < goals.right.y || ball.y > goals.right.y + goals.right.height) {
            ball.vx = -ball.vx * GAME_CONFIG.BALL_BOUNCE;
            ball.x = GAME_CONFIG.CANVAS_WIDTH - ball.radius;
        }
    }
    
    // Colisão com jogadores
    const player1Rect = {
        x: player1.x - player1.width/2,
        y: player1.y - player1.height/2,
        width: player1.width,
        height: player1.height
    };
    
    const player2Rect = {
        x: player2.x - player2.width/2,
        y: player2.y - player2.height/2,
        width: player2.width,
        height: player2.height
    };
    
    if (circleRectCollision(ball, player1Rect)) {
        const dx = ball.x - player1.x;
        const dy = ball.y - player1.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance > 0) {
            ball.vx = (dx / distance) * 8;
            ball.vy = (dy / distance) * 8;
        }
    }
    
    if (circleRectCollision(ball, player2Rect)) {
        const dx = ball.x - player2.x;
        const dy = ball.y - player2.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance > 0) {
            ball.vx = (dx / distance) * 8;
            ball.vy = (dy / distance) * 8;
        }
    }
    
    // Verificar gols
    checkGoals();
}

// Função para verificar gols
function checkGoals() {
    // Gol do jogador 1 (bola entra no gol direito)
    if (ball.x >= GAME_CONFIG.CANVAS_WIDTH - 20 && 
        ball.y >= goals.right.y && 
        ball.y <= goals.right.y + goals.right.height) {
        gameState.player1Score++;
        updateScore();
        resetBall();
        
        if (gameState.player1Score >= GAME_CONFIG.MAX_SCORE) {
            endGame('Jogador 1 Venceu!');
        }
    }
    
    // Gol do jogador 2 (bola entra no gol esquerdo)
    if (ball.x <= 20 && 
        ball.y >= goals.left.y && 
        ball.y <= goals.left.y + goals.left.height) {
        gameState.player2Score++;
        updateScore();
        resetBall();
        
        if (gameState.player2Score >= GAME_CONFIG.MAX_SCORE) {
            endGame('Jogador 2 Venceu!');
        }
    }
}

// Função para resetar a bola
function resetBall() {
    ball.x = GAME_CONFIG.CANVAS_WIDTH / 2;
    ball.y = GAME_CONFIG.CANVAS_HEIGHT / 2;
    
    // Dar um impulso inicial aleatório
    const angle = (Math.random() - 0.5) * Math.PI / 2;
    const speed = 3;
    ball.vx = Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1);
    ball.vy = Math.sin(angle) * speed;
}

// Função para atualizar o placar
function updateScore() {
    document.getElementById('player1Score').textContent = gameState.player1Score;
    document.getElementById('player2Score').textContent = gameState.player2Score;
}

// Função para finalizar o jogo
function endGame(winner) {
    gameState.gameRunning = false;
    
    // Mostrar mensagem de vitória
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(winner, GAME_CONFIG.CANVAS_WIDTH / 2, GAME_CONFIG.CANVAS_HEIGHT / 2);
    
    ctx.font = '24px Arial';
    ctx.fillText('Clique em "Reiniciar Jogo" para jogar novamente', GAME_CONFIG.CANVAS_WIDTH / 2, GAME_CONFIG.CANVAS_HEIGHT / 2 + 60);
}

// Função para resetar o jogo
function resetGame() {
    gameState.player1Score = 0;
    gameState.player2Score = 0;
    gameState.gameRunning = true;
    
    // Resetar posições dos jogadores
    player1.x = 100;
    player1.y = GAME_CONFIG.CANVAS_HEIGHT / 2;
    player2.x = GAME_CONFIG.CANVAS_WIDTH - 100;
    player2.y = GAME_CONFIG.CANVAS_HEIGHT / 2;
    
    resetBall();
    updateScore();
}

// Loop principal do jogo
function gameLoop() {
    // Limpar canvas
    ctx.clearRect(0, 0, GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);
    
    // Desenhar campo
    drawField();
    
    if (gameState.gameRunning) {
        // Atualizar jogadores
        updatePlayers();
        
        // Atualizar bola
        updateBall();
    }
    
    // Desenhar elementos
    drawPlayer(player1);
    drawPlayer(player2);
    drawBall();
    
    // Continuar o loop
    requestAnimationFrame(gameLoop);
}

// Inicializar o jogo
function initGame() {
    resetBall();
    updateScore();
    gameLoop();
}

// Iniciar o jogo quando a página carregar
window.addEventListener('load', initGame);

