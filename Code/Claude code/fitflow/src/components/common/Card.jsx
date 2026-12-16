import { motion } from 'framer-motion';

export default function Card({ children, onClick, selected = false, accentColor = '#0A84FF', className = '' }) {
  return (
    <motion.div
      onClick={onClick}
      whileTap={onClick ? { scale: 0.98 } : {}}
      style={{
        background: selected ? `${accentColor}18` : '#1C1C1E',
        border: selected ? `1.5px solid ${accentColor}` : '1.5px solid rgba(84,84,88,0.4)',
        borderRadius: '16px',
        padding: '16px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.2s ease, background 0.2s ease',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
