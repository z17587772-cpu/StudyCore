export type ElectronLedger = {
  electronsLost: number;
  electronsGained: number;
  isBalanced: boolean;
};
/**
 * Compare electron loss by iron(II) with electron gain by permanganate.
 * In acidic solution Mn(+7) gains 5 e- per Mn; each Fe(+2) loses 1 e-.
 */
export function calculateElectronLedger(
  ironIonCount = 5,
  electronsLostPerIron = 1,
  electronsGainedByManganese = 5,
): ElectronLedger {
  if (![ironIonCount, electronsLostPerIron, electronsGainedByManganese].every(Number.isFinite)
    || ironIonCount < 0 || electronsLostPerIron < 0 || electronsGainedByManganese < 0) {
    throw new RangeError("Electron counts must be finite, non-negative numbers.");
  }
  const electronsLost = ironIonCount * electronsLostPerIron;
  return {
    electronsLost,
    electronsGained: electronsGainedByManganese,
    isBalanced: Math.abs(electronsLost - electronsGainedByManganese) < 1e-9,
  };
}
