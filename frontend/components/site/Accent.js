/**
 * Renders a heading where *text in asterisks* (or the `highlight` phrase) is shown
 * in the italic serif accent style.
 */
export default function Accent({ text = '', highlight, light = false, auto = false }) {
  const cls = light ? 'accent accent-light' : 'accent';
  if (highlight && text.includes(highlight)) {
    const [a, ...rest] = text.split(highlight);
    return (
      <>
        {a}
        <span className={cls}>{highlight}</span>
        {rest.join(highlight)}
      </>
    );
  }
  if (auto && !String(text).includes('*')) {
    // accent the last word automatically, e.g. "Featured properties" → Featured *properties*
    const m = String(text).match(/^(.*\s)(\S+?)([?.!]?)$/);
    if (m) return (<>{m[1]}<span className={cls}>{m[2]}</span>{m[3]}</>);
  }
  const parts = String(text).split(/\*([^*]+)\*/g);
  return parts.map((p, i) => (i % 2 ? <span key={i} className={cls}>{p}</span> : p));
}
