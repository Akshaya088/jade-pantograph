import { drawBackground } from "./background.js";

const X = (x, width) => x * width / 1200;
const Y = (y, height) => y * height / 700;
const U = (width, height) => Math.min(width / 1200, height / 700);

function path(ctx, points, width, height, fill, stroke = null) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(X(x, width), Y(y, height));
    else ctx.lineTo(X(x, width), Y(y, height));
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, U(width, height));
    ctx.stroke();
  }
}

function drawPagoda(ctx, x, y, size, width, height) {
  const u = U(width, height) * size;
  const sx = X(x, width);
  const sy = Y(y, height);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(u, u);
  ctx.fillStyle = "#344d3c";
  ctx.fillRect(-28, -5, 56, 48);
  ctx.fillStyle = "#c29c5c";
  ctx.fillRect(-31, 7, 62, 4);
  for (let tier = 0; tier < 3; tier += 1) {
    const top = -8 - tier * 24;
    const half = 44 - tier * 8;
    ctx.fillStyle = tier === 1 ? "#274537" : "#1d3b30";
    ctx.beginPath();
    ctx.moveTo(-half, top);
    ctx.lineTo(0, top - 18);
    ctx.lineTo(half, top);
    ctx.lineTo(half + 10, top + 5);
    ctx.lineTo(0, top - 8);
    ctx.lineTo(-half - 10, top + 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 183, 111, .72)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e7c879";
    ctx.fillRect(-2, top - 23, 4, 7);
  }
  ctx.fillStyle = "rgba(238, 193, 111, .8)";
  ctx.fillRect(-4, 16, 8, 15);
  ctx.restore();
}

