export default function IntervalToggle({ value, onChange }) {
  return (
    <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
      {['1H','6H','1D','7D','30D'].map(o => (
        <button key={o} onClick={() => onChange(o)}
          className={`px-3 py-1 text-sm rounded-lg transition-all ${value===o?'bg-white shadow text-indigo-600 font-semibold':'text-gray-500'}`}>
          {o}
        </button>
      ))}
    </div>
  )
}