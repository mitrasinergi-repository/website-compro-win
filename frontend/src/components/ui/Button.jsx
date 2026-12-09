export default function Button({
    children,
    variant = 'primary',
    className = '',
    type = 'button',
    ...props
}) {
    const variants = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700',
        secondary:
            'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
        danger: 'bg-red-600 text-white hover:bg-red-700',
    };

    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${variants[variant] || variants.primary} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
