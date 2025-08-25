const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

const marioImg = document.getElementById("marioSprite");

// Player (Mario)
let player = {
  x: 50,
  y: 300,
  width: 40,
  height: 40,
  dy: 0,
  gravity: 0.5,
  jumpPower: -10,
  grounded: false
};

// Platform
let platform = {
  x: 0,
  y: 350,
  width: 800,
  height: 50,
  color: "#2d3436"
};

// Blocks
let blocks = [
  { x: 200, y: 250, type: "brick" },
  { x: 250, y: 250, type: "question", hasCoin: true },
  { x: 300, y: 250, type: "brick" }
];

// Coins
let coins = [];

// Score
let score = 0;

// Controls
let keys = {};
document.addEventListener("keydown", (e) => keys[e.code] = true);
document.addEventListener("keyup", (e) => keys[e.code] = false);

function update() {
  // Gravity
  player.dy += player.gravity;
  player.y += player.dy;

  // Jump
  if (keys["Space"] && player.grounded) {
    player.dy = player.jumpPower;
    player.grounded = false;
  }

  // Move left/right
  if (keys["ArrowRight"]) player.x += 4;
  if (keys["ArrowLeft"]) player.x -= 4;

  // Ground collision
  if (player.y + player.height >= platform.y) {
    player.y = platform.y - player.height;
    player.dy = 0;
    player.grounded = true;
  }

  // Block collisions
  blocks.forEach(block => {
    if (
      player.x < block.x + 40 &&
      player.x + player.width > block.x &&
      player.y < block.y + 40 &&
      player.y + player.height > block.y
    ) {
      // لو ماريو خبط البلوك من تحت
      if (player.dy < 0 && player.y < block.y + 40 && player.y > block.y + 30) {
        player.dy = 0;
        player.y = block.y + 40;

        if (block.type === "question" && block.hasCoin) {
          coins.push({ x: block.x, y: block.y - 30, collected: false });
          block.hasCoin = false; // الكوين اتاخد
        }
      } else {
        // لو واقف فوق البلوك
        if (player.dy >= 0) {
          player.y = block.y - player.height;
          player.dy = 0;
          player.grounded = true;
        }
      }
    }
  });

  // Collect coins
  coins.forEach(coin => {
    if (
      !coin.collected &&
      player.x < coin.x + 20 &&
      player.x + player.width > coin.x &&
      player.y < coin.y + 20 &&
      player.y + player.height > coin.y
    ) {
      coin.collected = true;
      score += 10;
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw platform
  ctx.fillStyle = platform.color;
  ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

  // Draw blocks
  blocks.forEach(block => {
    ctx.fillStyle = (block.type === "brick") ? "#a0522d" : "#f1c40f";
    ctx.fillRect(block.x, block.y, 40, 40);

    if (block.type === "question" && block.hasCoin) {
      ctx.fillStyle = "#000";
      ctx.font = "20px Arial";
      ctx.fillText("?", block.x + 12, block.y + 25);
    }
  });

  // Draw coins
  coins.forEach(coin => {
    if (!coin.collected) {
      ctx.beginPath();
      ctx.arc(coin.x + 10, coin.y + 10, 10, 0, Math.PI * 2);
      ctx.fillStyle = "gold";
      ctx.fill();
      ctx.closePath();
    }
  });

  // Draw Mario sprite
  ctx.drawImage(marioImg, player.x, player.y, player.width, player.height);

  // Draw score
  ctx.fillStyle = "#000";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 20, 30);
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();