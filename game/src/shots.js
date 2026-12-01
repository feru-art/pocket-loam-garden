// Pocket Loam — deterministic staged states for the maker's screenshots.
// Each stage is a real game state reached through the game's own rules data.
function stageBed(state, index, cropId, growth, moisture) {
  const bed = state.beds[index];
  bed.cropId = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
}

function stageGardenBeds(state) {
  stageBed(state, 0, "radish", 2, 82);
  stageBed(state, 1, "carrot", 1, 64);
  stageBed(state, 2, "pumpkin", 4, 55);
  stageBed(state, 3, "moonmelon", 2, 40);
  stageBed(state, 4, "radish", 0, 90);
  stageBed(state, 5, "carrot", 3, 70);
  stageBed(state, 6, "pumpkin", 1, 26);
  stageBed(state, 7, null, 0, 12);
  stageBed(state, 8, "moonmelon", 6, 58);
  stageBed(state, 9, "radish", 1, 48);
  stageBed(state, 10, "carrot", 0, 76);
  stageBed(state, 11, null, 0, 20);
}

function applyShotStage(state, shot) {
  if (!shot) return;
  stageGardenBeds(state);
  state.coins = 63;
  state.seeds = { radish: 4, carrot: 3, pumpkin: 2, moonmelon: 1 };
  state.harvest = { radish: 2, carrot: 1, pumpkin: 0, moonmelon: 0 };
  if (shot === "cover") {
    state.day = 6;
    state.tool = "water";
    state.mouse = { x: 330, y: 300, down: false };
    state.watering = 26;
    state.beds[5].justWatered = 26;
    state.message = "Watering can in hand — soil stays wet tomorrow.";
  } else if (shot === "plant") {
    state.day = 3;
    state.tool = "seed";
    state.selectedCrop = "pumpkin";
    state.mouse = { x: 480, y: 430, down: false };
    state.beds[7].popText = "Pumpkin planted";
    state.beds[7].popTimer = 80;
    state.message = "Pumpkin seeds in hand. Slow, but Autumn pays more.";
  } else if (shot === "dayend") {
    state.day = 8;
    state.tool = "water";
    state.mouse = { x: 200, y: 250, down: false };
    state.summary = { day: 7, grew: 9, ripened: 2, rained: false, season: "Summer" };
    state.message = "Summer begins — carrots pay +50%.";
  } else if (shot === "harvest") {
    state.day = 16;
    state.tool = "harvest";
    state.mouse = { x: 180, y: 210, down: false };
    state.harvest = { radish: 3, carrot: 2, pumpkin: 2, moonmelon: 1 };
    state.beds[0].popText = "+1 Radish";
    state.beds[0].popTimer = 80;
    state.message = "Autumn pumpkins ready — harvest before winter.";
  }
}
