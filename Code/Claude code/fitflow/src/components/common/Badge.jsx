import { motion, AnimatePresence } from 'framer-motion';

export default function Badge({ children, type = 'success' }) {
  const styles = {
    success: { bg: 'rgba(48,209,88,0.18)', color: '#30D158', border: 'rgba(48,209,88,0.3)' },
    warning: { bg: 'rgba(255,159,10,0.18)', color: '#FF9F0A', border: 'rgba(255,159,10,0.3)' },
    info:    { bg: 'rgba(10,132,255,0.18)', color: '#0A84FF', border: 'rgba(10,132,255,0.3)' },
  };
  const s = styles[type] || styles.success;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.22, ease: [0.34, 1.56, 0.64, 1] }}
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
        borderRadius: '100px',
        padding: '8px 16px',
        textAlign: 'center',
        marginBottom: '12px',
        fontWeight: '600',
        fontSize: '14px',
        color: s.color,
        display: 'inline-block',
      }}
    >
      {children}
    </motion.div>
  );
}
