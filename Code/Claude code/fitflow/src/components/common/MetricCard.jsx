import { motion } from 'framer-motion';

export default function MetricCard({ label, value, delay = 0, color = '#0A84FF' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: [0.4, 0, 0.2, 1] }}
      style={{
        background: '#1C1C1E',
        border: '1px solid rgba(84,84,88,0.4)',
        borderRadius: '13px',
        padding: '14px 12px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '11px', color: 'rgba(235,235,245,0.45)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px', fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ fontSize: '26px', fontWeight: '700', fontVariantNumeric: 'tabular-nums', color }}>
        {value}
      </div>
    </motion.div>
  );
}
