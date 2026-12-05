# MetroFlow — Critical Fare Calculation Correction

Act as a senior transportation software engineer.

The fare calculation logic in MetroFlow is still producing incorrect results despite the previous fare-engine implementation.

Examples:

| Journey | Expected fare | Current fare |
|---|---:|---:|
| Welcome → Rajiv Chowk | ₹32 | ₹43 |
| Welcome → Dwarka Mor | ₹54 | ₹64 |

These are the expected regular weekday token fares for the journeys.

## 1. Official Source

Use the official DMRC fare page:

https://delhimetrorail.com/fare

Also inspect:

https://new.delhimetrorail.com/

The official fare calculator supports:
- Shortest Route
- Minimum Interchange
- Lowest Fare

Do not use outdated fare formulas or unofficial fare tables as the source of truth.

## 2. Correct Fare Slabs

Implement the following official fare configuration:

| Distance | Weekday | Sunday/Holiday |
|---|---:|---:|
| 0–2 km | ₹11 | ₹11 |
| 2–5 km | ₹21 | ₹11 |
| 5–12 km | ₹32 | ₹21 |
| 12–21 km | ₹43 | ₹32 |
| 21–32 km | ₹54 | ₹43 |
| Above 32 km | ₹64 | ₹54 |

## 3. Investigate the Actual Bug

Do not simply change the displayed fare.

Inspect:

1. How station-to-station distances are stored.
2. Whether edge distances are accurate.
3. Whether route distance is being summed correctly.
4. Whether interchange walking distance is incorrectly included.
5. Whether distance is calculated using geographic coordinates instead of rail-track distance.
6. Whether the wrong route is being used for fare calculation.
7. Whether fare slabs have incorrect boundary conditions.
8. Whether the frontend is displaying a stale cached fare.

Find the actual root cause before modifying the implementation.

## 4. Route-Specific Fare

Every route must have its own calculated distance and fare.

For example:

Route A:
- Calculate its actual track distance.
- Find its applicable fare slab.
- Calculate its fare.

Route B:
- Calculate its own actual track distance.
- Find its applicable fare slab.
- Calculate its fare independently.

Two routes may legitimately have the same fare if they fall within the same fare slab.

Never force different fares simply because the routes are different.

## 5. Important Distance Rules

- Sum actual railway segment distances.
- Do not use straight-line station coordinates.
- Do not use station count as a substitute for distance.
- Do not add transfer walking distance to fare distance unless official DMRC rules explicitly require it.
- Do not calculate fare from the shortest route when displaying a different selected route, except where official fare rules explicitly prescribe shortest-route pricing.
- For Sunday/national-holiday special token fares, follow DMRC's shortest-route rule.

## 6. Validation Tests

Add automated tests for:

- Welcome → Rajiv Chowk: expected ₹32 weekday token fare.
- Welcome → Dwarka Mor: expected ₹54 weekday token fare.
- Distances at 2, 5, 12, 21 and 32 km boundaries.
- Sunday and national-holiday fares.
- Different alternative routes.
- Routes falling in the same fare slab.
- Routes falling in different fare slabs.

Verify actual route distances against reliable DMRC data before passing the example tests.

## 7. Final Requirements

- Centralize fare logic.
- Keep fare data configurable and versioned.
- Remove obsolete fare formulas.
- Eliminate duplicated fare calculations.
- Update route cards immediately when the selected route changes.
- Show the calculated distance and fare slab in the expanded fare breakdown.
- Clearly distinguish estimated values from verified official fares.

Do not hardcode the two expected journey fares as station-specific exceptions.

Fix the underlying distance and fare calculation.

Run all tests and report the actual root cause and modified files.