const CONFIG = {
  DISPONIBLE:   { bg: 'bg-blue-100',   text: 'text-blue-800',   dot: 'bg-blue-500' },
  ASIGNADO:     { bg: 'bg-purple-100', text: 'text-purple-800', dot: 'bg-purple-500' },
  EN_RUTA:      { bg: 'bg-emerald-100',text: 'text-emerald-800',dot: 'bg-emerald-500' },
  EN_PARQUEO:   { bg: 'bg-sky-100',    text: 'text-sky-800',    dot: 'bg-sky-500' },
  MANTENIMIENTO:{ bg: 'bg-amber-100',  text: 'text-amber-800',  dot: 'bg-amber-500' },
  ACTIVO:       { bg: 'bg-emerald-100',text: 'text-emerald-800',dot: 'bg-emerald-500' },
  INACTIVO:     { bg: 'bg-red-100',    text: 'text-red-800',    dot: 'bg-red-500' },
  ACTIVA:       { bg: 'bg-red-100',    text: 'text-red-800',    dot: 'bg-red-500' },
  RESUELTA:     { bg: 'bg-emerald-100',text: 'text-emerald-800',dot: 'bg-emerald-500' },
  AFORO_CRITICO:{ bg: 'bg-red-100',    text: 'text-red-800',    dot: 'bg-red-500' },
  RETRASO_LINEA:{ bg: 'bg-amber-100',  text: 'text-amber-800',  dot: 'bg-amber-500' },
  MANTENIMIENTO_ALERTA:{ bg: 'bg-gray-100', text: 'text-gray-800', dot: 'bg-gray-500' },
  INFO_SISTEMA: { bg: 'bg-gray-100',   text: 'text-gray-700',   dot: 'bg-gray-400' },
  MAÑANA:       { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500' },
  TARDE:        { bg: 'bg-orange-100', text: 'text-orange-800', dot: 'bg-orange-500' },
  NOCHE:        { bg: 'bg-indigo-100', text: 'text-indigo-800', dot: 'bg-indigo-500' },
};

const LABELS = {
  EN_RUTA: 'En Ruta',
  EN_PARQUEO: 'En Parqueo',
  MANTENIMIENTO: 'Mantenimiento',
  DISPONIBLE: 'Disponible',
  ASIGNADO: 'Asignado',
  ACTIVO: 'Activo',
  INACTIVO: 'Inactivo',
  ACTIVA: 'Activa',
  RESUELTA: 'Resuelta',
  AFORO_CRITICO: 'Aforo Crítico',
  RETRASO_LINEA: 'Retraso Línea',
  INFO_SISTEMA: 'Info Sistema',
  MAÑANA: 'Mañana',
  TARDE: 'Tarde',
  NOCHE: 'Noche',
};

export default function StatusBadge({ status }) {
  const cfg = CONFIG[status] || { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`}></span>
      {LABELS[status] || status}
    </span>
  );
}
