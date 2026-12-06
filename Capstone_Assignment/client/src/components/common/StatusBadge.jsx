const TONE_CLASSES = {
  success: 'bg-fuchsia-50 text-fuchsia-900 border-fuchsia-200',
  warning: 'bg-yellow-50 text-yellow-900 border-yellow-300',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
  info: 'bg-brand-50 text-brand-800 border-brand-200',
  neutral: 'bg-stone-100 text-stone-800 border-stone-300',
};

const VALUE_TO_TONE = {
  Placed: 'info',
  Confirmed: 'info',
  Shipped: 'warning',
  Delivered: 'success',
  Cancelled: 'danger',
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'neutral',
  active: 'success',
  inactive: 'neutral',
};

const StatusBadge = ({ status, tone, label }) => {
  const resolvedTone = tone || VALUE_TO_TONE[status] || 'neutral';
  const text =
    label ||
    (typeof status === 'string'
      ? status.charAt(0).toUpperCase() + status.slice(1)
      : '—');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        TONE_CLASSES[resolvedTone] || TONE_CLASSES.neutral
      }`}
    >
      {text}
    </span>
  );
};

export default StatusBadge;
