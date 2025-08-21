export const Input = ({
  id,
  type,
  placeholder,
  icon: Icon,
  value,
  onChange,
}) => (
  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Icon className="h-5 w-5 text-slate-500" />
    </div>
    <input
      id={id}
      name={id}
      type={type}
      required
      className="w-full pl-10 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  </div>
);
