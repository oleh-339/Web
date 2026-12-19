// Випадаючий список. options — масив об'єктів { value, label }
const Select = ({ value, onChange, options, className }) => {
  return (
    <select value={value} onChange={onChange} className={className}>
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          style={{ background: 'var(--panel)' }}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default Select;
