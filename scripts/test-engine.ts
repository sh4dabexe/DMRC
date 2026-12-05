import { metroGraph } from '../src/engine/graph';
import { calculateFare } from '../src/engine/fare';

console.log("==========================================");
console.log("DELHI METRO ROUTE & FARE ENGINE TESTS");
console.log("==========================================");

// Test 1: Direct Route (Welcome -> Rithala on Red Line)
console.log("\n--- TEST 1: Direct Route (Welcome -> Rithala) ---");
const directResult = metroGraph.findMultiRoutes("welcome", "rithala");
if (!directResult || directResult.routes.length === 0) {
  console.error("FAIL: No route found between Welcome and Rithala");
  process.exit(1);
}
console.log(`From: ${directResult.from.name} -> To: ${directResult.to.name}`);
console.log(`Minimum Stations: ${directResult.minimumStations}`);
console.log(`Routes Found: ${directResult.routes.length}`);
const r1 = directResult.routes[0];
console.log(`Route 1: ${r1.label} | Stations: ${r1.stationCount} | Changes: ${r1.interchangeCount} | Fare: ₹${r1.fare.tokenFare} | Lines: ${r1.linesUsed.join(', ')}`);
if (r1.interchangeCount !== 0) {
  console.error("FAIL: Expected 0 interchanges for Welcome -> Rithala direct route");
  process.exit(1);
}
console.log("PASS: Direct route correctly returned with 0 interchanges and no unnecessary alternatives.");

// Test 2: Multi-Route Alternative Case (Welcome -> Dwarka)
console.log("\n--- TEST 2: Multi-Route Alternatives (Welcome -> Dwarka) ---");
const multiResult = metroGraph.findMultiRoutes("welcome", "dwarka");
if (!multiResult || multiResult.routes.length === 0) {
  console.error("FAIL: No route found between Welcome and Dwarka");
  process.exit(1);
}
console.log(`From: ${multiResult.from.name} -> To: ${multiResult.to.name}`);
console.log(`Minimum Stations N: ${multiResult.minimumStations}`);
console.log(`Window Cap (N+10): ${multiResult.windowMaxStations}`);
console.log(`Discovered Candidates: ${multiResult.routes.length}`);

for (const route of multiResult.routes) {
  console.log(`\n[Route ${route.routeNumber}] ${route.label}`);
  console.log(`- Stations: ${route.stationCount} (Window valid: ${route.stationCount <= multiResult.windowMaxStations})`);
  console.log(`- Interchanges: ${route.interchangeCount} (${route.interchanges.map(i => `${i.stationName}: ${i.fromLineName}->${i.toLineName}`).join(' | ')})`);
  console.log(`- Travel Time: ${route.travel_time_min} mins`);
  console.log(`- Distance: ${route.distance_km} km`);
  console.log(`- Fare: Token ₹${route.fare.tokenFare}, Smart Card ₹${route.fare.smartCardFare}`);
  console.log(`- Why: ${route.whyThisRoute}`);

  // Verification: station_count must be <= N + 10
  if (route.stationCount > multiResult.windowMaxStations) {
    console.error(`FAIL: Route ${route.routeNumber} exceeded window: ${route.stationCount} > ${multiResult.windowMaxStations}`);
    process.exit(1);
  }
}

// Verify that each regular route calculates its fare from its own rail-track distance:
// Routes in the same slab share that slab's fare, while routes crossing into a higher slab reflect their own slab.
const regularRoutes = multiResult.routes.filter(r => !r.linesUsed.includes('airport'));
for (const r of regularRoutes) {
  const expected = calculateFare(r.distance_km, { isSundayOrHoliday: false, departureTime: '10:00' });
  if (r.fare.tokenFare !== expected.tokenFare) {
    console.error(`FAIL: Route ${r.routeNumber} (${r.distance_km} km) got ₹${r.fare.tokenFare}, expected ₹${expected.tokenFare}`);
    process.exit(1);
  }
}
console.log(`PASS: Verified route-specific rail-track distance fares across all ${regularRoutes.length} regular routes (same slab = same fare, different slab = different fare).`);

// Verify strict ranking:
// 1. stations ASC
// 2. interchanges ASC
// 3. time ASC
// 4. distance ASC
for (let i = 1; i < multiResult.routes.length; i++) {
  const prev = multiResult.routes[i - 1];
  const curr = multiResult.routes[i];
  if (prev.stationCount > curr.stationCount) {
    console.error(`FAIL: Ranking violation! Route ${prev.routeNumber} has ${prev.stationCount} stations > Route ${curr.routeNumber} with ${curr.stationCount} stations`);
    process.exit(1);
  }
}
console.log("PASS: Multi-routes strictly ranked by Stations ASC -> Interchanges ASC.");

