// The 28-day garden year: four seasons of seven days, a fixed weather
// almanac, and the seasonal orders that reward planting ahead.

export const DAYS_IN_YEAR = 28;
export const DAYS_PER_SEASON = 7;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const WEATHER = {
  sun: { label: 'Sun', evaporation: 16, rain: 0 },
  rain: { label: 'Rain', evaporation: 6, rain: 30 },
  heat: { label: 'Heat', evaporation: 30, rain: 0 },
  frost: { label: 'Frost', evaporation: 10, rain: 0 },
};

// One weather word per day of the year, fixed so every garden year is fair.
export const WEATHER_BY_DAY = [
  'sun', 'sun', 'rain', 'sun', 'sun', 'rain', 'sun',
  'sun', 'heat', 'sun', 'rain', 'heat', 'sun', 'sun',
  'sun', 'rain', 'sun', 'sun', 'heat', 'sun', 'sun',
  'frost', 'sun', 'rain', 'frost', 'sun', 'frost', 'sun',
];

export const ORDERS = [
  {
    id: 'spring-tea',
    name: 'Spring Tea Basket',
    dueDay: 7,
    needs: { tea: 1, mint: 2 },
    reward: 60,
    unlock: 'Copper Can — watering costs less tank water',
  },
  {
    id: 'summer-rice',
    name: 'Summer Rice Feast',
    dueDay: 14,
    needs: { rice: 2, cucumber: 2 },
    reward: 95,
    unlock: 'Compost Bin — richer compost, free to use',
  },
  {
    id: 'saffron-festival',
    name: 'Saffron Festival',
    dueDay: 21,
    needs: { saffron: 2 },
    reward: 220,
    unlock: 'Festival Stall — every price up 15%',
  },
  {
    id: 'winter-pantry',
    name: 'Winter Pantry',
    dueDay: 28,
    needs: { eggplant: 2, mint: 2 },
    reward: 85,
    unlock: 'Master of the Qanat title',
  },
];

export function seasonForDay(day) {
  const index = Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASON_NAMES[index];
}

export function weatherForDay(day) {
  return WEATHER_BY_DAY[Math.min(day, DAYS_IN_YEAR) - 1];
}

export function orderNeedsText(order) {
  return Object.entries(order.needs)
    .map(([cropId, count]) => `${cropId} ×${count}`)
    .join(' · ');
}
