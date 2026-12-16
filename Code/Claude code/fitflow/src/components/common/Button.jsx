import { motion } from 'framer-motion';

export default function Button({
  children,
  variant = 'primary',
  disabled = false,
  onClick,
  style = {},
  color = '#0A84FF',
}) {
  const variants = {
    primary: {
      background: color,
      color: '#fff',
      border: 'none',
    },
    secondary: {
      background: 'rgba(120,120,128,0.24)',
      color: '#fff',
      border: 'none',
    },
    ghost: {
      background: 'transparent',
      color: color,
      border: 'none',
    },
  };

  return (
    <motion.button
      whileHover={!disabled ? { opacity: 0.88 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: '14px 20px',
        borderRadius: '13px',
        fontSize: '17px',
        fontWeight: '600',
        fontFamily: 'inherit',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.35 : 1,
        transition: 'opacity 0.15s ease',
        letterSpacing: '-0.2px',
        ...variants[variant],
        ...style,
      }}
    >
      {children}
    </motion.button>
  );
}