function drawImperialHall(ctx, x, y, size, width, height) {
  const u = U(width, height) * size;
  ctx.save();
  ctx.translate(X(x, width), Y(y, height));
  ctx.scale(u, u);

  ctx.fillStyle = "#344c3a";
  ctx.fillRect(-83, -83, 166, 83);
  ctx.fillStyle = "#b49a62";
  ctx.fillRect(-88, -87, 176, 5);
  ctx.fillStyle = "#172f27";
  ctx.fillRect(-21, -54, 42, 54);
  ctx.fillStyle = "rgba(242, 198, 111, .86)";
  ctx.fillRect(-3, -39, 6, 39);

  for (const columnX of [-66, -43, 43, 66]) {
    ctx.fillStyle = "#b68f54";
    ctx.fillRect(columnX - 3, -75, 6, 75);
    ctx.fillStyle = "#273c30";
    ctx.fillRect(columnX - 11, -63, 16, 23);
  }

  ctx.fillStyle = "#1c3c30";
  ctx.beginPath();
  ctx.moveTo(-143, -84);
  ctx.lineTo(-108, -112);
  ctx.lineTo(-25, -146);
  ctx.lineTo(0, -160);
  ctx.lineTo(25, -146);
  ctx.lineTo(108, -112);
  ctx.lineTo(143, -84);
  ctx.lineTo(121, -78);
  ctx.lineTo(0, -116);
  ctx.lineTo(-121, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d2ae69";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#294b39";
  ctx.beginPath();
  ctx.moveTo(-98, -112);
  ctx.lineTo(-70, -136);
  ctx.lineTo(0, -165);
  ctx.lineTo(70, -136);
  ctx.lineTo(98, -112);
  ctx.lineTo(77, -108);
  ctx.lineTo(0, -138);
  ctx.lineTo(-77, -108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(229, 198, 132, .76)";
  ctx.stroke();
  ctx.fillStyle = "#e7c879";
  ctx.fillRect(-2, -174, 4, 12);
  ctx.restore();
}

function drawAncientWall(ctx, width, height) {
  const u = U(width, height);
  const wallTop = Y(348, height);
  const wallBottom = Y(394, height);
  ctx.save();
  ctx.fillStyle = "#66745a";
  ctx.fillRect(0, wallTop, width, wallBottom - wallTop);
  ctx.fillStyle = "rgba(225, 194, 130, .72)";
  ctx.fillRect(0, wallTop, width, Math.max(1, u * 2));
  ctx.fillStyle = "#7c8060";
  for (let x = 0; x < 1200; x += 78) {
    ctx.fillRect(X(x + 10, width), wallTop - 9 * u, 36 * u, 10 * u);
    ctx.fillRect(X(x + 4, width), wallTop + 18 * u, 2 * u, 19 * u);
  }
  ctx.strokeStyle = "rgba(50, 67, 48, .42)";
  ctx.lineWidth = Math.max(1, u);
  for (let x = 32; x < 1200; x += 78) {
    ctx.beginPath();
    ctx.moveTo(X(x, width), wallTop + 5 * u);
    ctx.lineTo(X(x, width), wallBottom - 2 * u);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPine(ctx, x, y, size, width, height, color = "#214b39") {
  const u = U(width, height) * size;
  ctx.save();
  ctx.translate(X(x, width), Y(y, height));
  ctx.scale(u, u);
  ctx.fillStyle = "#594b34";
  ctx.fillRect(-4, -26, 8, 35);
  ctx.fillStyle = color;
  for (let tier = 0; tier < 4; tier += 1) {
    const top = -68 + tier * 15;
    const spread = 26 + tier * 5;
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(spread, top + 31);
    ctx.lineTo(-spread, top + 31);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawBamboo(ctx, x, y, size, width, height, elapsed) {
  const u = U(width, height) * size;
  ctx.save();
  ctx.translate(X(x, width), Y(y, height));
  ctx.scale(u, u);
  for (let stalk = 0; stalk < 5; stalk += 1) {
    const sway = Math.sin(elapsed * .6 + stalk) * 3;
    const base = (stalk - 2) * 8;
    ctx.strokeStyle = stalk % 2 ? "#527a4c" : "#668c53";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(base, 0);
    ctx.quadraticCurveTo(base + sway, -45, base + sway * 1.4, -116 - (stalk % 2) * 14);
    ctx.stroke();
    for (let node = 1; node < 5; node += 1) {
      ctx.fillStyle = "#d0bb6d";
      ctx.fillRect(base + sway * node * .25 - 2, -node * 23, 5, 2);
    }
    for (let leaf = 0; leaf < 3; leaf += 1) {
      const leafY = -49 - leaf * 19;
      ctx.fillStyle = leaf % 2 ? "#71965b" : "#507a4b";
      ctx.beginPath();
      ctx.ellipse(base + sway + (leaf - 1) * 12, leafY, 15, 3.5, (leaf - 1) * -.23, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawLantern(ctx, x, y, size, width, height, elapsed) {
  const u = U(width, height) * size;
  ctx.save();
  ctx.translate(X(x, width), Y(y, height));
  ctx.scale(u, u);
  ctx.strokeStyle = "#493e2b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -39);
  ctx.lineTo(0, -30);
  ctx.stroke();
  ctx.fillStyle = "#b68c49";
  ctx.fillRect(-11, -30, 22, 4);
  ctx.fillStyle = "#742f24";
  ctx.fillRect(-8, -26, 16, 19);
  ctx.fillStyle = "#d7a24e";
  ctx.fillRect(-11, -28, 22, 3);
  ctx.fillRect(-11, -8, 22, 3);
  ctx.fillStyle = `rgba(255, 211, 120, ${.26 + Math.sin(elapsed * 2 + x) * .05})`;
  ctx.beginPath();
  ctx.arc(0, -17, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d5ad68";
  ctx.fillRect(-1, -5, 2, 9);
  ctx.restore();
}

function drawTree(ctx, x, y, size, width, height) {
  const u = U(width, height) * size;
  ctx.save();
  ctx.translate(X(x, width), Y(y, height));
  ctx.scale(u, u);
  ctx.fillStyle = "#604d37";
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(-1, -69);
  ctx.lineTo(4, -87);
  ctx.lineTo(8, -40);
  ctx.lineTo(17, -63);
  ctx.lineTo(9, -28);
  ctx.lineTo(13, 0);
  ctx.closePath();
  ctx.fill();
  [[-12, -77, 26], [13, -60, 23], [-1, -98, 21], [20, -84, 16], [-23, -59, 18]].forEach(([cx, cy, r], i) => {
    ctx.fillStyle = ["#557b4c", "#6f8e51", "#769254", "#456b48", "#668a4e"][i];
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawTerraces(ctx, width, height) {
  const gold = "rgba(219, 185, 112, .64)";
  path(ctx, [[0, 424], [196, 393], [1000, 393], [1200, 426], [1200, 700], [0, 700]], "#314c3b");
  path(ctx, [[0, 447], [180, 415], [1020, 415], [1200, 449]], "#71815b", gold);
  path(ctx, [[118, 489], [292, 446], [900, 446], [1082, 490], [1054, 565], [145, 565]], "#8b8061", gold);
  path(ctx, [[158, 488], [310, 457], [885, 457], [1045, 489], [1025, 526], [176, 526]], "#9a906d", "rgba(238, 210, 146, .55)");
  path(ctx, [[205, 530], [995, 530], [1084, 700], [118, 700]], "#6f735b");
  path(ctx, [[420, 468], [780, 468], [856, 700], [344, 700]], "#b3a17a", "rgba(242, 219, 163, .8)");
  path(ctx, [[465, 478], [735, 478], [797, 700], [404, 700]], "#777b63", "rgba(78, 89, 65, .75)");

  ctx.save();
  ctx.strokeStyle = "rgba(240, 221, 172, .25)";
  ctx.lineWidth = Math.max(1, U(width, height));
  for (let step = 0; step < 6; step += 1) {
    const y = 486 + step * 36;
    ctx.beginPath();
    ctx.moveTo(X(415 - step * 10, width), Y(y, height));
    ctx.lineTo(X(785 + step * 10, width), Y(y, height));
    ctx.stroke();
  }
  ctx.restore();
}

function drawWorkPad(ctx, x, y, label, width, height, elapsed, index) {
  const sx = X(x, width);
  const sy = Y(y, height);
  const u = U(width, height);
  ctx.save();
  ctx.fillStyle = "#536957";
  ctx.strokeStyle = "rgba(220, 190, 126, .68)";
  ctx.lineWidth = Math.max(1, u);
  ctx.beginPath();
  ctx.ellipse(sx, sy, 76 * u, 22 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#6b8067";
  ctx.beginPath();
  ctx.ellipse(sx, sy - 4 * u, 69 * u, 17 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.setLineDash([4 * u, 5 * u]);
  ctx.strokeStyle = `rgba(226, 195, 126, ${.35 + Math.sin(elapsed * 1.3 + index) * .08})`;
  ctx.beginPath();
  ctx.ellipse(sx, sy - 4 * u, 42 * u, 9 * u, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(246, 225, 177, .72)";
  ctx.font = `${Math.max(7, 9 * u)}px 'DM Mono', Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.fillText(label, sx, sy + 3 * u);
  ctx.restore();
}

function drawPond(ctx, x, y, radius, width, height, elapsed) {
  const sx = X(x, width);
  const sy = Y(y, height);
  const rx = radius * width / 1200;
  const ry = radius * height / 700 * .56;
  ctx.save();
  ctx.fillStyle = "#52654f";
  ctx.beginPath();
  ctx.ellipse(sx, sy, rx + 7 * U(width, height), ry + 5 * U(width, height), 0, 0, Math.PI * 2);
  ctx.fill();
  const water = ctx.createLinearGradient(sx - rx, sy, sx + rx, sy);
  water.addColorStop(0, "#477b70");
  water.addColorStop(.5, "#83a895");
  water.addColorStop(1, "#3b6d62");
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = "rgba(227, 234, 187, .5)";
  ctx.lineWidth = Math.max(1, U(width, height));
  for (let ripple = 0; ripple < 4; ripple += 1) {
    const offset = (elapsed * 10 + ripple * 22) % (rx * 1.4);
    ctx.beginPath();
    ctx.ellipse(sx + Math.sin(elapsed + ripple) * 5 * U(width, height), sy + (ripple - 1.5) * 5 * U(width, height), offset, Math.max(1, offset * .22), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawFountain(ctx, x, y, width, height, elapsed) {
  const sx = X(x, width);
  const sy = Y(y, height);
  const u = U(width, height);
  ctx.save();
  ctx.fillStyle = "#b6a579";
  ctx.strokeStyle = "#dfc68e";
  ctx.lineWidth = Math.max(1, u);
  ctx.beginPath();
  ctx.ellipse(sx, sy, 47 * u, 13 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#659082";
  ctx.beginPath();
  ctx.ellipse(sx, sy - 3 * u, 35 * u, 8 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#baa879";
  ctx.fillRect(sx - 5 * u, sy - 35 * u, 10 * u, 34 * u);
  ctx.beginPath();
  ctx.ellipse(sx, sy - 35 * u, 13 * u, 5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let stream = -1; stream <= 1; stream += 1) {
    const rise = 24 + Math.sin(elapsed * 2 + stream) * 4;
    ctx.strokeStyle = "rgba(213, 239, 220, .8)";
    ctx.lineWidth = Math.max(1, 1.5 * u);
    ctx.beginPath();
    ctx.moveTo(sx, sy - 36 * u);
    ctx.quadraticCurveTo(sx + stream * 20 * u, sy - rise * u, sx + stream * 28 * u, sy - 4 * u);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrystal(ctx, x, y, width, height, elapsed, index) {
  const sx = X(x, width);
  const sy = Y(y, height);
  const u = U(width, height);
  const glow = .14 + (Math.sin(elapsed * 1.5 + index) + 1) * .1;
  const aura = ctx.createRadialGradient(sx, sy, 0, sx, sy, 28 * u);
  aura.addColorStop(0, `rgba(144, 230, 190, ${glow})`);
  aura.addColorStop(1, "rgba(144, 230, 190, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(sx, sy, 28 * u, 0, Math.PI * 2);
  ctx.fill();
  path(ctx, [[x - 7, y + 9], [x - 5, y - 7], [x, y - 20], [x + 7, y - 6], [x + 8, y + 9]], width, height, "#a9e3b2", "#e0f6c6");
}

function drawParticles(ctx, width, height, elapsed) {
  const u = U(width, height);
  ctx.save();
  for (let i = 0; i < 36; i += 1) {
    const x = (i * 197 + Math.sin(elapsed * .18 + i * 2) * 22 + elapsed * (2 + i % 3)) % 1200;
    const y = 220 + ((i * 83 + Math.sin(elapsed * .42 + i) * 15) % 440);
    const alpha = .2 + (Math.sin(elapsed * 1.4 + i * 4) + 1) * .22;
    ctx.fillStyle = `rgba(255, 218, 139, ${alpha})`;
    ctx.beginPath();
    ctx.arc(X(x, width), Y(y, height), (i % 3 ? 1.2 : 1.8) * u, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let leaf = 0; leaf < 9; leaf += 1) {
    const x = (leaf * 163 + elapsed * (6 + leaf % 4)) % 1200;
    const y = 290 + ((leaf * 71 + elapsed * (5 + leaf % 3)) % 320);
    ctx.save();
    ctx.translate(X(x, width), Y(y, height));
    ctx.rotate(Math.sin(elapsed + leaf) * .8);
    ctx.fillStyle = `rgba(178, 179, 100, ${.5 + Math.sin(elapsed + leaf) * .16})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 * u, 2 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (let gem = 0; gem < 7; gem += 1) {
    const x = 170 + (gem * 179 + Math.sin(elapsed * .34 + gem * 1.7) * 24 + elapsed * (2 + gem % 2)) % 850;
    const y = 206 + (gem * 47 + Math.sin(elapsed * .5 + gem) * 12) % 178;
    const size = (3 + gem % 3) * u;
    ctx.save();
    ctx.translate(X(x, width), Y(y, height));
    ctx.rotate(elapsed * .25 + gem);
    ctx.globalAlpha = .45 + (Math.sin(elapsed + gem) + 1) * .18;
    ctx.fillStyle = gem % 2 ? "#96c99c" : "#c2dfa6";
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * .68, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * .68, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(231, 238, 184, .72)";
    ctx.lineWidth = Math.max(.6, u);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawStoneDust(ctx, width, height, elapsed) {
  const u = U(width, height);
  ctx.save();
  for (let mote = 0; mote < 24; mote += 1) {
    const x = (mote * 149 + Math.sin(elapsed * .22 + mote) * 18 + elapsed * (1.2 + mote % 3)) % 1200;
    const y = 310 + ((mote * 67 + elapsed * (1.5 + mote % 2)) % 340);
    const alpha = .12 + (Math.sin(elapsed * .8 + mote * 1.7) + 1) * .07;
    ctx.fillStyle = `rgba(211, 207, 183, ${alpha})`;
    ctx.beginPath();
    ctx.arc(X(x, width), Y(y, height), (mote % 3 ? 1 : 1.5) * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export class ImperialGarden {
  draw(ctx, width, height, elapsed) {
    drawBackground(ctx, width, height, elapsed);
    drawAncientWall(ctx, width, height);
    drawImperialHall(ctx, 600, 424, 1, width, height);
    drawPagoda(ctx, 80, 383, .75, width, height);
    drawPagoda(ctx, 1090, 379, .8, width, height);
    drawTerraces(ctx, width, height);

    drawPine(ctx, 34, 442, 1, width, height, "#315d43");
    drawPine(ctx, 1152, 445, 1.05, width, height, "#315d43");
    drawTree(ctx, 145, 478, .85, width, height);
    drawTree(ctx, 1047, 480, .8, width, height);
    drawBamboo(ctx, 245, 461, .9, width, height, elapsed);
    drawBamboo(ctx, 954, 463, .9, width, height, elapsed + 1);
    drawBamboo(ctx, 345, 445, .52, width, height, elapsed + 3);

    drawPond(ctx, 254, 563, 104, width, height, elapsed);
    drawFountain(ctx, 895, 494, width, height, elapsed);
    drawLantern(ctx, 142, 515, .9, width, height, elapsed);
    drawLantern(ctx, 1060, 516, .9, width, height, elapsed + 1.5);
    drawLantern(ctx, 354, 550, .6, width, height, elapsed + 2);

    drawWorkPad(ctx, 481, 505, "PANTOGRAPH", width, height, elapsed, 0);
    drawWorkPad(ctx, 716, 497, "BLUEPRINT", width, height, elapsed, 1);
    drawWorkPad(ctx, 600, 627, "BRIDGE SITE", width, height, elapsed, 2);
    drawCrystal(ctx, 408, 458, width, height, elapsed, 0);
    drawCrystal(ctx, 801, 451, width, height, elapsed, 1);

    ctx.save();
    ctx.strokeStyle = "rgba(213, 193, 140, .54)";
    ctx.lineWidth = Math.max(1, U(width, height));
    ctx.beginPath();
    ctx.moveTo(X(0, width), Y(416, height));
    ctx.lineTo(X(1200, width), Y(416, height));
    ctx.stroke();
    for (let flower = 0; flower < 24; flower += 1) {
      const x = 28 + (flower * 53) % 1140;
      const y = 651 + (flower % 3) * 12;
      const radius = 2.4 * U(width, height);
      ctx.fillStyle = ["#e6c77e", "#d89485", "#ecdfb0"][flower % 3];
      ctx.beginPath();
      ctx.arc(X(x, width), Y(y, height), radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawParticles(ctx, width, height, elapsed);
  }
}

function drawCrystalPillar(ctx, x, baseY, width, height, elapsed, index) {
  const u = U(width, height);
  const sx = X(x, width);
  const sy = Y(baseY, height);
  const pillarWidth = 31 * u;
  const pillarHeight = (104 + index % 2 * 24) * u;
  const shimmer = .52 + Math.sin(elapsed * 1.8 + index) * .08;
  const glow = ctx.createRadialGradient(sx, sy - pillarHeight * .55, 0, sx, sy - pillarHeight * .55, pillarWidth * 2.8);
  glow.addColorStop(0, `rgba(132, 235, 220, ${.22 + shimmer * .12})`);
  glow.addColorStop(1, "rgba(132, 235, 220, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy - pillarHeight * .55, pillarWidth * 2.8, 0, Math.PI * 2);
  ctx.fill();

  const crystal = ctx.createLinearGradient(sx - pillarWidth, sy - pillarHeight, sx + pillarWidth, sy);
  crystal.addColorStop(0, "#56a99c");
  crystal.addColorStop(.38, "#b8efd5");
  crystal.addColorStop(.68, "#4e9e9a");
  crystal.addColorStop(1, "#245f57");
  ctx.fillStyle = crystal;
  ctx.strokeStyle = `rgba(215, 250, 222, ${shimmer})`;
  ctx.lineWidth = Math.max(1, u);
  ctx.beginPath();
  ctx.moveTo(sx, sy - pillarHeight);
  ctx.lineTo(sx + pillarWidth, sy - pillarHeight * .78);
  ctx.lineTo(sx + pillarWidth * .72, sy - pillarHeight * .08);
  ctx.lineTo(sx, sy);
  ctx.lineTo(sx - pillarWidth * .68, sy - pillarHeight * .11);
  ctx.lineTo(sx - pillarWidth, sy - pillarHeight * .79);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(236, 255, 220, .66)";
  ctx.beginPath();
  ctx.moveTo(sx, sy - pillarHeight * .94);
  ctx.lineTo(sx - pillarWidth * .1, sy - pillarHeight * .12);
  ctx.moveTo(sx, sy - pillarHeight * .94);
  ctx.lineTo(sx + pillarWidth * .55, sy - pillarHeight * .78);
  ctx.stroke();
}

function drawCrystalWaterfall(ctx, x, topY, width, height, elapsed, index) {
  const sx = X(x, width);
  const top = Y(topY, height);
  const u = U(width, height);
  const fallWidth = 54 * u;
  const fallHeight = Y(391, height) - top;
  const water = ctx.createLinearGradient(sx - fallWidth, top, sx + fallWidth, top);
  water.addColorStop(0, "rgba(73, 158, 158, .08)");
  water.addColorStop(.5, "rgba(159, 236, 222, .58)");
  water.addColorStop(1, "rgba(73, 158, 158, .08)");
  ctx.fillStyle = water;
  ctx.fillRect(sx - fallWidth * .5, top, fallWidth, fallHeight);

  ctx.save();
  ctx.beginPath();
  ctx.rect(sx - fallWidth * .5, top, fallWidth, fallHeight);
  ctx.clip();
  for (let stream = 0; stream < 7; stream += 1) {
    const streamX = sx - fallWidth * .42 + stream * fallWidth * .14;
    const offset = (elapsed * (27 + stream % 3 * 7) + stream * 13 + index * 19) % (fallHeight + 20);
    ctx.strokeStyle = stream % 2 ? "rgba(221, 255, 236, .62)" : "rgba(118, 209, 198, .58)";
    ctx.lineWidth = Math.max(1, (stream % 2 ? 1 : 2) * u);
    ctx.beginPath();
    ctx.moveTo(streamX, top + offset - 20 * u);
    ctx.lineTo(streamX + Math.sin(elapsed * 2 + stream) * 2 * u, top + offset + 8 * u);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = "rgba(132, 213, 196, .48)";
  ctx.beginPath();
  ctx.ellipse(sx, Y(394, height), fallWidth * .8, 8 * u, 0, 0, Math.PI * 2);
  ctx.fill();
}

export class CrystalCourtyard {
  draw(ctx, width, height, elapsed) {
    drawBackground(ctx, width, height, elapsed);
    ctx.save();
    ctx.fillStyle = "rgba(68, 128, 132, .18)";
    ctx.fillRect(0, 0, width, height * .58);
    ctx.restore();

    drawAncientWall(ctx, width, height);
    drawImperialHall(ctx, 600, 417, .92, width, height);
    drawCrystalWaterfall(ctx, 225, 251, width, height, elapsed, 0);
    drawCrystalWaterfall(ctx, 980, 230, width, height, elapsed, 1);
    drawCrystalPillar(ctx, 87, 452, width, height, elapsed, 0);
    drawCrystalPillar(ctx, 1112, 447, width, height, elapsed, 1);
    drawCrystalPillar(ctx, 319, 438, width, height, elapsed, 2);
    drawCrystalPillar(ctx, 886, 438, width, height, elapsed, 3);

    path(ctx, [[0, 426], [190, 397], [1010, 397], [1200, 427], [1200, 700], [0, 700]], "#314d48");
    path(ctx, [[0, 448], [176, 416], [1024, 416], [1200, 450], [1200, 493], [0, 493]], "#819088", "rgba(209, 219, 184, .54)");
    path(ctx, [[160, 513], [284, 474], [916, 474], [1042, 513], [1024, 565], [176, 565]], "#8a927d", "rgba(224, 204, 148, .74)");
    path(ctx, [[205, 530], [995, 530], [1084, 700], [118, 700]], "#617a70", "rgba(181, 203, 172, .3)");

    const u = U(width, height);
    ctx.save();
    for (let step = 0; step < 7; step += 1) {
      const y = Y(523 + step * 25, height);
      ctx.strokeStyle = step % 2 ? "rgba(203, 226, 201, .19)" : "rgba(232, 210, 156, .24)";
      ctx.lineWidth = Math.max(1, u);
      ctx.beginPath();
      ctx.moveTo(X(370 - step * 10, width), y);
      ctx.lineTo(X(830 + step * 10, width), y);
      ctx.stroke();
    }
    ctx.restore();

    drawLantern(ctx, 150, 495, .78, width, height, elapsed);
    drawLantern(ctx, 1050, 495, .78, width, height, elapsed + 1.5);
    drawLantern(ctx, 375, 583, .56, width, height, elapsed + 2.4);
    drawFountain(ctx, 600, 604, width, height, elapsed);
    drawParticles(ctx, width, height, elapsed + 4);
  }
}

function drawTerracePillar(ctx, x, baseY, size, width, height) {
  const u = U(width, height) * size;
  ctx.save();
  ctx.translate(X(x, width), Y(baseY, height));
  ctx.scale(u, u);
  ctx.fillStyle = "#34453a";
  ctx.fillRect(-21, -126, 42, 126);
  ctx.fillStyle = "#8f815e";
  ctx.fillRect(-29, -131, 58, 9);
  ctx.fillRect(-25, -10, 50, 11);
  ctx.fillStyle = "#5f765c";
  ctx.fillRect(-14, -119, 5, 107);
  ctx.fillRect(9, -119, 5, 107);
  ctx.fillStyle = "#bd9b5b";
  ctx.fillRect(-24, -120, 48, 4);
  ctx.fillRect(-24, -30, 48, 4);
  ctx.fillStyle = "#263a30";
  ctx.beginPath();
  ctx.moveTo(-35, -131);
  ctx.lineTo(-28, -144);
  ctx.lineTo(28, -144);
  ctx.lineTo(35, -131);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(227, 199, 133, .78)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawWaterChannel(ctx, x, y, width, height, elapsed) {
  const left = X(x, width);
  const top = Y(y, height);
  const channelWidth = X(845, width);
  const channelHeight = Y(58, height);
  const water = ctx.createLinearGradient(left, top, left, top + channelHeight);
  water.addColorStop(0, "#75aa98");
  water.addColorStop(.4, "#3c817b");
  water.addColorStop(1, "#244e4b");
  ctx.save();
  ctx.fillStyle = "#8d805e";
  ctx.strokeStyle = "rgba(233, 206, 145, .82)";
  ctx.lineWidth = Math.max(1, U(width, height));
  ctx.beginPath();
  ctx.roundRect(left - 8 * U(width, height), top - 4 * U(width, height), channelWidth + 16 * U(width, height), channelHeight + 13 * U(width, height), 8 * U(width, height));
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.roundRect(left, top, channelWidth, channelHeight, 5 * U(width, height));
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(left, top, channelWidth, channelHeight, 5 * U(width, height));
  ctx.clip();
  for (let ripple = 0; ripple < 7; ripple += 1) {
    const progress = (elapsed * (32 + ripple * 3) + ripple * 131) % (channelWidth + 40);
    ctx.strokeStyle = `rgba(208, 247, 215, ${.24 + ripple % 3 * .08})`;
    ctx.lineWidth = Math.max(1, U(width, height));
    ctx.beginPath();
    ctx.moveTo(left + progress - 20, top + channelHeight * (.2 + ripple % 4 * .2));
    ctx.lineTo(left + progress + 12, top + channelHeight * (.2 + ripple % 4 * .2));
    ctx.stroke();
  }
  ctx.restore();
}

function drawJadeBridge(ctx, width, height, elapsed) {
  const u = U(width, height);
  const glow = .48 + Math.sin(elapsed * 2) * .06;
  ctx.save();
  ctx.shadowColor = "#79d6aa";
  ctx.shadowBlur = 12 * u;
  ctx.strokeStyle = `rgba(91, 174, 127, ${glow})`;
  ctx.lineWidth = 18 * u;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(X(374, width), Y(575, height));
  ctx.quadraticCurveTo(X(600, width), Y(495, height), X(826, width), Y(575, height));
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(223, 195, 126, .9)";
  ctx.lineWidth = 2 * u;
  ctx.beginPath();
  ctx.moveTo(X(374, width), Y(575, height));
  ctx.quadraticCurveTo(X(600, width), Y(495, height), X(826, width), Y(575, height));
  ctx.stroke();
  for (let stone = 0; stone < 9; stone += 1) {
    const x = 398 + stone * 50;
    const y = 556 - Math.sin(stone / 8 * Math.PI) * 55;
    ctx.fillStyle = stone % 2 ? "#4c8c68" : "#6eaa7a";
    ctx.fillRect(X(x, width), Y(y, height), 4 * u, 14 * u);
  }
  ctx.restore();
}

export class ImperialTerrace {
  draw(ctx, width, height, elapsed) {
    drawBackground(ctx, width, height, elapsed);
    ctx.save();
    ctx.fillStyle = "rgba(140, 115, 67, .1)";
    ctx.fillRect(0, 0, width, height * .48);
    ctx.restore();

    drawAncientWall(ctx, width, height);
    drawCrystalWaterfall(ctx, 178, 226, width, height, elapsed, 2);
    drawCrystalWaterfall(ctx, 1022, 218, width, height, elapsed + 1.2, 3);
    drawImperialHall(ctx, 600, 430, 1.18, width, height);

    path(ctx, [[0, 425], [156, 397], [1044, 397], [1200, 425], [1200, 700], [0, 700]], "#314d3d", "rgba(226, 195, 127, .62)");
    path(ctx, [[0, 450], [184, 418], [1016, 418], [1200, 450], [1200, 493], [0, 493]], "#727e5e", "rgba(225, 199, 139, .74)");
    path(ctx, [[92, 509], [238, 470], [962, 470], [1108, 509], [1087, 574], [113, 574]], "#887b5a", "rgba(231, 205, 143, .82)");
    path(ctx, [[154, 528], [1046, 528], [1127, 700], [73, 700]], "#596f52", "rgba(201, 188, 135, .4)");
    path(ctx, [[420, 596], [780, 596], [852, 700], [348, 700]], "#958563", "rgba(236, 208, 146, .72)");
    drawWaterChannel(ctx, 178, 448, width, height, elapsed);
    drawJadeBridge(ctx, width, height, elapsed);

    drawTerracePillar(ctx, 164, 512, .92, width, height);
    drawTerracePillar(ctx, 330, 494, .7, width, height);
    drawTerracePillar(ctx, 870, 494, .7, width, height);
    drawTerracePillar(ctx, 1036, 512, .92, width, height);
    drawBamboo(ctx, 65, 482, .76, width, height, elapsed + .4);
    drawBamboo(ctx, 1138, 478, .78, width, height, elapsed + 1.7);
    drawBamboo(ctx, 266, 482, .48, width, height, elapsed + 3.2);
    drawLantern(ctx, 248, 506, .8, width, height, elapsed);
    drawLantern(ctx, 952, 506, .8, width, height, elapsed + 1.3);
    drawLantern(ctx, 590, 447, .62, width, height, elapsed + 2.2);
    drawFountain(ctx, 600, 654, width, height, elapsed);

    ctx.save();
    ctx.strokeStyle = "rgba(238, 207, 142, .36)";
    ctx.lineWidth = Math.max(1, U(width, height));
    for (let step = 0; step < 5; step += 1) {
      const y = 588 + step * 23;
      ctx.beginPath();
      ctx.moveTo(X(340 - step * 14, width), Y(y, height));
      ctx.lineTo(X(860 + step * 14, width), Y(y, height));
      ctx.stroke();
    }
    ctx.restore();
    drawParticles(ctx, width, height, elapsed + 8);
  }
}

function drawHallGear(ctx, x, y, radius, width, height, elapsed) {
  const u = U(width, height);
  ctx.save();
  ctx.translate(X(x, width), Y(y, height));
  ctx.scale(u, u);
  ctx.rotate(elapsed * .18);
  ctx.strokeStyle = "rgba(186, 168, 112, .62)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(91, 151, 114, .75)";
  ctx.lineWidth = 3;
  for (let tooth = 0; tooth < 12; tooth += 1) {
    const angle = tooth * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * (radius - 6), Math.sin(angle) * (radius - 6));
    ctx.lineTo(Math.cos(angle) * (radius + 7), Math.sin(angle) * (radius + 7));
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(221, 193, 128, .62)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * .55, 0, Math.PI * 2);
  ctx.moveTo(-radius * .38, 0);
  ctx.lineTo(radius * .38, 0);
  ctx.moveTo(0, -radius * .38);
  ctx.lineTo(0, radius * .38);
  ctx.stroke();
  ctx.fillStyle = "#70917a";
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export class CrackingStoneHall {
  draw(ctx, width, height, elapsed) {
    drawBackground(ctx, width, height, elapsed);
    const u = U(width, height);
    const darkness = ctx.createLinearGradient(0, 0, 0, height);
    darkness.addColorStop(0, "rgba(4, 10, 9, .74)");
    darkness.addColorStop(.58, "rgba(7, 13, 12, .48)");
    darkness.addColorStop(1, "rgba(3, 8, 7, .72)");
    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const torchLight = ctx.createRadialGradient(width * .5, height * .37, 2 * u, width * .5, height * .37, width * .52);
    torchLight.addColorStop(0, "rgba(201, 168, 104, .12)");
    torchLight.addColorStop(1, "rgba(201, 168, 104, 0)");
    ctx.fillStyle = torchLight;
    ctx.fillRect(0, 0, width, height * .82);
    ctx.restore();

    drawAncientWall(ctx, width, height);
    ctx.fillStyle = "rgba(12, 19, 17, .72)";
    ctx.fillRect(0, Y(351, height), width, Y(43, height));

    path(ctx, [[0, 411], [142, 384], [1058, 384], [1200, 411], [1200, 700], [0, 700]], width, height, "#293731", "rgba(176, 163, 126, .62)");
    path(ctx, [[0, 455], [172, 423], [1028, 423], [1200, 455], [1200, 512], [0, 512]], width, height, "#4b5148", "rgba(195, 176, 130, .76)");
    path(ctx, [[82, 514], [244, 479], [956, 479], [1118, 514], [1092, 584], [108, 584]], width, height, "#615e50", "rgba(202, 182, 136, .72)");
    path(ctx, [[149, 548], [1051, 548], [1131, 700], [69, 700]], width, height, "#39453d", "rgba(142, 166, 133, .48)");
    path(ctx, [[423, 591], [777, 591], [847, 700], [353, 700]], width, height, "#68604d", "rgba(213, 192, 145, .72)");

    ctx.save();
    ctx.strokeStyle = "rgba(20, 26, 24, .9)";
    ctx.lineWidth = Math.max(1.5, 2.2 * u);
    for (const crack of [
      [[168, 538], [198, 552], [186, 568], [218, 583]],
      [[318, 602], [344, 616], [330, 632], [355, 648]],
      [[880, 552], [853, 568], [869, 586], [834, 603]],
      [[1048, 615], [1020, 626], [1036, 647], [1001, 663]],
      [[506, 669], [526, 652], [548, 669], [563, 649]]
    ]) {
      ctx.beginPath();
      crack.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(X(x, width), Y(y, height));
        else ctx.lineTo(X(x, width), Y(y, height));
      });
      ctx.stroke();
    }
    ctx.restore();

    drawTerracePillar(ctx, 153, 511, 1.05, width, height);
    drawTerracePillar(ctx, 330, 493, .82, width, height);
    drawTerracePillar(ctx, 870, 493, .82, width, height);
    drawTerracePillar(ctx, 1047, 511, 1.05, width, height);
    drawHallGear(ctx, 306, 346, 42, width, height, elapsed);
    drawHallGear(ctx, 894, 346, 51, width, height, -elapsed * .8);
    drawHallGear(ctx, 600, 417, 28, width, height, elapsed * 1.4);

    ctx.save();
    ctx.strokeStyle = "rgba(175, 160, 119, .72)";
    ctx.lineWidth = Math.max(1, 2 * u);
    for (const x of [278, 600, 922]) {
      ctx.beginPath();
      ctx.moveTo(X(x, width), Y(112, height));
      ctx.lineTo(X(x, width), Y(274, height));
      ctx.stroke();
      for (let link = 0; link < 9; link += 1) {
        const y = 124 + link * 16;
        ctx.beginPath();
        ctx.ellipse(X(x, width), Y(y, height), 3 * u, 6 * u, .2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    drawLantern(ctx, 205, 369, .84, width, height, elapsed);
    drawLantern(ctx, 995, 369, .84, width, height, elapsed + 1.2);
    drawLantern(ctx, 600, 380, .65, width, height, elapsed + 2.1);
    drawFountain(ctx, 600, 650, width, height, elapsed);
    drawStoneDust(ctx, width, height, elapsed);
  }
}

function drawFinalGate(ctx, width, height, elapsed) {
  const u = U(width, height);
  const centerX = X(600, width);
  const baseY = Y(485, height);
  ctx.save();
  const glow = ctx.createRadialGradient(centerX, Y(320, height), 8 * u, centerX, Y(320, height), X(360, width));
  glow.addColorStop(0, `rgba(255, 218, 131, ${.16 + Math.sin(elapsed * 1.4) * .025})`);
  glow.addColorStop(1, "rgba(255, 218, 131, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, Y(90, height), width, Y(470, height));
  ctx.translate(centerX, baseY);
  ctx.scale(u, u);

  ctx.fillStyle = "#725b37";
  ctx.strokeStyle = "#efcf7e";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-235, 0);
  ctx.lineTo(-235, -167);
  ctx.bezierCurveTo(-235, -327, 235, -327, 235, -167);
  ctx.lineTo(235, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const jade = ctx.createLinearGradient(-190, -200, 190, 0);
  jade.addColorStop(0, "#285943");
  jade.addColorStop(.52, "#1a4435");
  jade.addColorStop(1, "#113126");
  ctx.fillStyle = jade;
  ctx.beginPath();
  ctx.moveTo(-174, 0);
  ctx.lineTo(-174, -164);
  ctx.bezierCurveTo(-174, -280, 174, -280, 174, -164);
  ctx.lineTo(174, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(231, 207, 142, .88)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#10251e";
  ctx.beginPath();
  ctx.moveTo(-116, 0);
  ctx.lineTo(-116, -145);
  ctx.bezierCurveTo(-116, -226, 116, -226, 116, -145);
  ctx.lineTo(116, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(113, 205, 150, .8)";
  ctx.lineWidth = 4;
  ctx.stroke();

  for (const side of [-1, 1]) {
    ctx.fillStyle = "#b99554";
    ctx.fillRect(side * 198 - 9, -168, 18, 168);
    ctx.fillStyle = "#286146";
    ctx.fillRect(side * 198 - 5, -148, 6, 125);
    ctx.fillStyle = "#e7c879";
    ctx.fillRect(side * 220 - 22, -178, 44, 13);
    ctx.fillRect(side * 220 - 28, -8, 56, 10);
  }
  ctx.fillStyle = "#315d43";
  ctx.beginPath();
  ctx.moveTo(-277, -170);
  ctx.lineTo(-232, -211);
  ctx.lineTo(-122, -250);
  ctx.lineTo(0, -278);
  ctx.lineTo(122, -250);
  ctx.lineTo(232, -211);
  ctx.lineTo(277, -170);
  ctx.lineTo(239, -158);
  ctx.lineTo(0, -226);
  ctx.lineTo(-239, -158);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f0d48a";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#f3d982";
  ctx.fillRect(-3, -300, 6, 26);
  ctx.fillRect(-127, -184, 254, 5);
  ctx.fillRect(-127, -20, 254, 5);
  ctx.fillStyle = `rgba(255, 222, 145, ${.34 + Math.sin(elapsed * 2.2) * .08})`;
  ctx.beginPath();
  ctx.arc(0, -137, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFinalJadeBridge(ctx, width, height, elapsed) {
  const u = U(width, height);
  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = "#6ef0b4";
  ctx.shadowBlur = (18 + Math.sin(elapsed * 2) * 4) * u;
  ctx.strokeStyle = "rgba(73, 193, 139, .74)";
  ctx.lineWidth = 23 * u;
  ctx.beginPath();
  ctx.moveTo(X(275, width), Y(575, height));
  ctx.bezierCurveTo(X(390, width), Y(533, height), X(432, width), Y(465, height), X(600, width), Y(500, height));
  ctx.bezierCurveTo(X(768, width), Y(465, height), X(810, width), Y(533, height), X(925, width), Y(575, height));
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(244, 218, 150, .92)";
  ctx.lineWidth = 2 * u;
  ctx.stroke();
  for (let tile = 0; tile < 15; tile += 1) {
    const progress = tile / 14;
    const x = 285 + progress * 630;
    const y = 566 - Math.sin(progress * Math.PI) * 79;
    ctx.fillStyle = tile % 2 ? "#68b985" : "#91d29b";
    ctx.fillRect(X(x, width), Y(y, height), 5 * u, 15 * u);
  }
  ctx.restore();
}

export class JadePantographFinale {
  draw(ctx, width, height, elapsed, celebrating = false) {
    drawBackground(ctx, width, height, elapsed);
    const u = U(width, height);
    const skyGlow = ctx.createLinearGradient(0, 0, 0, height * .64);
    skyGlow.addColorStop(0, "rgba(204, 172, 103, .23)");
    skyGlow.addColorStop(.65, "rgba(91, 157, 118, .11)");
    skyGlow.addColorStop(1, "rgba(8, 31, 24, 0)");
    ctx.fillStyle = skyGlow;
    ctx.fillRect(0, 0, width, height * .65);

    drawImperialHall(ctx, 600, 444, 1.48, width, height);
    drawCrystalWaterfall(ctx, 155, 229, width, height, elapsed, 5);
    drawCrystalWaterfall(ctx, 1045, 216, width, height, elapsed + .8, 7);
    drawCrystalWaterfall(ctx, 323, 303, width, height, elapsed + 1.6, 9);
    drawFinalGate(ctx, width, height, elapsed);

    path(ctx, [[0, 438], [126, 403], [1074, 403], [1200, 438], [1200, 700], [0, 700]], width, height, "#274e3c", "rgba(235, 207, 139, .68)");
    path(ctx, [[0, 474], [169, 435], [1031, 435], [1200, 474], [1200, 515], [0, 515]], width, height, "#72805c", "rgba(236, 212, 150, .84)");
    path(ctx, [[89, 523], [239, 485], [961, 485], [1111, 523], [1088, 588], [112, 588]], width, height, "#7c7957", "rgba(238, 210, 149, .78)");
    path(ctx, [[140, 557], [1060, 557], [1137, 700], [63, 700]], width, height, "#45684b", "rgba(196, 223, 167, .52)");

    drawTerracePillar(ctx, 116, 523, 1.18, width, height);
    drawTerracePillar(ctx, 300, 503, .94, width, height);
    drawTerracePillar(ctx, 900, 503, .94, width, height);
    drawTerracePillar(ctx, 1084, 523, 1.18, width, height);
    drawCrystalPillar(ctx, 226, 467, width, height, elapsed, 4);
    drawCrystalPillar(ctx, 974, 467, width, height, elapsed + .9, 5);
    drawFinalJadeBridge(ctx, width, height, elapsed);
    drawWaterChannel(ctx, 178, 612, width, height, elapsed);

    drawLantern(ctx, 248 + Math.sin(elapsed * .45) * 12, 424 + Math.sin(elapsed * .9) * 5, .95, width, height, elapsed);
    drawLantern(ctx, 952 + Math.sin(elapsed * .45 + 2) * 12, 424 + Math.sin(elapsed * .9 + 1) * 5, .95, width, height, elapsed + 1.2);
    drawLantern(ctx, 600 + Math.sin(elapsed * .32) * 20, 410 + Math.sin(elapsed * .7 + 1) * 7, .82, width, height, elapsed + 2.2);

    for (const x of [365, 835]) {
      drawHallGear(ctx, x, 367, 40, width, height, elapsed * (x < 600 ? 1 : -.82));
    }
    if (celebrating) {
      const rays = ctx.createRadialGradient(width * .5, height * .38, 5 * u, width * .5, height * .38, width * .56);
      rays.addColorStop(0, "rgba(255, 226, 153, .24)");
      rays.addColorStop(1, "rgba(255, 226, 153, 0)");
      ctx.fillStyle = rays;
      ctx.fillRect(0, 0, width, height * .8);
    }
    drawParticles(ctx, width, height, elapsed + 24);
  }
}
