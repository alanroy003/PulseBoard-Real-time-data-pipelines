// src/components/ui/FormInput.jsx
export default function FormInput({
  label, name, type = 'text', value,
  onChange, placeholder, error,
  autoFocus = false, required = false,
}) {
  return (
    <div>
      <label htmlFor={name}
        className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`w-full border rounded-xl px-4 py-3 text-sm transition
          focus:outline-none focus:ring-2 focus:ring-indigo-100
          ${error
            ? 'border-red-300 bg-red-50 focus:border-red-400'
            : 'border-gray-200 bg-white focus:border-indigo-400'
          }`}
      />
      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  )
}