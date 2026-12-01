// Pocket Loam — boot, fixed-step loop and per-frame upkeep.
const canvas = document.getElementById("garden");
const ctx = canvas.getContext("2d");
const state = newGameState();

const shotParam = new URLSearchParams(window.location.search).get("shot");
applyShotStage(state, shotParam);
attachInput(canvas, state);

function tickTimers() {
  if (state.watering > 0) state.watering -= 1;
  for (const bed of state.beds) {
    if (bed.justWatered > 0) bed.justWatered -= 1;
    if (bed.popTimer > 0) bed.popTimer -= 1;
  }
}

function frame() {
  state.frame += 1;
  tickTimers();
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}

frame();
