// Проста кнопка: усі пропси (onClick, disabled, className...) передаються в <button>
const PrimaryButton = ({ children, type = 'button', ...props }) => {
  return (
    <button type={type} {...props}>
      {children}
    </button>
  );
};

export default PrimaryButton;
