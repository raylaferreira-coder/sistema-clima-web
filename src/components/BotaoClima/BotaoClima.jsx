import styles from "./BotaoClima.module.css";

export function BotaoClima({ 
  children, 
  variant = "laranja", 
  type = "button", 
  onClick, 
  disabled = false, 
  ariaLabel,
  ...rest 
}) {

  const variantClass = styles[variant] || styles.laranja;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${styles.botao} ${variantClass}`}
      {...rest}
    >
      {children}
    </button>
  );
}