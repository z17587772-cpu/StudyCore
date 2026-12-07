export type ForceVector = { magnitude: number; angleDegrees: number };
export type VectorComponents = { x: number; y: number };
export type ResultantVector = VectorComponents & { magnitude: number; angleDegrees: number };
/** Convert a force in polar form (degrees, counter-clockwise from +x) to components. */
export function forceComponents(force: ForceVector): VectorComponents {
  const radians = (force.angleDegrees * Math.PI) / 180;
  return { x: force.magnitude * Math.cos(radians), y: force.magnitude * Math.sin(radians) };
}
/** Add forces that act at the same point. */
export function addForces(forces: ForceVector[]): ResultantVector {
  const total = forces.reduce((sum, force) => {
    const components = forceComponents(force);
    return { x: sum.x + components.x, y: sum.y + components.y };
  }, { x: 0, y: 0 });
  const magnitude = Math.hypot(total.x, total.y);
  return { ...total, magnitude, angleDegrees: magnitude < 1e-10 ? 0 : (Math.atan2(total.y, total.x) * 180) / Math.PI };
}
export function isInEquilibrium(resultant: ResultantVector, tolerance = 0.05): boolean {
  return resultant.magnitude <= tolerance;
}