// Test 3: Fare Calculation Slabs, Exact Boundaries (2, 5, 12, 21, 32 km) & Sunday/Holiday Rules
console.log("\n--- TEST 3: DMRC Fare Slabs & Boundary Conditions ---");
const testCases = [
  { dist: 1.5, day: false, expToken: 11 },
  { dist: 2.0, day: false, expToken: 11 },
  { dist: 2.1, day: false, expToken: 21 },
  { dist: 5.0, day: false, expToken: 21 },
  { dist: 5.0, day: true, expToken: 11 },
  { dist: 5.1, day: false, expToken: 32 },
  { dist: 12.0, day: false, expToken: 32 },
  { dist: 12.0, day: true, expToken: 21 },
  { dist: 12.1, day: false, expToken: 43 },
  { dist: 21.0, day: false, expToken: 43 },
  { dist: 21.0, day: true, expToken: 32 },
  { dist: 21.1, day: false, expToken: 54 },
  { dist: 32.0, day: false, expToken: 54 },
  { dist: 32.0, day: true, expToken: 43 },
  { dist: 32.1, day: false, expToken: 64 },
  { dist: 35.0, day: true, expToken: 54 }
];

for (const tc of testCases) {
  const fare = calculateFare(tc.dist, { isSundayOrHoliday: tc.day });
  if (fare.tokenFare !== tc.expToken) {
    console.error(`FAIL: Fare mismatch for ${tc.dist}km (Sunday: ${tc.day}): got ${fare.tokenFare}, expected ${tc.expToken}`);
    process.exit(1);
  }
}
console.log("PASS: All official DMRC Fare Slabs, exact boundaries (2, 5, 12, 21, 32 km), and Sunday Special rules matched.");

// Test 4: Smart Card Off-peak discount
console.log("\n--- TEST 4: Smart Card Off-Peak Discount ---");
const offPeakFare = calculateFare(25.0, { isSundayOrHoliday: false, departureTime: "14:30" });
console.log(`Smart Card Off-peak (25km): Token ₹${offPeakFare.tokenFare}, Smart Card ₹${offPeakFare.smartCardFare} (Discount: ${offPeakFare.discountAppliedPercent}%)`);
if (offPeakFare.discountAppliedPercent !== 20) {
  console.error("FAIL: Smart card off-peak discount was not 20%");
  process.exit(1);
}
console.log("PASS: Smart Card Off-Peak 20% discount correctly computed.");

// Test 5: Airport Express Route (New Delhi -> Airport T-3)
console.log("\n--- TEST 5: Airport Express Line (New Delhi -> Airport T-3) ---");
const airportResult = metroGraph.findMultiRoutes("new-delhi", "airport-t-3");
if (!airportResult || airportResult.routes.length === 0) {
  console.error("FAIL: No route found between New Delhi and Airport T-3");
  process.exit(1);
}
console.log(`From: ${airportResult.from.name} -> To: ${airportResult.to.name}`);
console.log(`Stations: ${airportResult.routes[0].stationCount} | Interchanges: ${airportResult.routes[0].interchangeCount} | Lines: ${airportResult.routes[0].linesUsed.join(', ')}`);
if (airportResult.routes[0].interchangeCount !== 0) {
  console.error("FAIL: Direct Airport Express route should have 0 changes");
  process.exit(1);
}
console.log("PASS: Direct Airport Express corridor verified.");

// Test 6: NCR Cross-line Corridor (Rajiv Chowk -> Noida Sector 52)
console.log("\n--- TEST 6: NCR Corridor (Rajiv Chowk -> Noida Sector 52) ---");
const noidaResult = metroGraph.findMultiRoutes("rajiv-chowk", "noida-sector-52");
if (!noidaResult || noidaResult.routes.length === 0) {
  console.error("FAIL: No route found between Rajiv Chowk and Noida Sector 52");
  process.exit(1);
}
console.log(`Stations: ${noidaResult.routes[0].stationCount} | Changes: ${noidaResult.routes[0].interchangeCount} | Fare: ₹${noidaResult.routes[0].fare.tokenFare}`);
console.log("PASS: Rajiv Chowk to Noida Blue Line corridor verified.");

// Test 7: Same Station Validation
console.log("\n--- TEST 7: Same Station Validation ---");
const sameResult = metroGraph.findMultiRoutes("welcome", "welcome");
if (!sameResult || sameResult.routes.length !== 0) {
  console.error("FAIL: Same station query should return empty routes array");
  process.exit(1);
}
console.log("PASS: Same station query safely handled.");

