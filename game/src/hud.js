// Pocket Loam — HUD: season calendar, inventories, tools and day summary.
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "rgba(255,251,235,0.96)";
  roundedRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "#8a6d3b";
  ctx.lineWidth = 2;
  roundedRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = "#4e342e";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, x + 12, y + 24);
}

function drawSeasonCalendar(ctx, state) {
  const season = SEASONS[seasonIndexForDay(state.day)];
  const dayIn = dayInSeason(state.day);
  ctx.fillStyle = "#4e342e";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${season} · Day ${state.day}`, 28, 40);
  ctx.font = "14px system-ui, sans-serif";
  ctx.fillText("Season calendar", 28, 62);
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const x = 150 + i * 34;
    ctx.fillStyle = i + 1 === dayIn ? "#ffb300" : i + 1 < dayIn ? "#a5d6a7" : "#e0e0e0";
    roundedRect(ctx, x, 48, 28, 22, 5);
    ctx.fill();
    ctx.fillStyle = "#4e342e";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), x + 14, 64);
  }
  const favoured = CROPS.find((crop) => crop.season === seasonIndexForDay(state.day));
  ctx.textAlign = "left";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillStyle = "#2e7d32";
  ctx.fillText(`${favoured.name} pays +50% this season`, 28, 92);
  ctx.fillStyle = "#4e342e";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText(`Coins ${state.coins}   Energy ${state.energy}/${ENERGY_PER_DAY}`, 420, 40);
  ctx.fillText(state.message, 420, 64);
  ctx.fillText("Click a bed with the selected tool. Keys 1-3 switch tools.", 420, 88);
}

function drawSeedInventory(ctx, state) {
  const x = BOARD.panelX;
  panel(ctx, x, 128, BOARD.panelW, 204, "SEED INVENTORY");
  CROPS.forEach((crop, i) => {
    const y = 182 + i * 38;
    const selected = state.selectedCrop === crop.id && state.tool === "seed";
    ctx.fillStyle = selected ? "#fff59d" : "#ffffff";
    roundedRect(ctx, x + 10, y - 18, BOARD.panelW - 20, 34, 7);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 28, y - 1, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4e342e";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${crop.name} x${state.seeds[crop.id]}`, x + 44, y + 4);
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText(`${crop.days}d · ${seasonBonusPrice(crop, state.day)}c`, x + 176, y + 4);
    ctx.fillStyle = "#2e7d32";
    ctx.fillText(`+ buy ${crop.seedCost}`, x + 244, y + 4);
  });
}

function drawHarvestInventory(ctx, state) {
  const x = BOARD.panelX;
  panel(ctx, x, 342, BOARD.panelW, 124, "HARVEST BASKET");
  CROPS.forEach((crop, i) => {
    const y = 384 + i * 21;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 26, y - 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4e342e";
    ctx.font = "15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${crop.name} x${state.harvest[crop.id]}`, x + 42, y + 1);
  });
  ctx.fillStyle = "#ffb300";
  roundedRect(ctx, x + 170, 396, 118, 40, 9);
  ctx.fill();
  ctx.fillStyle = "#4e342e";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Sell basket", x + 229, 421);
}

function drawTools(ctx, state) {
  const x = BOARD.panelX;
  panel(ctx, x, 476, BOARD.panelW, 140, "TOOLS IN HAND");
  const tools = [
    ["seed", "Seed bag"],
    ["water", "Watering can"],
    ["harvest", "Harvest"],
  ];
  tools.forEach(([id, label], i) => {
    const bx = x + 10 + i * 98;
    ctx.fillStyle = state.tool === id ? "#a5d6a7" : "#ffffff";
    roundedRect(ctx, bx, 506, 92, 40, 8);
    ctx.fill();
    ctx.strokeStyle = "#8a6d3b";
    roundedRect(ctx, bx, 506, 92, 40, 8);
    ctx.stroke();
    ctx.fillStyle = "#4e342e";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, bx + 46, 531);
  });
  ctx.fillStyle = "#4fc3f7";
  roundedRect(ctx, x + 10, 558, BOARD.panelW - 20, 44, 9);
  ctx.fill();
  ctx.fillStyle = "#08324a";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("End day →", x + BOARD.panelW / 2, 586);
}

function drawDaySummary(ctx, state) {
  if (!state.summary) return;
  const s = state.summary;
  ctx.fillStyle = "rgba(30,45,25,0.72)";
  roundedRect(ctx, 150, 250, 340, 150, 14);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText(`Day ${s.day} complete`, 320, 288);
  ctx.font = "17px system-ui, sans-serif";
  ctx.fillText(`${s.grew} crops grew · ${s.ripened} ripened`, 320, 320);
  ctx.fillText(s.rained ? "Rain refilled every bed" : `Now ${s.season}`, 320, 348);
  ctx.fillText("Click anywhere to continue", 320, 378);
}

function drawScene(ctx, state) {
  const season = seasonIndexForDay(state.day);
  const skies = ["#cdeac0", "#ffe9a8", "#f6c177", "#dbeafe"];
  ctx.fillStyle = skies[season];
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  ctx.fillStyle = "#8fbf6f";
  ctx.fillRect(0, 118, BOARD.width, BOARD.height - 118);
  drawSeasonCalendar(ctx, state);
  for (const bed of state.beds) drawBed(ctx, state, bed);
  drawSeedInventory(ctx, state);
  drawHarvestInventory(ctx, state);
  drawTools(ctx, state);
  drawGardener(ctx, state);
  drawDaySummary(ctx, state);
}
