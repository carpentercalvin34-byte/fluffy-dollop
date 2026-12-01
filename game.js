const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

const world = { width: 960, height: 540 };
const keys = {};
const stars = [
  { x: 145, y: 350, got: false },
  { x: 350, y: 260, got: false },
  { x: 555, y: 350, got: false },
  { x: 720, y: 210, got: false },
  { x: 875, y: 355, got: false },
  { x: 840, y: 90, got: false }
];

const platforms = [
  { x: 0, y: 480, w: 960, h: 60 },
  { x: 100, y: 390, w: 180, h: 24 },
  { x: 310, y: 300, w: 140, h: 24 },
  { x: 500, y: 390, w: 180, h: 24 },
  { x: 680, y: 250, w: 130, h: 24 },
  { x: 815, y: 395, w: 145, h: 24 },
  { x: 790, y: 125, w: 150, h: 24 }
];

const player = {
  x: 40, y: 420, w: 38, h: 48,
  vx: 0, vy: 0, speed: 4.2,
  jumpPower: 12.5, onGround: false,
  lives: 3, score: 0
};

const enemies = [
  { x: 520, y: 442, w: 38, h: 38, min: 500, max: 660, vx: 1.8 },
  { x: 700, y: 212, w: 38, h: 38, min: 680, max: 772, vx: 1.3 }
];

function resetPlayer() {
  player.x = 40;
  player.y = 420;
  player.vx = 0;
  player.vy = 0;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

function update() {
  const left = keys.ArrowLeft || keys.KeyA;
  const right = keys.ArrowRight || keys.KeyD;

  if (left) player.vx = -player.speed;
  else if (right) player.vx = player.speed;
  else player.vx *= 0.75;

  if ((keys.ArrowUp || keys.KeyW || keys.Space) && player.onGround) {
    player.vy = -player.jumpPower;
    player.onGround = false;
  }

  player.vy += 0.65;
  player.x += player.vx;
  player.y += player.vy;
  player.onGround = false;

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > world.width) player.x = world.width - player.w;

  for (const platform of platforms) {
    if (overlap(player, platform) && player.vy >= 0) {
      if (player.y + player.h - player.vy <= platform.y + 8) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  for (const enemy of enemies) {
    enemy.x += enemy.vx;
    if (enemy.x <= enemy.min || enemy.x + enemy.w >= enemy.max) enemy.vx *= -1;

    if (overlap(player, enemy)) {
      if (player.vy > 0 && player.y + player.h - player.vy <= enemy.y + 12) {
        enemy.x = enemy.min;
        player.vy = -9;
      } else {
        player.lives--;
        livesEl.textContent = player.lives;
        if (player.lives <= 0) {
          player.lives = 3;
          player.score = 0;
          stars.forEach(star => star.got = false);
          scoreEl.textContent = '0';
          livesEl.textContent = '3';
        }
        resetPlayer();
      }
    }
  }

  for (const star of stars) {
    const starBox = { x: star.x - 14, y: star.y - 14, w: 28, h: 28 };
    if (!star.got && overlap(player, starBox)) {
      star.got = true;
      player.score++;
      scoreEl.textContent = player.score;
      if (player.score === stars.length) {
        setTimeout(() => {
          alert('You collected every star! Adventure complete!');
          player.score = 0;
          stars.forEach(star => star.got = false);
          scoreEl.textContent = '0';
          resetPlayer();
        }, 50);
      }
    }
  }

  if (player.y > world.height + 50) {
    player.lives--;
    livesEl.textContent = player.lives;
    if (player.lives <= 0) {
      player.lives = 3;
      livesEl.textContent = '3';
    }
    resetPlayer();
  }
}

function drawStar(x, y, radius) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? radius : radius * .45;
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
}

function draw() {
  const gradient = ctx.createLinearGradient(0, 0, 0, world.height);
  gradient.addColorStop(0, '#5a9de8');
  gradient.addColorStop(1, '#d5efff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, world.width, world.height);

  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = .75;
  ctx.beginPath(); ctx.arc(820, 70, 42, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#4e2d1f';
  for (const platform of platforms) ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
  ctx.fillStyle = '#65bd55';
  for (const platform of platforms) ctx.fillRect(platform.x, platform.y, platform.w, 8);

  ctx.fillStyle = '#ffd447';
  ctx.shadowColor = '#ffb000';
  ctx.shadowBlur = 12;
  for (const star of stars) {
    if (!star.got) drawStar(star.x, star.y, 16);
  }
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#6f3dff';
  ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = '#fff';
  ctx.fillRect(player.x + 7, player.y + 8, 8, 8);
  ctx.fillRect(player.x + 23, player.y + 8, 8, 8);
  ctx.fillStyle = '#16163d';
  ctx.fillRect(player.x + 10, player.y + 10, 3, 5);
  ctx.fillRect(player.x + 26, player.y + 10, 3, 5);

  for (const enemy of enemies) {
    ctx.fillStyle = '#d84b52';
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y + enemy.h);
    ctx.lineTo(enemy.x + enemy.w / 2, enemy.y);
    ctx.lineTo(enemy.x + enemy.w, enemy.y + enemy.h);
    ctx.closePath();
    ctx.fill();
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(event.code)) event.preventDefault();
  keys[event.code] = true;
});
window.addEventListener('keyup', event => keys[event.code] = false);

function bindButton(id, code) {
  const button = document.getElementById(id);
  const press = event => { event.preventDefault(); keys[code] = true; };
  const release = event => { event.preventDefault(); keys[code] = false; };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
}

bindButton('left', 'ArrowLeft');
bindButton('right', 'ArrowRight');
bindButton('jump', 'ArrowUp');

loop();
