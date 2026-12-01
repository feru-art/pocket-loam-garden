// Pocket Loam — planting, watering, harvesting and the day cycle.
function plantSeed(state, bed) {
  const crop = cropById(state.selectedCrop);
  if (bed.cropId) {
    state.message = "That bed is already planted.";
    return;
  }
  if (state.seeds[crop.id] <= 0) {
    state.message = `No ${crop.name} seeds left — buy more with coins.`;
    return;
  }
  if (!spendEnergy(state)) return;
  state.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.growth = 0;
  bed.popText = `${crop.name} planted`;
  bed.popTimer = 70;
  state.message = `${crop.name} planted. Water it so it can grow.`;
  playTone(520, 0.07, "triangle");
}

function waterBed(state, bed) {
  if (!spendEnergy(state)) return;
  bed.moisture = Math.min(100, bed.moisture + WATER_PER_CAN);
  bed.justWatered = 26;
  state.watering = 26;
  bed.popText = "Watered";
  bed.popTimer = 50;
  state.message = "Soil soaked. Moisture carries into tomorrow.";
  playTone(300, 0.09, "sine");
}

function harvestBed(state, bed) {
  if (!isReadyToHarvest(bed)) {
    state.message = bed.cropId ? "Not ripe yet — give it more days." : "Nothing to harvest here.";
    return;
  }
  if (!spendEnergy(state)) return;
  const crop = cropById(bed.cropId);
  state.harvest[crop.id] += 1;
  bed.popText = `+1 ${crop.name}`;
  bed.popTimer = 80;
  bed.cropId = null;
  bed.growth = 0;
  state.message = `${crop.name} harvested. Sell the basket for coins.`;
  playTone(760, 0.1, "triangle");
}

function applyToolToBed(state, bed) {
  if (state.tool === "seed") plantSeed(state, bed);
  else if (state.tool === "water") waterBed(state, bed);
  else harvestBed(state, bed);
}

function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) {
    state.message = `Need ${crop.seedCost} coins for a ${crop.name} seed.`;
    return;
  }
  state.coins -= crop.seedCost;
  state.seeds[crop.id] += 1;
  state.message = `Bought one ${crop.name} seed.`;
  playTone(640, 0.06, "square");
}

function sellBasket(state) {
  let earned = 0;
  for (const crop of CROPS) {
    earned += state.harvest[crop.id] * seasonBonusPrice(crop, state.day);
    state.harvest[crop.id] = 0;
  }
  if (earned === 0) {
    state.message = "The basket is empty.";
    return;
  }
  state.coins += earned;
  state.message = `Basket sold for ${earned} coins.`;
  playTone(880, 0.12, "triangle");
}

// A day ends cleanly: crops grow on stored moisture, soil dries a little,
// rain sometimes refills every bed, and the season calendar advances.
function endDay(state) {
  const rained = state.day % 4 === 0;
  let grew = 0;
  let ripened = 0;
  for (const bed of state.beds) {
    if (bed.cropId && bed.moisture >= GROWTH_MIN_MOISTURE) {
      const before = cropStage(bed);
      bed.growth += 1;
      grew += 1;
      if (before < 3 && cropStage(bed) === 3) ripened += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - DAILY_DRYING + (rained ? 38 : 0));
    bed.justWatered = 0;
  }
  state.day += 1;
  state.energy = ENERGY_PER_DAY;
  state.summary = {
    day: state.day - 1,
    grew,
    ripened,
    rained,
    season: SEASONS[seasonIndexForDay(state.day)],
  };
  state.message = rained ? "Rain overnight refilled the beds." : "A new day. Check what ripened.";
  playTone(440, 0.14, "sine");
}
