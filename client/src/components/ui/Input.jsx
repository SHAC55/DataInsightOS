const Input = ({
  label,
  error,
  id,
  ...props
}) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}

      <input
        id={id}
        {...props}
        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition
          ${
            error
              ? "border-red-400 focus:border-red-500"
              : "border-slate-300 focus:border-slate-900"
          }
        `}
      />

      {error && (
        <p className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;