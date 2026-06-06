import { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';

function KPICard({ icon, label, value, sub, iconBg, iconColor, trend, trendColor }) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <span className={`p-2 ${iconBg} ${iconColor} rounded-lg`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
        </span>
        {trend && <span className={`text-xs font-bold ${trendColor}`}>{trend}</span>}
      </div>
      <div className="mt-4">
        <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">{label}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <h3 className="text-4xl font-bold text-on-surface leading-none">{value}</h3>
          {sub && <span className="text-on-surface-variant text-lg">{sub}</span>}
        </div>
      </div>
    </div>
  );
}

const ALERT_STYLE = {
  AFORO_CRITICO: { bg: 'bg-red-50',  border: 'border-red-200',  badge: 'bg-red-600 text-white',   title: 'text-red-900',   time: 'text-red-700' },
  RETRASO_LINEA: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-500 text-white', title: 'text-amber-900', time: 'text-amber-700' },
  REFUERZO:      { bg: 'bg-blue-50',  border: 'border-blue-200',  badge: 'bg-blue-500 text-white',  title: 'text-blue-900',  time: 'text-blue-700' },
  MANTENIMIENTO: { bg: 'bg-surface-container-low', border: 'border-outline-variant', badge: 'bg-on-surface-variant text-white', title: 'text-on-surface', time: 'text-on-surface-variant' },
  INFO_SISTEMA:  { bg: 'bg-surface-container-low', border: 'border-outline-variant', badge: 'bg-on-surface-variant text-white', title: 'text-on-surface', time: 'text-on-surface-variant' },
};

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [flujo, setFlujo] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [k, f, a] = await Promise.all([
        api.get('/dashboard/kpis'),
        api.get('/dashboard/flujo-pasajeros'),
        api.get('/dashboard/alertas-recientes'),
      ]);
      setKpis(k.data);
      setFlujo(f.data);
      setAlertas(a.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const resolveAlert = async idAlerta => {
    await api.patch(`/alertas/${idAlerta}/resolver`);
    // resuelta=0 means active; remove resolved alert from the live panel
    setAlertas(prev => prev.filter(a => a.id_alerta !== idAlerta));
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
    </div>
  );

  const buses = kpis?.buses || {};

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-on-surface">Panel de Control de Red</h2>
          <p className="text-on-surface-variant mt-1">Monitoreo en tiempo real de la flota y estaciones del sistema Transmetro.</p>
        </div>
        <button onClick={load} className="bg-primary text-on-primary px-5 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 hover:opacity-90 transition-opacity">
          <span className="material-symbols-outlined text-[16px]">refresh</span> Actualizar
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          icon="directions_bus" label="Buses Totales"
          value={buses.en_ruta || 0} sub={`/${buses.total || 0}`}
          iconBg="bg-primary-container" iconColor="text-on-primary-container"
          trend={`${buses.total ? Math.round((buses.en_ruta / buses.total) * 100) : 0}% Op.`}
          trendColor="text-emerald-600"
        />
        <KPICard
          icon="warning" label="Alertas Activas"
          value={kpis?.alertas?.total_activas || 0}
          iconBg="bg-error-container" iconColor="text-on-error-container"
          trend={kpis?.alertas?.criticas > 0 ? 'Crítico' : 'Normal'}
          trendColor={kpis?.alertas?.criticas > 0 ? 'text-error animate-pulse' : 'text-emerald-600'}
        />
        <KPICard
          icon="groups" label="Capacidad Media"
          value={`${kpis?.capacidad?.promedio || 0}`} sub="%"
          iconBg="bg-tertiary-container" iconColor="text-tertiary-fixed"
          trend="Hora Pico" trendColor="text-on-surface-variant"
        />
        <KPICard
          icon="confirmation_number" label="Pasajeros Totales"
          value={kpis?.capacidad?.total_pasajeros
            ? Number(kpis.capacidad.total_pasajeros) >= 1000
              ? `${(Number(kpis.capacidad.total_pasajeros) / 1000).toFixed(1)}k`
              : kpis.capacidad.total_pasajeros
            : '0'}
          iconBg="bg-secondary-container" iconColor="text-on-secondary-container"
          trend="Hoy" trendColor="text-on-surface-variant"
        />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-base font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">analytics</span> Flujo de Pasajeros por Hora
              </h4>
              <div className="flex items-center gap-4 text-xs font-bold text-on-surface-variant">
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-primary rounded-full inline-block"></span> Hoy</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-outline-variant rounded-full inline-block"></span> Promedio</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={flujo} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e3e5" vertical={false} />
                <XAxis dataKey="hora" tick={{ fontSize: 11, fill: '#42474f' }} interval={2} />
                <YAxis tick={{ fontSize: 11, fill: '#42474f' }} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #c2c7d0', borderRadius: 8, fontSize: 12 }} labelStyle={{ fontWeight: 700 }} />
                <Bar dataKey="hoy" fill="#00375e" radius={[3, 3, 0, 0]} name="Hoy" />
                <Bar dataKey="promedio" fill="#c2c7d0" radius={[3, 3, 0, 0]} name="Promedio" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
            <div className="p-5 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
              <h4 className="text-base font-semibold text-on-surface">Distribución de Estado de Flota</h4>
              <span className="bg-primary-container text-on-primary-container px-3 py-1 rounded-full text-xs font-bold uppercase">
                Total {buses.total || 0} Unidades
              </span>
            </div>
            <table className="w-full text-left">
              <thead className="bg-surface-container-high">
                <tr>
                  {['Estado', 'Cantidad', 'Porcentaje', 'Tendencia'].map(h => (
                    <th key={h} className="px-6 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {[
                  { key: 'en_ruta',      label: 'En Ruta',      color: 'bg-emerald-500', trendColor: 'text-emerald-600' },
                  { key: 'disponible',   label: 'Disponible',   color: 'bg-blue-500',    trendColor: 'text-on-surface-variant' },
                  { key: 'asignado',     label: 'Asignado',     color: 'bg-purple-500',  trendColor: 'text-on-surface-variant' },
                  { key: 'mantenimiento',label: 'Mantenimiento',color: 'bg-amber-500',   trendColor: 'text-amber-600' },
                  { key: 'en_parqueo',   label: 'En Parqueo',   color: 'bg-sky-500',     trendColor: 'text-on-surface-variant' },
                ].map(({ key, label, color, trendColor }) => {
                  const qty = Number(buses[key]) || 0;
                  const pct = buses.total ? Math.round((qty / Number(buses.total)) * 100) : 0;
                  return (
                    <tr key={key} className="hover:bg-surface-container transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${color}`}></span>
                          <span className="text-sm font-semibold text-on-surface">{label}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-mono font-semibold">{qty}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-surface-container rounded-full h-1.5">
                            <div className={`${color} h-1.5 rounded-full`} style={{ width: `${pct}%` }}></div>
                          </div>
                          <span className="text-xs text-on-surface-variant">{pct}%</span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 text-sm font-bold ${trendColor}`}>{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col h-full">
            <div className="p-5 border-b border-outline-variant flex justify-between items-center">
              <h4 className="text-base font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-error" style={{ fontVariationSettings: "'FILL' 1" }}>campaign</span>
                Alertas de Estación
              </h4>
              <span className="text-xs font-bold text-error animate-pulse-dot">VIVO</span>
            </div>
            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[600px]">
              {alertas.length === 0 ? (
                <p className="text-sm text-on-surface-variant text-center py-8">Sin alertas activas</p>
              ) : alertas.map(alerta => {
                const s = ALERT_STYLE[alerta.tipo] || ALERT_STYLE.INFO_SISTEMA;
                // fecha_hora is the real column name
                const fecha = alerta.fecha_hora
                  ? new Date(alerta.fecha_hora).toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' })
                  : '—';
                return (
                  <div key={alerta.id_alerta} className={`p-4 ${s.bg} border ${s.border} rounded-lg`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className={`${s.badge} text-[10px] px-2 py-0.5 rounded font-bold uppercase`}>
                        {alerta.tipo?.replace(/_/g, ' ')}
                      </span>
                      <span className={`text-[11px] font-mono ${s.time}`}>{fecha}</span>
                    </div>
                    <h5 className={`font-bold text-sm ${s.title}`}>{alerta.estacion_nombre || 'Sistema'}</h5>
                    {/* resuelta=0 means still active */}
                    {alerta.resuelta === 0 && (
                      <button
                        onClick={() => resolveAlert(alerta.id_alerta)}
                        className="mt-3 w-full py-1.5 border border-current text-[11px] font-bold uppercase rounded opacity-70 hover:opacity-100 transition-opacity"
                      >
                        Marcar como resuelta
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t border-outline-variant">
              <button onClick={load} className="w-full py-2 text-primary text-xs font-bold uppercase flex items-center justify-center gap-1 hover:bg-surface-container transition-colors rounded">
                Actualizar alertas <span className="material-symbols-outlined text-[16px]">refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
