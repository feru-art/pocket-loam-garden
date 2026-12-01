// Pocket Loam — canvas rendering: beds, crops, gardener, HUD and panels.
function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3.4, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCropStage(ctx, bed, cx, cy) {
  const crop = cropById(bed.cropId);
  const stage = cropStage(bed);
  ctx.strokeStyle = "#2e7d32";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 16);
  ctx.lineTo(cx, cy - 4 - stage * 7);
  ctx.stroke();
  if (stage === 0) {
    drawLeaf(ctx, cx - 4, cy - 6, 20, -0.7, crop.leaf);
    drawLeaf(ctx, cx + 4, cy - 6, 20, 0.7, crop.leaf);
    return;
  }
  drawLeaf(ctx, cx - 8, cy - 8, 30, -0.9, crop.leaf);
  drawLeaf(ctx, cx + 8, cy - 10, 32, 0.9, crop.leaf);
  drawLeaf(ctx, cx, cy - 16, 34, 0, crop.leaf);
  if (stage >= 2) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx - 13, cy + 2, stage === 3 ? 13 : 8, 0, Math.PI * 2);
    ctx.arc(cx + 13, cy + 4, stage === 3 ? 12 : 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = "#ffd54d";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("READY", cx, cy - 44);
  }
}

function soilColour(moisture) {
  if (moisture >= 65) return "#4a2f1d";
  if (moisture >= 35) return "#6b4226";
  if (moisture >= GROWTH_MIN_MOISTURE) return "#8a5a33";
  return "#b07b45";
}

function drawBed(ctx, state, bed) {
  const r = bedRect(bed);
  const hovered = bedAtPoint(state, state.mouse.x, state.mouse.y) === bed;
  ctx.fillStyle = "#7a4a28";
  roundedRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = soilColour(bed.moisture);
  roundedRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + i * 26);
    ctx.lineTo(r.x + r.w - 8, r.y + i * 26);
    ctx.stroke();
  }
  if (bed.cropId) drawCropStage(ctx, bed, r.x + r.w / 2, r.y + 52);
  else {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("empty bed", r.x + r.w / 2, r.y + 58);
  }
  // Moisture bar: soil water visibly carries between days.
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  roundedRect(ctx, r.x + 10, r.y + r.h - 20, r.w - 20, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#4fc3f7";
  roundedRect(ctx, r.x + 10, r.y + r.h - 20, ((r.w - 20) * bed.moisture) / 100, 10, 5);
  ctx.fill();
  if (hovered) {
    ctx.strokeStyle = "#fff59d";
    ctx.lineWidth = 3;
    roundedRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 13);
    ctx.stroke();
  }
  if (bed.popTimer > 0) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(bed.popText, r.x + r.w / 2, r.y + 16);
  }
}

function drawWateringCan(ctx, x, y, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.5 : -0.12);
  ctx.fillStyle = "#29b6c8";
  roundedRect(ctx, -16, -12, 36, 26, 6);
  ctx.fill();
  ctx.strokeStyle = "#29b6c8";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.lineTo(38, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2, -14, 11, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "#b3e5fc";
  ctx.beginPath();
  ctx.arc(40, 8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = "#81d4fa";
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(x + 34 + (i % 3) * 7, y + 18 + i * 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGardener(ctx, state) {
  const x = state.mouse.x;
  const y = state.mouse.y;
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5d8a4a";
  roundedRect(ctx, x - 11, y - 2, 22, 30, 7);
  ctx.fill();
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath();
  ctx.arc(x, y - 14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8b64c";
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  roundedRect(ctx, x - 9, y - 30, 18, 9, 4);
  ctx.fill();
  if (state.tool === "water") drawWateringCan(ctx, x + 24, y + 8, state.watering > 0);
  else if (state.tool === "seed") {
    ctx.fillStyle = "#a1662f";
    roundedRect(ctx, x + 14, y + 2, 20, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#ffe082";
    ctx.beginPath();
    ctx.arc(x + 24, y + 3, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#8d6e63";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 18);
    ctx.lineTo(x + 30, y - 6);
    ctx.stroke();
    ctx.fillStyle = "#cfd8dc";
    ctx.beginPath();
    ctx.arc(x + 33, y - 9, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}
