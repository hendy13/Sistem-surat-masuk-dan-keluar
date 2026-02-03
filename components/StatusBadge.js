export default function StatusBadge({ status }) {
  const statusConfig = {
    'Belum Dibaca': {
      color: 'bg-red-100 text-red-800 border-red-200',
      icon: '🔴',
      label: 'Belum Dibaca'
    },
    'Sudah Dibaca': {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      icon: '🟡',
      label: 'Sudah Dibaca'
    },
    'Ditinjau': {
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: '🟢',
      label: 'Ditinjau'
    },
  };

  const config = statusConfig[status] || statusConfig['Belum Dibaca'];

  return (
    <span 
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
