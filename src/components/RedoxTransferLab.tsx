import { useEffect, useState } from "react";
import { calculateElectronLedger } from "../domain/redoxTransfer";
const donorRows = [0, 1, 2, 3, 4];
export function RedoxTransferLab() {
  const [transferred, setTransferred] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const ledger = calculateElectronLedger();
  const complete = transferred === ledger.electronsGained;
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  useEffect(() => { if (reducedMotion) setPlaying(false); }, [reducedMotion]);
  useEffect(() => {
    if (!playing || reducedMotion || complete) return;
    const timer = window.setInterval(() => setTransferred(value => Math.min(ledger.electronsGained, value + 1)), 1100 / speed);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, complete, speed, ledger.electronsGained]);
  // Stop the timer as soon as the final electron has been transferred.
  useEffect(() => { if (complete) setPlaying(false); }, [complete]);
  function reset() { setPlaying(false); setTransferred(0); }
  function stepForward() { setTransferred(value => Math.min(ledger.electronsGained, value + 1)); }
  function stepBack() { setPlaying(false); setTransferred(value => Math.max(0, value - 1)); }
  return <section className="section redox-lab" aria-labelledby="redox-lab-title">
    <div className="section-heading">
      <div><span className="eyebrow">INTERACTIVE CHEMISTRY</span><h2 id="redox-lab-title">氧化还原：电子转移</h2><p>以酸性条件下高锰酸根氧化亚铁离子为例，逐个观察电子转移。</p></div>
      <span className={complete ? "redox-status complete" : "redox-status"} role="status">{complete ? "电子守恒 · 转移完成" : "电子转移进行中"}</span>
    </div>
    <div className="redox-visual">
      <svg className="redox-svg" viewBox="0 0 360 246" role="img" aria-labelledby="redox-svg-title redox-svg-desc">
        <title id="redox-svg-title">五个亚铁离子向一个高锰酸根离子转移五个电子</title>
        <desc id="redox-svg-desc">已转移 {transferred} 个电子，共需转移五个。亚铁离子由正二价变为正三价，高锰酸根中的锰由正七价变为正二价。</desc>
        <defs><marker id="redox-electron-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#d58a2d" /></marker></defs>
        <text x="52" y="15" className="redox-svg-heading" textAnchor="middle">亚铁离子</text>
        <text x="52" y="28" className="redox-svg-subheading" textAnchor="middle">Fe²⁺ → Fe³⁺</text>
        <text x="306" y="15" className="redox-svg-heading" textAnchor="middle">高锰酸根</text>
        <text x="306" y="28" className="redox-svg-subheading" textAnchor="middle">Mn(+7) → Mn(+2)</text>
        {donorRows.map((row) => {
          const y = 49 + row * 38;
          const done = row < transferred;
          // Aim every electron path at the MnO4- ion's circumference.
          const dx = 231, dy = 144 - y, distance = Math.hypot(dx, dy);
          const targetX = 306 - 27 * dx / distance;
          const targetY = 144 - 27 * dy / distance;
          return <g key={row}>
            <circle cx="52" cy={y} r="14" className={done ? "redox-donor oxidized" : "redox-donor"} />
            <text x="52" y={y + 4} textAnchor="middle" className="redox-ion-label">{done ? "Fe³⁺" : "Fe²⁺"}</text>
            <line x1="75" y1={y} x2={targetX} y2={targetY} className={done ? "redox-electron-path transferred" : "redox-electron-path"} markerEnd={done ? "url(#redox-electron-arrow)" : undefined} />
            {done ? <circle cx={(75 + targetX) / 2} cy={(y + targetY) / 2} r="5" className="redox-electron-dot" /> : <text x="180" y={y - 6} className="redox-pending" textAnchor="middle">e⁻</text>}
          </g>;
        })}
        <circle cx="306" cy="144" r="27" className={complete ? "redox-acceptor complete" : "redox-acceptor"} />
        <text x="306" y="149" textAnchor="middle" className="redox-acceptor-label">Mn</text>
        <text x="306" y="187" textAnchor="middle" className="redox-count-label">{transferred}/5 e⁻</text>
        <text x="180" y="238" textAnchor="middle" className="redox-svg-subheading">每个 Fe²⁺ 失去 1 e⁻；Mn(+7) 共得到 5 e⁻</text>
      </svg>
      <div className="redox-progress-wrap"><div className="redox-progress-label"><span>电子转移进度</span><strong>{transferred} / 5 e⁻</strong></div><div className="redox-progress-track" role="progressbar" aria-label="电子转移进度" aria-valuemin={0} aria-valuemax={5} aria-valuenow={transferred}><span style={{ width: `${transferred / 5 * 100}%` }} /></div></div>
    </div>
    <div className="redox-controls" aria-label="电子转移演示控制">
      <button className="secondary-button" onClick={() => setPlaying(value => !value)} disabled={reducedMotion || complete}>{playing ? "暂停" : "自动演示"}</button>
      <button className="secondary-button" onClick={stepBack} disabled={transferred === 0}>上一步</button>
      <button className="secondary-button" onClick={stepForward} disabled={complete}>转移下一个电子</button>
      <button className="secondary-button" onClick={reset}>重置</button>
      <label className="redox-speed">速度<select aria-label="电子转移速度" value={speed} onChange={event => setSpeed(Number(event.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="2">2×</option></select></label>
    </div>
    {reducedMotion ? <p className="force-motion-note" role="note">设备已开启减少动态效果：自动演示已关闭，可使用逐步控制。</p> : null}
    <div className="redox-chemistry">
      <div><span>氧化反应（失电子）</span><strong>Fe²⁺ → Fe³⁺ + e⁻</strong></div>
      <div><span>还原反应（得电子）</span><strong>MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O</strong></div>
      <div className="redox-conservation"><span>电子守恒检查</span><strong>{ledger.electronsLost} e⁻ 失去 = {ledger.electronsGained} e⁻ 得到</strong></div>
      <p>注意：这里的五个 Fe²⁺ 各失去一个电子；一个 Mn(+7) 得到五个电子。氧化剂是 MnO₄⁻，还原剂是 Fe²⁺。</p>
    </div>
    <p className="force-lab-note">本例为酸性条件下的离子反应示意；实际配平还需同时检查原子数和电荷守恒。</p>
  </section>;
}
