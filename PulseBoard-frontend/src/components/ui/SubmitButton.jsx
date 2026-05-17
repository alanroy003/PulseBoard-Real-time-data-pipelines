// src/components/ui/SubmitButton.jsx
export default function SubmitButton({ loading, children, loadingText }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full bg-indigo-600 text-white py-3 rounded-xl
                 text-sm font-semibold hover:bg-indigo-700
                 disabled:opacity-60 disabled:cursor-not-allowed
                 transition active:scale-[0.99] flex items-center
                 justify-center gap-2 mt-1"
    >
      {loading ? (
        <>
          <span className="w-4 h-4 border-2 border-white
                           border-t-transparent rounded-full animate-spin" />
          {loadingText ?? 'Please wait…'}
        </>
      ) : children}
    </button>
  )
}