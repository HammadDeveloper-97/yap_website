export default function Arcs() {
  const r = [90, 150, 210, 270, 330, 390, 450, 510];
  return (
    <svg className="arcs" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">
      {r.map((v, i) => (<circle key={v} cx="500" cy="500" r={v} fill="none" stroke="#D5B36A" strokeOpacity={0.34 - i * 0.03} strokeWidth="1.2" />))}
    </svg>
  );
}
