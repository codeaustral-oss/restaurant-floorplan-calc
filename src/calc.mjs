// IBC / IPC / ADA Restaurant Seating, Restroom Fixture & Space Allocation Engine (MIT)
// Reference standards: IBC Table 1004.5 (15 sq ft net dining / 200 sq ft gross kitchen),
// IPC Table 403.1 (A-2 Banquet/Restaurant: 1 WC per 75 male/female), ADA 2010 §226 & §403.5.1.

export const CONCEPTS = {
  fine_dining: { label: 'Fine Dining', fohShare: 0.62, sqFtPerSeat: 20, barSeatRatio: 0.14, turnoverPerHr: 0.55 },
  casual_dining: { label: 'Casual Full-Service', fohShare: 0.60, sqFtPerSeat: 15, barSeatRatio: 0.18, turnoverPerHr: 0.85 },
  fast_casual: { label: 'Fast Casual', fohShare: 0.58, sqFtPerSeat: 13, barSeatRatio: 0.05, turnoverPerHr: 1.45 },
  cafe_bakery: { label: 'Café / Bakery', fohShare: 0.64, sqFtPerSeat: 14, barSeatRatio: 0.12, turnoverPerHr: 1.80 },
  cocktail_bar: { label: 'Cocktail Bar / Taproom', fohShare: 0.72, sqFtPerSeat: 11, barSeatRatio: 0.35, turnoverPerHr: 0.90 },
  qsr_counter: { label: 'Counter / QSR', fohShare: 0.45, sqFtPerSeat: 12, barSeatRatio: 0.00, turnoverPerHr: 2.40 },
};

export function calculateRestaurantPlan({
  totalSqFt = 2400,
  concept = 'casual_dining',
  servesAlcohol = true,
  patioSqFt = 0,
  avgCheckUsd = 32,
} = {}) {
  const cfg = CONCEPTS[concept] || CONCEPTS.casual_dining;
  const area = Math.max(300, Number(totalSqFt) || 2400);
  const patio = Math.max(0, Number(patioSqFt) || 0);

  const fohSqFt = Math.round(area * cfg.fohShare);
  const bohSqFt = area - fohSqFt;

  // Net usable seating area inside FOH (~75% after entry, host stand, circulation, restrooms)
  const netDiningSqFt = Math.round(fohSqFt * 0.75);
  const indoorSeats = Math.max(4, Math.floor(netDiningSqFt / cfg.sqFtPerSeat));
  const barSeats = servesAlcohol || concept === 'cafe_bakery'
    ? Math.max(0, Math.round(indoorSeats * cfg.barSeatRatio))
    : 0;
  const diningTableSeats = Math.max(0, indoorSeats - barSeats);
  const patioSeats = patio > 0 ? Math.floor((patio * 0.82) / Math.max(12, cfg.sqFtPerSeat - 1)) : 0;
  const totalSeats = indoorSeats + patioSeats;

  // IBC Table 1004.5 maximum occupant load (15 sq ft net dining, 200 sq ft gross BOH)
  const ibcDiningOccupants = Math.ceil((netDiningSqFt + patio * 0.82) / 15);
  const ibcKitchenOccupants = Math.ceil(bohSqFt / 200);
  const totalOccupantLoad = ibcDiningOccupants + ibcKitchenOccupants;

  // IPC Table 403.1 (Group A-2 Restaurant / Bar)
  // <= 15 occupants: 1 single-user accessible unisex restroom permitted (IPC 403.2 Exception 2)
  // > 15 occupants: separate facilities (or all-gender individual stalls meeting total fixture count)
  const halfLoad = Math.ceil(totalOccupantLoad / 2);
  let restrooms;
  if (totalOccupantLoad <= 15) {
    restrooms = {
      singleUnisexAllowed: true,
      maleWaterClosets: 0,
      femaleWaterClosets: 0,
      unisexAccessible: 1,
      lavatories: 1,
      note: 'IPC 403.2 Exception 2: 1 accessible single-user unisex restroom permitted for occupant loads ≤ 15.',
    };
  } else {
    const maleWC = Math.max(1, Math.ceil(halfLoad / 75));
    const femaleWC = Math.max(1, Math.ceil(halfLoad / 75));
    const maleLav = Math.max(1, Math.ceil(halfLoad / 200));
    const femaleLav = Math.max(1, Math.ceil(halfLoad / 200));
    restrooms = {
      singleUnisexAllowed: false,
      maleWaterClosets: maleWC,
      femaleWaterClosets: femaleWC,
      unisexAccessible: 0,
      lavatories: maleLav + femaleLav,
      note: 'IPC Table 403.1 (A-2): 1 water closet per 75 occupants per sex, 1 lavatory per 200 per sex. At least 1 ADA-accessible stall per sex (60" turning radius).',
    };
  }

  // ADA 2010 §226.1: >= 5% of seating (minimum 1) wheelchair accessible
  const adaAccessibleSeats = Math.max(1, Math.ceil(totalSeats * 0.05));

  // Clearances (inches)
  const clearances = {
    adaMainPathIn: 36,
    serviceAisleIn: 42,
    chairBackToBackIn: 36,
    kitchenCooklineIn: 48,
    adaRestroomTurnDiameterIn: 60,
  };

  // Peak hour throughput estimate (80% occupancy factor)
  const peakCoversPerHour = Math.round(totalSeats * 0.8 * cfg.turnoverPerHr);
  const estPeakHourlyRevUsd = Math.round(peakCoversPerHour * (Number(avgCheckUsd) || 32));

  return {
    inputs: { totalSqFt: area, patioSqFt: patio, concept, conceptLabel: cfg.label, servesAlcohol, avgCheckUsd: Number(avgCheckUsd) || 32 },
    areas: { fohSqFt, bohSqFt, netDiningSqFt, patioSqFt: patio, fohPercent: Math.round((fohSqFt / area) * 100), bohPercent: Math.round((bohSqFt / area) * 100) },
    seating: { totalSeats, indoorSeats, diningTableSeats, barSeats, patioSeats, adaAccessibleSeats },
    ibc: { diningOccupants: ibcDiningOccupants, kitchenOccupants: ibcKitchenOccupants, totalOccupantLoad },
    restrooms,
    clearances,
    operations: { peakCoversPerHour, estPeakHourlyRevUsd },
  };
}
