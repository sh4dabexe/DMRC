import faresData from '../data/fares.json';
import { FareBreakdown } from './types';

export interface FareSlab {
  minKm: number;
  maxKm: number;
  weekdayFare: number;
  sundayFare: number;
}

export interface FareCalculationOptions {
  isSundayOrHoliday?: boolean;
  departureTime?: string; // HH:MM
  isAirportExpress?: boolean;
  airportDistanceKm?: number;
  aquaDistanceKm?: number;
}

function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return (Number.isFinite(h) ? h : 10) * 60 + (Number.isFinite(m) ? m : 0);
}

/**
 * Checks if a given HH:MM time falls within configured weekday off-peak windows.
 */
export function isOffPeakTime(departureTime: string, isSundayOrHoliday: boolean): boolean {
  if (isSundayOrHoliday) return false;
  const minutes = parseTimeToMinutes(departureTime);
  return faresData.smartCard.offPeakWindowsWeekday.some((win) => {
    const startMin = parseTimeToMinutes(win.start);
    const endMin = parseTimeToMinutes(win.end);
    return minutes >= startMin && minutes < endMin;
  });
}

/**
 * Looks up a fare from a configured slab table in fares.json.
 */
function lookupSlabFare(
  distanceKm: number,
  slabs: FareSlab[],
  isSunday: boolean
): { fare: number; slabLabel: string } {
  if (slabs.length === 0) return { fare: 11, slabLabel: '0 to 2 km' };

  for (let i = 0; i < slabs.length; i++) {
    const slab = slabs[i];
    const isLast = i === slabs.length - 1;
    // DMRC slabs: 0–2 (<=2), 2–5 (>2 && <=5), ..., >32
    const matches =
      i === 0
        ? distanceKm <= slab.maxKm
        : isLast
        ? distanceKm > slab.minKm
        : distanceKm > slab.minKm && distanceKm <= slab.maxKm;

    if (matches) {
      const fare = isSunday ? slab.sundayFare : slab.weekdayFare;
      const slabLabel = isLast
        ? `Beyond ${slab.minKm} km`
        : `${slab.minKm} to ${slab.maxKm} km`;
      return { fare, slabLabel };
    }
  }

  const fallback = slabs[slabs.length - 1];
  return {
    fare: isSunday ? fallback.sundayFare : fallback.weekdayFare,
    slabLabel: `Beyond ${fallback.minKm} km`
  };
}

/**
 * Looks up Airport Express (Orange Line) fare from configured slabs.
 */
function lookupAirportSlabFare(distanceKm: number, isSunday: boolean): number {
  const slabs = faresData.airportExpressSlabs as FareSlab[];
  for (const slab of slabs) {
    if (distanceKm >= slab.minKm && distanceKm < slab.maxKm) {
      return isSunday ? slab.sundayFare : slab.weekdayFare;
    }
  }
  const last = slabs[slabs.length - 1];
  return isSunday ? last.sundayFare : last.weekdayFare;
}

/**
 * Centralized, configurable DMRC Fare Engine.
 * Reads all slabs, discounts, and off-peak windows from src/data/fares.json.
 */
export function calculateFare(
  distanceKm: number,
  options: FareCalculationOptions = {}
): FareBreakdown {
  const isSunday = Boolean(options.isSundayOrHoliday);
  const time = options.departureTime || '10:00';
  const isOffPeak = isOffPeakTime(time, isSunday);

  const airportKm = options.airportDistanceKm || 0;
  const aquaKm = options.aquaDistanceKm || 0;
  const regularKm = Math.max(0, distanceKm - airportKm - aquaKm);

  let tokenFare = 0;
  let slabApplied = '';
  let regularFarePart = 0;
  let airportFarePart = 0;
  let aquaFarePart = 0;
  let fareRuleNote = '';

  const regularSlabs = faresData.slabs as FareSlab[];

  if (options.isAirportExpress || airportKm > 0) {
    const targetAirportKm = airportKm > 0 ? airportKm : distanceKm;
    airportFarePart = lookupAirportSlabFare(targetAirportKm, isSunday);

    if (regularKm > 0) {
      const reg = lookupSlabFare(regularKm, regularSlabs, isSunday);
      regularFarePart = reg.fare;
      tokenFare = regularFarePart + airportFarePart;
      slabApplied = `Regular ${regularKm.toFixed(1)} km (₹${regularFarePart}) + Airport ${targetAirportKm.toFixed(1)} km (₹${airportFarePart})`;
      fareRuleNote = 'Combined DMRC regular network + Airport Express Line fare.';
    } else {
      tokenFare = airportFarePart;
      slabApplied = `Airport Express (${targetAirportKm.toFixed(1)} km)`;
      fareRuleNote = 'Dedicated Airport Express (Orange Line) distance slab.';
    }
  } else {
    const reg = lookupSlabFare(regularKm > 0 ? regularKm : distanceKm, regularSlabs, isSunday);
    regularFarePart = reg.fare;
    tokenFare = regularFarePart;
    slabApplied = reg.slabLabel;
    fareRuleNote = isSunday
      ? 'Official DMRC Sunday / Holiday discounted slab (shortest-route rule).'
      : 'Official DMRC weekday slab calculated from this route\'s rail-track distance.';
  }

  // NMRC Aqua Line uses a separate ticketing system
  if (aquaKm > 0) {
    const aquaLookup = lookupSlabFare(aquaKm, regularSlabs, isSunday);
    aquaFarePart = aquaLookup.fare;
    tokenFare += aquaFarePart;
    slabApplied += ` + Aqua Line ${aquaKm.toFixed(1)} km (₹${aquaFarePart})`;
    fareRuleNote = 'Includes separate NMRC Aqua Line ticket (Noida Sector 51–52 interchange).';
  }

  // Smart Card / NCMC discount calculation:
  // Base: 10% discount; Weekday Off-Peak: +10% additional (20% total)
  let discountPercent = faresData.smartCard.baseDiscountPercent;
  if (!isSunday && isOffPeak) {
    discountPercent += faresData.smartCard.offPeakAdditionalDiscountPercent;
  }

  // DMRC rounds Smart Card fare to nearest whole Rupee
  const smartCardFare = Math.round(tokenFare * (1 - discountPercent / 100));
  const smartCardSavings = Math.max(0, tokenFare - smartCardFare);

  return {
    tokenFare,
    smartCardFare,
    isSundayOrHoliday: isSunday,
    isOffPeak,
    discountAppliedPercent: discountPercent,
    currency: '₹',
    slabApplied,
    fareDistanceKm: Number(distanceKm.toFixed(1)),
    regularFarePart: regularFarePart || undefined,
    airportFarePart: airportFarePart || undefined,
    aquaFarePart: aquaFarePart || undefined,
    smartCardSavings,
    fareRuleNote
  };
}
