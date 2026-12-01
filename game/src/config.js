// Pocket Loam — layout and balance constants for the garden board.
const BOARD = {
  width: 1000,
  height: 640,
  bedCols: 4,
  bedRows: 3,
  bedX: 28,
  bedY: 158,
  bedW: 142,
  bedH: 118,
  bedGapX: 12,
  bedGapY: 12,
  panelX: 668,
  panelW: 304,
  topBarH: 118,
};

const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const DAYS_PER_SEASON = 7;
const ENERGY_PER_DAY = 9;
const WATER_PER_CAN = 45;
const DAILY_DRYING = 32;
const GROWTH_MIN_MOISTURE = 18;

// Each crop pays off on its own schedule; the favoured season pays a bonus.
const CROPS = [
  { id: "radish", name: "Radish", days: 2, price: 7, seedCost: 2, season: 0, leaf: "#3fae5a", fruit: "#e5484d" },
  { id: "carrot", name: "Carrot", days: 3, price: 12, seedCost: 3, season: 1, leaf: "#2f9e44", fruit: "#f08c1e" },
  { id: "pumpkin", name: "Pumpkin", days: 5, price: 26, seedCost: 5, season: 2, leaf: "#4c9a3f", fruit: "#e8761d" },
  { id: "moonmelon", name: "Moonmelon", days: 7, price: 48, seedCost: 9, season: 3, leaf: "#5b8dd9", fruit: "#7fd1c0" },
];

function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

function seasonIndexForDay(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

function seasonBonusPrice(crop, day) {
  return seasonIndexForDay(day) === crop.season ? Math.round(crop.price * 1.5) : crop.price;
}
