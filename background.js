const scaleX = (x, width) => x * width / 1200;
const scaleY = (y, height) => y * height / 700;
const unit = (width, height) => Math.min(width / 1200, height / 700);

function polygon(ctx, points, width, height, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(scaleX(x, width), scaleY(y, height));
    else ctx.lineTo(scaleX(x, width), scaleY(y, height));
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, unit(width, height));
    ctx.stroke();
  }
}

function drawCloud(ctx, x, y, size, width, height, alpha) {
  const u = unit(width, height);
  ctx.save();
  ctx.translate(scaleX(x, width), scaleY(y, height));
  ctx.scale(u, u);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#d9dcb8";
  ctx.beginPath();
  ctx.ellipse(0, 0, size * .72, size * .12, 0, 0, Math.PI * 2);
  ctx.ellipse(-size * .3, -size * .07, size * .28, size * .16, 0, 0, Math.PI * 2);
  ctx.ellipse(0, -size * .11, size * .34, size * .21, 0, 0, Math.PI * 2);
  ctx.ellipse(size * .31, -size * .04, size * .27, size * .13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBackground(ctx, width, height, elapsed) {
  const u = unit(width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#9cbca9");
  sky.addColorStop(.42, "#c4c6a4");
  sky.addColorStop(.73, "#e4c78c");
  sky.addColorStop(1, "#71927c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const sunX = scaleX(835, width);
  const sunY = scaleY(148, height);
  const sunRadius = 61 * u;
  const sunlight = ctx.createRadialGradient(sunX, sunY, sunRadius * .12, sunX, sunY, sunRadius * 5);
  sunlight.addColorStop(0, "rgba(255, 236, 177, .46)");
  sunlight.addColorStop(.32, "rgba(255, 226, 161, .15)");
  sunlight.addColorStop(1, "rgba(255, 226, 161, 0)");
  ctx.fillStyle = sunlight;
  ctx.fillRect(0, 0, width, height * .78);

  ctx.fillStyle = "rgba(255, 240, 190, .8)";
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius * .43, 0, Math.PI * 2);
  ctx.fill();
  const halo = ctx.createRadialGradient(sunX, sunY, sunRadius * .4, sunX, sunY, sunRadius);
  halo.addColorStop(0, "rgba(255, 231, 173, .24)");
  halo.addColorStop(1, "rgba(255, 231, 173, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
  ctx.fill();

  polygon(ctx, [[0, 330], [100, 235], [180, 282], [300, 184], [420, 312], [530, 220], [670, 332], [805, 198], [930, 317], [1050, 226], [1200, 330], [1200, 480], [0, 480]], width, height, "#7d9e89");
  polygon(ctx, [[0, 356], [130, 300], [245, 351], [400, 247], [527, 349], [690, 266], [825, 356], [958, 274], [1110, 344], [1200, 300], [1200, 490], [0, 490]], width, height, "#648b77");
  polygon(ctx, [[0, 388], [150, 343], [290, 385], [430, 317], [580, 394], [760, 326], [900, 395], [1040, 327], [1200, 389], [1200, 510], [0, 510]], width, height, "#507761");

  ctx.save();
  ctx.globalAlpha = .8;
  for (let index = 0; index < 5; index += 1) {
    const streamX = scaleX(299 + index * 6, width);
    ctx.strokeStyle = index % 2 ? "rgba(220, 239, 211, .48)" : "rgba(244, 224, 172, .46)";
    ctx.lineWidth = Math.max(1, 2 * u);
    ctx.beginPath();
    ctx.moveTo(streamX, scaleY(304, height));
    ctx.bezierCurveTo(
      streamX - 18 * u, scaleY(345, height),
      streamX + 16 * u, scaleY(375, height),
      streamX + Math.sin(elapsed * .8 + index) * 3 * u, scaleY(425, height)
    );
    ctx.stroke();
  }
  ctx.restore();

  drawCloud(ctx, 120 + Math.sin(elapsed * .04) * 12, 206, 110, width, height, .34);
  drawCloud(ctx, 505 + Math.sin(elapsed * .035 + 1) * 10, 168, 88, width, height, .28);
  drawCloud(ctx, 1030 + Math.sin(elapsed * .03 + 2) * 14, 267, 120, width, height, .3);

  const mist = ctx.createLinearGradient(0, scaleY(300, height), 0, scaleY(520, height));
  mist.addColorStop(0, "rgba(224, 230, 199, 0)");
  mist.addColorStop(.52, "rgba(223, 229, 198, .32)");
  mist.addColorStop(1, "rgba(213, 221, 185, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, scaleY(300, height), width, scaleY(220, height));
}
