const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getNightsCount(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  if (isNaN(inDate) || isNaN(outDate)) return null;
  const nights = Math.round((outDate - inDate) / MS_PER_DAY);
  return nights > 0 ? nights : null;
}

export function calcTotalPrice(nights, pricePerNight) {
  return nights * pricePerNight;
}