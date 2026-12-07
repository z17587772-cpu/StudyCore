import { useEffect, useMemo, useState } from "react";
import { addForces, isInEquilibrium, type ForceVector } from "../domain/vectors";
const initialForces: [ForceVector, ForceVector] = [{ magnitude: 10, angleDegrees: 0 }, { magnitude: 10, angleDegrees: 180 }];
// The maximum resultant is 40 N; 2.4 px/N leaves room for the SVG arrow marker on every axis.
const point = { x: 160, y: 120 }, scale = 2.4;
function endpoint(force: ForceVector) {
  const radians = (force.angleDegrees * Math.PI) / 180;
  return { x: point.x + force.magnitude * Math.cos(radians) * scale, y: point.y - force.magnitude * Math.sin(radians) * scale };
}
function format(value: number) { return Math.abs(value) < 0.005 ? "0.00" : value.toFixed(2); }
export function ForceResultantLab() {
  const [forces, setForces] = useState<[ForceVector, ForceVector]>(initialForces);
  const [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1), [reducedMotion, setReducedMotion] = useState(false);
  const resultant = useMemo(() => addForces(forces), [forces]), equilibrium = isInEquilibrium(resultant);
  const endpoints = forces.map(endpoint), resultEnd = { x: point.x + resultant.x * scale, y: point.y - resultant.y * scale };
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update(); query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  useEffect(() => { if (reducedMotion) setPlaying(false); }, [reducedMotion]);
  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = window.setInterval(() => setForces(current => [current[0], { ...current[1], angleDegrees: (current[1].angleDegrees + 5) % 360 }]), 1000 / speed);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, speed]);
  function updateForce(index: 0 | 1, patch: Partial<ForceVector>) {
    setForces(current => current.map((force, i) => i === index ? { ...force, ...patch } : force) as [ForceVector, ForceVector]);
  }
  function reset() { setPlaying(false); setForces(initialForces.map(force => ({ ...force })) as [ForceVector, ForceVector]); }
  return <section className="section force-lab" aria-labelledby="force-lab-title">
    <div className="section-heading"><div><span className="eyebrow">INTERACTIVE PHYSICS</span><h2 id="force-lab-title">共点力合成与平衡</h2><p>改变两个力的大小和方向，观察合力如何变化。</p></div>
      <span className={equilibrium ? "force-status balanced" : "force-status"} role="status">{equilibrium ? "合力为零 · 平衡" : "合力不为零"}</span>
    </div>
    <div className="force-lab-layout">
      <div className="force-visual">
        <svg className="force-svg" viewBox="0 0 320 240" role="img" aria-labelledby="force-svg-title force-svg-desc">
          <title id="force-svg-title">两个共点力及其合力矢量图</title>
          <desc id="force-svg-desc">F1 为 {forces[0].magnitude} 牛、方向 {forces[0].angleDegrees} 度；F2 为 {forces[1].magnitude} 牛、方向 {forces[1].angleDegrees} 度；合力大小 {format(resultant.magnitude)} 牛。</desc>
          <defs>
            <marker id="force-arrow-blue" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#3478f6" /></marker>
            <marker id="force-arrow-orange" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#e69a35" /></marker>
            <marker id="force-arrow-purple" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#8b68d8" /></marker>
          </defs>
          <path d="M18 120 H302 M160 14 V226" className="force-axis" />
          <path d="M296 116 L302 120 L296 124 M156 20 L160 14 L164 20" className="force-axis-tip" />
          <text x="293" y="110" className="force-axis-label">x</text><text x="170" y="20" className="force-axis-label">y</text>
          <circle cx={point.x} cy={point.y} r="4" className="force-origin" />
          <line x1={point.x} y1={point.y} x2={endpoints[0].x} y2={endpoints[0].y} className="force-vector force-one" markerEnd="url(#force-arrow-blue)" />
          <line x1={point.x} y1={point.y} x2={endpoints[1].x} y2={endpoints[1].y} className="force-vector force-two" markerEnd="url(#force-arrow-orange)" />
          {resultant.magnitude > 0.05 ? <line x1={point.x} y1={point.y} x2={resultEnd.x} y2={resultEnd.y} className="force-vector force-result" markerEnd="url(#force-arrow-purple)" /> : null}
          <text x={Math.min(292, Math.max(22, endpoints[0].x + 8))} y={Math.min(218, Math.max(24, endpoints[0].y - 8))} className="force-label">F₁</text>
          <text x={Math.min(292, Math.max(22, endpoints[1].x + 8))} y={Math.min(218, Math.max(24, endpoints[1].y - 8))} className="force-label">F₂</text>
          {resultant.magnitude > 0.05 ? <text x={Math.min(292, Math.max(22, resultEnd.x + 8))} y={Math.min(218, Math.max(24, resultEnd.y - 8))} className="force-label result-label">R</text> : null}
        </svg>
        <div className="force-legend"><span><i className="legend-one" />F₁</span><span><i className="legend-two" />F₂</span><span><i className="legend-result" />合力 R</span></div>
      </div>
      <div className="force-controls">{forces.map((force, index) => <fieldset className="force-control-group" key={index}>
        <legend>力 F{index + 1}</legend>
        <label><span>大小 <output>{force.magnitude.toFixed(0)} N</output></span><input aria-label={`力 F${index + 1} 大小`} type="range" min="0" max="20" step="1" value={force.magnitude} onChange={event => updateForce(index as 0 | 1, { magnitude: Number(event.target.value) })} /></label>
        <label><span>方向 <output>{force.angleDegrees}°</output></span><input aria-label={`力 F${index + 1} 方向`} type="range" min="0" max="360" step="5" value={force.angleDegrees} onChange={event => updateForce(index as 0 | 1, { angleDegrees: Number(event.target.value) })} /></label>
      </fieldset>)}
        <div className="force-result-panel" aria-live="polite"><div><span>合力大小</span><strong>{format(resultant.magnitude)} <small>N</small></strong></div>
          <div><span>合力方向</span><strong>{resultant.magnitude < 0.05 ? "—" : `${format((resultant.angleDegrees + 360) % 360)}°`}</strong></div>
          <p>Rₓ = {format(resultant.x)} N　·　Rᵧ = {format(resultant.y)} N</p>
        </div>
      </div>
    </div>
    <div className="force-playback" aria-label="演示控制">
      <button className="secondary-button" onClick={() => setPlaying(value => !value)} disabled={reducedMotion}>{playing ? "暂停" : "播放"}</button>
      <button className="secondary-button" onClick={() => { setPlaying(false); updateForce(1, { angleDegrees: (forces[1].angleDegrees + 15) % 360 }); }}>单步 +15°</button>
      <button className="secondary-button" onClick={reset}>重置</button>
      <label className="force-speed">速度<select aria-label="演示速度" value={speed} onChange={event => setSpeed(Number(event.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
    </div>
    {reducedMotion ? <p className="force-motion-note" role="note">设备已开启减少动态效果：自动播放已关闭，你仍可使用单步控制观察变化。</p> : null}
    <p className="force-lab-note">提示：当两个力大小相等、方向相反时，合力为零，物体处于平衡状态（此处只演示共点力的合成结果）。</p>
  </section>;
}
