export default function Input({ label, error, className = '', ...props }) {
    return (
        <label className="block space-y-1.5">
            {label && (
                <span className="block text-sm font-medium text-slate-700">
                    {label}
                </span>
            )}
            <input
                className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none ${className}`}
                {...props}
            />
            {error && <span className="block text-xs text-red-600">{error}</span>}
        </label>
    );
}
