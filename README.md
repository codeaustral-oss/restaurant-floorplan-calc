# Restaurant Floor Plan, Seating & Restroom Code Calculator

[![CI](https://github.com/codeaustral-oss/restaurant-floorplan-calc/actions/workflows/ci.yml/badge.svg)](https://github.com/codeaustral-oss/restaurant-floorplan-calc/actions/workflows/ci.yml)

> **Live Web App (Free, Zero Login):** https://codeaustral-oss.github.io/restaurant-floorplan-calc/

An open-source, zero-dependency browser calculator and JavaScript engine for hospitality founders, architects, and kitchen planners checking **IBC Table 1004.5** seating occupancy, **IPC Table 403.1** restroom fixtures, **ADA 2010** accessible seating & aisle clearances, and **Front-of-House / Kitchen space splits** before signing a commercial lease.

## Features

- **6 Concept Presets:** Casual Full-Service, Fine Dining, Fast Casual, Café/Bakery, Cocktail Bar/Taproom, Counter/QSR
- **IBC Occupant Load:** Computes dining room (15 sq ft net) + kitchen/BOH (200 sq ft gross) occupant loads
- **IPC Restroom Fixture Calculator:** Flags IPC 403.2 Exception 2 (≤15 occupants = 1 single-user accessible unisex restroom) vs. separate male/female fixture ratios (1 WC per 75 occupants per sex, 1 lavatory per 200 per sex)
- **ADA Clearances & Accessible Seats:** Calculates required ≥5% wheelchair-accessible seating + 36" ADA path, 42" service aisle, 48" kitchen cookline, and 60" restroom turning circle
- **Peak-Hour Revenue Estimate + Export:** Download structured JSON specs or print a clean lease-review sheet

## Programmatic Usage

```js
import { calculateRestaurantPlan } from './src/calc.mjs';

const plan = calculateRestaurantPlan({
  totalSqFt: 2400,
  concept: 'casual_dining',
  patioSqFt: 400,
  servesAlcohol: true,
  avgCheckUsd: 35,
});

console.log(plan.seating, plan.restrooms, plan.operations);
```

## Run Tests

```bash
npm test
```

## Related Open Data & Tools

- [restaurant-code-standards](https://github.com/codeaustral-oss/restaurant-code-standards) — MIT open JSON/CSV dataset of IBC, IPC, ADA, and NFPA hospitality codes
- [Wobistro](https://wobistro.com/) — Walk through your editable 3D restaurant, commercial kitchen, and bar layout in the browser

## License

MIT — © 2026 [CodeAustral LLC](https://codeaustral.com/)
