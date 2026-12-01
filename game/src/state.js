// Pocket Loam — mutable game state: beds, inventories, day and tools.
function makeBed(index) {
  return {
    index,
    cropId: null,
    growth: 0,
    moisture: 30,
    justWatered: 0,
    popTimer: 0,
    popText: "",
  };
}

function newGameState() {
  const beds = [];
  for (let i = 0; i < BOARD.bedCols * BOARD.bedRows; i += 1) beds.push(makeBed(i));
  return {
    day: 1,
    coins: 24,
    energy: ENERGY_PER_DAY,
    beds,
    seeds: { radish: 5, carrot: 4, pumpkin: 3, moonmelon: 2 },
    harvest: { radish: 0, carrot: 0, pumpkin: 0, moonmelon: 0 },
    tool: "water",
    selectedCrop: "radish",
    mouse: { x: 330, y: 300, down: false },
    watering: 0,
    summary: null,
    message: "Pick a seed, plant a bed, then water it.",
    frame: 0,
  };
}

function bedRect(bed) {
  const col = bed.index % BOARD.bedCols;
  const row = Math.floor(bed.index / BOARD.bedCols);
  return {
    x: BOARD.bedX + col * (BOARD.bedW + BOARD.bedGapX),
    y: BOARD.bedY + row * (BOARD.bedH + BOARD.bedGapY),
    w: BOARD.bedW,
    h: BOARD.bedH,
  };
}

function bedAtPoint(state, x, y) {
  return state.beds.find((bed) => {
    const r = bedRect(bed);
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }) || null;
}

function cropStage(bed) {
  if (!bed.cropId) return -1;
  const crop = cropById(bed.cropId);
  if (bed.growth >= crop.days) return 3;
  if (bed.growth >= crop.days - 1) return 2;
  if (bed.growth >= 1) return 1;
  return 0;
}

function isReadyToHarvest(bed) {
  return cropStage(bed) === 3;
}

function spendEnergy(state) {
  if (state.energy <= 0) {
    state.message = "Out of energy — end the day to rest.";
    return false;
  }
  state.energy -= 1;
  return true;
}
