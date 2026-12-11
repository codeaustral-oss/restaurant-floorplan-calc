import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRestaurantPlan } from '../src/calc.mjs';

test('calculates standard 2400 sq ft casual dining layout with separate M/F restrooms', () => {
  const res = calculateRestaurantPlan({ totalSqFt: 2400, concept: 'casual_dining', servesAlcohol: true, avgCheckUsd: 35 });
  assert.equal(res.areas.fohSqFt, 1440);
  assert.equal(res.areas.bohSqFt, 960);
  assert.ok(res.seating.totalSeats >= 60 && res.seating.totalSeats <= 85);
  assert.equal(res.restrooms.singleUnisexAllowed, false);
  assert.ok(res.restrooms.maleWaterClosets >= 1 && res.restrooms.femaleWaterClosets >= 1);
  assert.ok(res.seating.adaAccessibleSeats >= Math.ceil(res.seating.totalSeats * 0.05));
});

test('small 350 sq ft coffee counter qualifies for IPC 403.2 single unisex restroom', () => {
  const res = calculateRestaurantPlan({ totalSqFt: 350, concept: 'qsr_counter', servesAlcohol: false });
  assert.equal(res.restrooms.singleUnisexAllowed, true);
  assert.equal(res.restrooms.unisexAccessible, 1);
});

test('patio square footage increases total seats and occupant load', () => {
  const base = calculateRestaurantPlan({ totalSqFt: 2000, patioSqFt: 0 });
  const withPatio = calculateRestaurantPlan({ totalSqFt: 2000, patioSqFt: 600 });
  assert.ok(withPatio.seating.patioSeats > 0);
  assert.ok(withPatio.seating.totalSeats > base.seating.totalSeats);
  assert.ok(withPatio.ibc.totalOccupantLoad > base.ibc.totalOccupantLoad);
});
