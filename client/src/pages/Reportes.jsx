import { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../services/api';

const STATUS_COLORS = {
  DISPONIBLE: '#3b82f6',
  ASIGNADO: '#8b5cf6',
  EN_RUTA: '#10b981',
  EN_PARQUEO: '#0ea5e9',
  MANTENIMIENTO: '#f59e0b',
};

const ALERT_COLORS = {
  AFORO_CRITICO: '#ef4444',
  RETRASO_LINEA: '#f59e0b',
  MANTENIMIENTO: '#6b7280',
  INFO_SISTEMA: '#94a3b8',
};

export default function Reportes() {
  const [estLineas, setEstLineas] = useState([]);
  const [flota, setFlota] = useState({ estados: [], total: 0 });
  const [personal, setPersonal] = useState(null);
  const [alertasRes, setAlertasRes] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [el, f, p, a] = await Promise.all([
        api.get('/reportes/estaciones-lineas'),
        api.get('/reportes/flota-estado'),
        api.get('/reportes/personal'),
        api.get('/reportes/alertas-resumen'),
      ]);
      setEstLineas(el.data);
      setFlota(f.data);
      setPersonal(p.data);
      setAlertasRes(a.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div className="flex justify-center py-16">
      <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
    </div>
  );

  const chartLineas = estLineas.map(l => ({
    nombre: l.linea_nombre?.length > 12 ? l.linea_nombre.slice(0, 12) + '…' : l.linea_nombre,
    estaciones: l.total_estaciones || 0,
    buses: l.buses_asignados || 0,
  }));

  const pieData = flota.estados.map(e => ({
    name: e.estado?.replace('_', ' ') || e.estado,
    value: e.cantidad,
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Reportes del Sistema</h2>
          <p className="text-on-surface-variant text-sm mt-1">Resúmenes y análisis de operación</p>
        </div>
        <button onClick={load} className="btn-primary flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]">refresh</span> Actualizar
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Líneas', value: estLineas.length, icon: 'route', color: 'text-primary' },
          { label: 'Total Estaciones', value: estLineas.reduce((s, l) => s + (l.total_estaciones || 0), 0), icon: 'place', color: 'text-secondary' },
          { label: 'Total Buses', value: flota.total, icon: 'directions_bus', color: 'text-emerald-600' },
          { label: 'Personal Total', value: ((personal?.pilotos?.total || 0) + (personal?.guardias?.total || 0)), icon: 'group', color: 'text-amber-600' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="bg-surface-container-lowest border border-outline-variant p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className={`material-symbols-outlined ${color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
              <span className="text-xs font-bold uppercase text-on-surface-variant">{label}</span>
            </div>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-8">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <h4 className="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">bar_chart</span>
              Estaciones & Buses por Línea
            </h4>
            {chartLineas.length === 0 ? (
              <p className="text-center text-sm text-on-surface-variant py-12">Sin datos de líneas</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartLineas} margin={{ left: -20 }}>
                  <XAxis dataKey="nombre" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="estaciones" fill="#1f4e79" name="Estaciones" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="buses" fill="#0b61a1" name="Buses" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 h-full">
            <h4 className="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">donut_large</span>
              Estado de Flota
            </h4>
            {pieData.length === 0 ? (
              <p className="text-center text-sm text-on-surface-variant py-12">Sin datos de flota</p>
            ) : (
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                    {pieData.map((entry, i) => {
                      const key = flota.estados[i]?.estado;
                      return <Cell key={i} fill={STATUS_COLORS[key] || '#94a3b8'} />;
                    })}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-5 border-b border-outline-variant bg-surface-container-low">
            <h4 className="text-base font-semibold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">route</span>
              Resumen por Líneas
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-high">
                <tr>
                  {['Línea', 'Est.', 'Buses', 'Cap. Total', 'Aforo', 'Estado'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {estLineas.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-on-surface-variant text-sm">Sin datos</td></tr>
                ) : estLineas.map(l => (
                  <tr key={l.linea_id} className="hover:bg-surface-container transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: l.linea_color }}></span>
                        <span className="font-semibold text-sm text-on-surface">{l.linea_nombre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono">{l.total_estaciones || 0}</td>
                    <td className="px-4 py-3 text-sm font-mono">{l.buses_asignados || 0}</td>
                    <td className="px-4 py-3 text-sm font-mono">{l.capacidad_total || 0}</td>
                    <td className="px-4 py-3 text-sm font-mono">{l.aforo_total || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${l.linea_estado === 'ACTIVA' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                        {l.linea_estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
            <h4 className="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">group</span>
              Resumen de Personal
            </h4>
            {personal && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Pilotos Total', value: personal.pilotos?.total || 0, sub: `${personal.pilotos?.activos || 0} activos`, color: 'text-primary' },
                  { label: 'Guardias Total', value: personal.guardias?.total || 0, sub: `${personal.guardias?.activos || 0} activos`, color: 'text-secondary' },
                ].map(({ label, value, sub, color }) => (
                  <div key={label} className="bg-surface-container p-4 rounded-xl">
                    <p className="text-xs font-bold uppercase text-on-surface-variant">{label}</p>
                    <p className={`text-3xl font-bold ${color} mt-1`}>{value}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{sub}</p>
                  </div>
                ))}
                {personal.guardiasPorTurno?.map(g => (
                  <div key={g.turno} className="bg-surface-container p-3 rounded-xl">
                    <p className="text-xs font-bold uppercase text-on-surface-variant">Turno {g.turno}</p>
                    <p className="text-2xl font-bold text-on-surface mt-1">{g.cantidad}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
            <h4 className="text-base font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-error" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
              Resumen de Alertas
            </h4>
            {alertasRes.length === 0 ? (
              <p className="text-sm text-on-surface-variant">Sin alertas registradas</p>
            ) : (
              <div className="space-y-2">
                {alertasRes.map(a => (
                  <div key={a.tipo} className="flex items-center justify-between p-3 bg-surface-container rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: ALERT_COLORS[a.tipo] || '#94a3b8' }}></span>
                      <span className="text-sm font-semibold text-on-surface">{a.tipo?.replace('_', ' ')}</span>
                    </div>
                    <div className="flex gap-3 text-xs font-bold">
                      <span className="text-error">{a.activas} activas</span>
                      <span className="text-emerald-600">{a.resueltas} resueltas</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
