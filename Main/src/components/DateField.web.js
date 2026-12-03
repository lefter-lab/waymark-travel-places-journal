export default function DateField({ value, onChange }) {
  return <input type="date" aria-label="Date" value={value} onChange={event => onChange(event.target.value)}
    style={{ font: 'inherit', padding: 10, border: '1px solid #8B9991', borderRadius: 8 }} />;
}
