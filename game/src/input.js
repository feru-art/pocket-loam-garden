// Pocket Loam — mouse and keyboard input mapped onto canvas regions.
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * BOARD.width,
    y: ((event.clientY - rect.top) / rect.height) * BOARD.height,
  };
}

function inside(x, y, rx, ry, rw, rh) {
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
}

function handlePanelClick(state, x, y) {
  const px = BOARD.panelX;
  for (let i = 0; i < CROPS.length; i += 1) {
    const rowY = 182 + i * 38;
    if (inside(x, y, px + 236, rowY - 18, 60, 34)) {
      buySeed(state, CROPS[i].id);
      return true;
    }
    if (inside(x, y, px + 10, rowY - 18, BOARD.panelW - 20, 34)) {
      state.selectedCrop = CROPS[i].id;
      state.tool = "seed";
      state.message = `${CROPS[i].name} seeds in hand. Click an empty bed.`;
      return true;
    }
  }
  if (inside(x, y, px + 170, 396, 118, 40)) {
    sellBasket(state);
    return true;
  }
  const tools = ["seed", "water", "harvest"];
  for (let i = 0; i < tools.length; i += 1) {
    if (inside(x, y, px + 10 + i * 98, 506, 92, 40)) {
      state.tool = tools[i];
      state.message = tools[i] === "water" ? "Watering can in hand." : `${tools[i]} tool selected.`;
      return true;
    }
  }
  if (inside(x, y, px + 10, 558, BOARD.panelW - 20, 44)) {
    endDay(state);
    return true;
  }
  return false;
}

function attachInput(canvas, state) {
  canvas.addEventListener("mousemove", (event) => {
    const point = canvasPoint(canvas, event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
  });
  canvas.addEventListener("mousedown", (event) => {
    ensureAudio();
    const point = canvasPoint(canvas, event);
    state.mouse.x = point.x;
    state.mouse.y = point.y;
    if (state.summary) {
      state.summary = null;
      return;
    }
    if (handlePanelClick(state, point.x, point.y)) return;
    const bed = bedAtPoint(state, point.x, point.y);
    if (bed) applyToolToBed(state, bed);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "1") state.tool = "seed";
    if (event.key === "2") state.tool = "water";
    if (event.key === "3") state.tool = "harvest";
    if (event.key === " ") {
      event.preventDefault();
      if (state.summary) state.summary = null;
      else endDay(state);
    }
  });
}