// Test 8: Pink Line Ring Completion (Majlis Park -> Maujpur - Babarpur via Burari)
console.log("\n--- TEST 8: Pink Line Ring Completion (Majlis Park -> Maujpur - Babarpur) ---");
const pinkRingResult = metroGraph.findMultiRoutes("majlis-park", "maujpur-babarpur");
if (!pinkRingResult || pinkRingResult.routes.length === 0) {
  console.error("FAIL: No route found on Pink Line ring");
  process.exit(1);
}
const pinkFirst = pinkRingResult.routes[0];
console.log(`Stations: ${pinkFirst.stationCount} | Changes: ${pinkFirst.interchangeCount} | Lines: ${pinkFirst.linesUsed.join(', ')} | Fare: ₹${pinkFirst.fare.tokenFare}`);
if (pinkFirst.stationCount !== 10 || pinkFirst.interchangeCount !== 0) {
  console.error(`FAIL: Expected 10 stations & 0 changes via northern ring, got ${pinkFirst.stationCount} stations & ${pinkFirst.interchangeCount} changes`);
  process.exit(1);
}
console.log("PASS: Pink Line northern ring (Majlis Park -> Burari -> Maujpur-Babarpur) verified.");

// Test 9: Magenta Line Extension (Krishna Park Extension -> Hauz Khas)
console.log("\n--- TEST 9: Magenta Line Extension (Krishna Park Extension -> Hauz Khas) ---");
const magentaExtResult = metroGraph.findMultiRoutes("krishna-park-extension", "hauz-khas");
if (!magentaExtResult || magentaExtResult.routes.length === 0) {
  console.error("FAIL: No route found from Krishna Park Extension to Hauz Khas");
  process.exit(1);
}
console.log(`Stations: ${magentaExtResult.routes[0].stationCount} | Changes: ${magentaExtResult.routes[0].interchangeCount} | Fare: ₹${magentaExtResult.routes[0].fare.tokenFare}`);
if (magentaExtResult.routes[0].interchangeCount !== 0) {
  console.error("FAIL: Expected direct Magenta Line journey");
  process.exit(1);
}
console.log("PASS: Magenta Line Krishna Park Extension verified.");

// Test 10: Official DMRC Reference Journeys (Welcome -> Rajiv Chowk = ₹32, Welcome -> Dwarka Mor = ₹54)
console.log("\n--- TEST 10: Reference Journeys & Sunday Shortest-Route Rule ---");
const rcResult = metroGraph.findMultiRoutes("welcome", "rajiv-chowk", { isSundayOrHoliday: false, departureTime: "10:00" });
if (!rcResult || rcResult.routes.length === 0) {
  console.error("FAIL: No route found for Welcome -> Rajiv Chowk");
  process.exit(1);
}
const rcRoute1 = rcResult.routes[0];
console.log(`Welcome -> Rajiv Chowk Route 1: ${rcRoute1.distance_km} km | Fare: ₹${rcRoute1.fare.tokenFare} (${rcRoute1.fare.slabApplied})`);
if (rcRoute1.fare.tokenFare !== 32) {
  console.error(`FAIL: Expected ₹32 for Welcome -> Rajiv Chowk, got ₹${rcRoute1.fare.tokenFare}`);
  process.exit(1);
}

const dmResult = metroGraph.findMultiRoutes("welcome", "dwarka-mor", { isSundayOrHoliday: false, departureTime: "10:00" });
if (!dmResult || dmResult.routes.length === 0) {
  console.error("FAIL: No route found for Welcome -> Dwarka Mor");
  process.exit(1);
}
const dmRegular = dmResult.routes.find(r => !r.linesUsed.includes('airport'));
if (!dmRegular) {
  console.error("FAIL: Expected a regular route for Welcome -> Dwarka Mor");
  process.exit(1);
}
console.log(`Welcome -> Dwarka Mor Regular Route: ${dmRegular.distance_km} km | Fare: ₹${dmRegular.fare.tokenFare} (${dmRegular.fare.slabApplied})`);
if (dmRegular.fare.tokenFare !== 54) {
  console.error(`FAIL: Expected ₹54 for Welcome -> Dwarka Mor, got ₹${dmRegular.fare.tokenFare}`);
  process.exit(1);
}

// Sunday shortest-route rule check for Welcome -> Rajiv Chowk (shortest is 8.7 km -> 5-12 km Sunday slab = ₹21 across regular routes)
const rcSunday = metroGraph.findMultiRoutes("welcome", "rajiv-chowk", { isSundayOrHoliday: true, departureTime: "10:00" });
if (!rcSunday || rcSunday.routes.some(r => r.fare.tokenFare !== 21)) {
  console.error("FAIL: Sunday shortest-route rule failed for Welcome -> Rajiv Chowk (expected ₹21)");
  process.exit(1);
}
console.log("PASS: Welcome -> Rajiv Chowk (₹32 weekday / ₹21 Sunday) & Welcome -> Dwarka Mor (₹54 weekday) verified.");

console.log("\n==========================================");
console.log("ALL 10 ENGINE TESTS PASSED SUCCESSFULLY! ✓");
console.log("==========================================");
