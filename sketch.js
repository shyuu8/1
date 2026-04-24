let shapes = [];
let bubbles = [];
let song;
let amplitude;
let points = [[-3, 5], [3, 7], [1, 5], [2, 4], [4, 3], [5, 2], [6, 2], [8, 4], [8, -1], [6, 0], [0, -3], [2, -6], [-2, -3], [-4, -2], [-5, -1], [-6, 1], [-6, 2]];
let fishPalette = ['#4f000b', '#720026', '#ce4257', '#ff7f51', '#ff9b54'];

function preload() {
  song = loadSound('midnight-quirk-255361.mp3');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  amplitude = new p5.Amplitude();

  // 初始化魚群
  for (let i = 0; i < 10; i++) {
    let shapeScale = random(10, 20);
    let currentPoints = points.map(p => [p[0] * shapeScale, p[1] * shapeScale]);
    let fishColorStr = random(fishPalette);

    shapes.push({
      x: random(0, windowWidth),
      y: random(0, windowHeight),
      dx: random(-3, 3),
      dy: random(-3, 3),
      color: color(fishColorStr),
      points: currentPoints
    });
  }

  // 初始化大泡泡
  for (let i = 0; i < 30; i++) {
    spawnBubble(i);
  }
}

// 產生或重置泡泡的函式
function spawnBubble(index) {
  bubbles[index] = {
    x: random(width),
    y: height + random(100, 500),
    size: random(30, 60), // 調大了泡泡尺寸
    speed: random(1, 3),
    opacity: random(100, 200),
    isPopping: false,      // 是否正在爆破
    popTimer: 0           // 爆破動畫計時器
  };
}

function draw() {
  background('#03045e');

  // 繪製與更新泡泡
  for (let i = 0; i < bubbles.length; i++) {
    let b = bubbles[i];

    if (!b.isPopping) {
      // 正常上升模式
      b.y -= b.speed;
      
      // 隨機爆破機制：高度越高，爆破機率微幅增加，或是單純隨機
      if (random(1) < 0.002 || b.y < -b.size) {
        b.isPopping = true;
      }

      push();
      translate(b.x, b.y);
      noFill();
      stroke(255, 255, 255, b.opacity);
      strokeWeight(2);
      circle(0, 0, b.size); // 泡泡本體
      
      fill(255, 255, 255, b.opacity + 50);
      noStroke();
      circle(-b.size * 0.25, -b.size * 0.25, b.size * 0.2); // 高光
      pop();

    } else {
      // 爆破動畫模式
      push();
      translate(b.x, b.y);
      stroke(255, 255, 255, b.opacity);
      strokeWeight(2);
      
      // 繪製 6 根向外散射的線條
      let numLines = 6;
      for (let j = 0; j < numLines; j++) {
        let angle = TWO_PI / numLines * j;
        let rStart = b.size * 0.4 + b.popTimer * 2;
        let rEnd = b.size * 0.6 + b.popTimer * 4;
        line(cos(angle) * rStart, sin(angle) * rStart, cos(angle) * rEnd, sin(angle) * rEnd);
      }
      pop();

      b.popTimer += 2; // 控制爆破速度
      
      // 動畫結束後重置泡泡
      if (b.popTimer > 20) {
        spawnBubble(i);
      }
    }
  }

  // 魚群邏輯 (保持不變)
  let level = 0;
  if (song.isLoaded()) {
    level = amplitude.getLevel();
  }
  let sizeFactor = map(level, 0, 1, 0.5, 2);

  for (let shape of shapes) {
    shape.x += shape.dx;
    shape.y += shape.dy;
    if (shape.x < 0 || shape.x > windowWidth) shape.dx *= -1;
    if (shape.y < 0 || shape.y > windowHeight) shape.dy *= -1;

    fill(shape.color);
    stroke(shape.color);
    push();
    translate(shape.x, shape.y);
    if (shape.dx > 0) scale(-1, 1);
    scale(sizeFactor);
    beginShape();
    for (let p of shape.points) vertex(p[0], p[1]);
    endShape(CLOSE);
    pop();
  }

  if (song.isLoaded() && !song.isPlaying()) {
    fill(255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(30);
    text('按一下', width / 2, height / 2);
  }
}

function mousePressed() {
  if (song.isLoaded()) {
    if (song.isPlaying()) song.pause();
    else song.loop();
  }
}