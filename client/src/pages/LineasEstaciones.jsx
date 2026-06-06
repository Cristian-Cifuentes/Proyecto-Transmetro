import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

function LineaForm({ initial, municipalidades, onSave, onClose }) {
  const [form, setForm] = useState(initial || { nombre: '', distancia_km: '', id_municipalidad: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => { e.preventDefault(); await onSave(form); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Nombre de la Línea *</label>
        <input className="field-input" value={form.nombre} onChange={set('nombre')} required placeholder="Ej: Línea 1 - Norte" />
      </div>
      <div>
        <label className="field-label">Distancia (km)</label>
        <input type="number" step="0.1" className="field-input" value={form.distancia_km} onChange={set('distancia_km')} placeholder="12.5" min={0} />
      </div>
      <div>
        <label className="field-label">Municipalidad</label>
        <select className="field-input" value={form.id_municipalidad} onChange={set('id_municipalidad')}>
          <option value="">-- Sin municipalidad --</option>
          {municipalidades.map(m => (
            <option key={m.id_municipalidad} value={m.id_municipalidad}>{m.nombre}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Guardar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

function EstacionForm({ initial, lineas, onSave, onClose }) {
  const [form, setForm] = useState(initial || { nombre: '', id_linea: '', capacidad_max: 200, aforo_actual: 0, distancia_km: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => { e.preventDefault(); await onSave(form); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Nombre de la Estación *</label>
        <input className="field-input" value={form.nombre} onChange={set('nombre')} required placeholder="Ej: Estación Central" />
      </div>
      <div>
        <label className="field-label">Línea *</label>
        <select className="field-input" value={form.id_linea} onChange={set('id_linea')} required>
          <option value="">-- Seleccione línea --</option>
          {lineas.map(l => (
            <option key={l.id_linea} value={l.id_linea}>{l.nombre}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label">Distancia (km)</label>
        <input type="number" step="0.01" className="field-input" value={form.distancia_km} onChange={set('distancia_km')} placeholder="0.00" min={0} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="field-label">Capacidad Máxima</label>
          <input type="number" className="field-input" value={form.capacidad_max} onChange={set('capacidad_max')} min={0} />
        </div>
        <div>
          <label className="field-label">Aforo Actual</label>
          <input type="number" className="field-input" value={form.aforo_actual} onChange={set('aforo_actual')} min={0} />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Guardar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

export default function LineasEstaciones() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrador';
  const [lineas, setLineas] = useState([]);
  const [estaciones, setEstaciones] = useState([]);
  const [municipalidades, setMunicipalidades] = useState([]);
  const [tab, setTab] = useState('lineas');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [l, e, m] = await Promise.all([
        api.get('/lineas'),
        api.get('/estaciones'),
        api.get('/reportes/municipalidades'),
      ]);
      setLineas(l.data);
      setEstaciones(e.data);
      setMunicipalidades(m.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveLinea = async form => {
    if (selected) await api.put(`/lineas/${selected.id_linea}`, form);
    else await api.post('/lineas', form);
    load();
  };

  const deleteLinea = async id => {
    if (!confirm('¿Eliminar esta línea?')) return;
    await api.delete(`/lineas/${id}`);
    load();
  };

  const saveEstacion = async form => {
    if (selected) await api.put(`/estaciones/${selected.id_estacion}`, form);
    else await api.post('/estaciones', form);
    load();
  };

  const deleteEstacion = async id => {
    if (!confirm('¿Eliminar esta estación?')) return;
    await api.delete(`/estaciones/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Líneas & Estaciones</h2>
          <p className="text-on-surface-variant text-sm mt-1">Gestión de rutas y estaciones del sistema</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setSelected(null); setModal(tab); }} className="btn-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">add</span>
            Agregar {tab === 'lineas' ? 'Línea' : 'Estación'}
          </button>
        )}
      </div>

      <div className="flex gap-1 bg-surface-container p-1 rounded-lg w-fit">
        {[{ key: 'lineas', label: 'Líneas', icon: 'route' }, { key: 'estaciones', label: 'Estaciones', icon: 'place' }].map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold transition-all ${tab === key ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            <span className="material-symbols-outlined text-[16px]">{icon}</span>
            {label} <span className="text-xs">({key === 'lineas' ? lineas.length : estaciones.length})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span></div>
      ) : tab === 'lineas' ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface-container-high">
              <tr>
                {['Línea', 'Municipalidad', 'Distancia', 'Estaciones', 'Buses', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {lineas.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay líneas registradas</td></tr>
              ) : lineas.map(l => (
                <tr key={l.id_linea} className="hover:bg-surface-container transition-colors">
                  <td className="px-5 py-4 font-semibold text-on-surface text-sm">{l.nombre}</td>
                  <td className="px-5 py-4 text-sm text-on-surface-variant">{l.municipalidad_nombre || '—'}</td>
                  <td className="px-5 py-4 text-sm font-mono text-on-surface-variant">
                    {l.distancia_km ? `${l.distancia_km} km` : '—'}
                  </td>
                  <td className="px-5 py-4 text-sm font-mono font-semibold">{l.total_estaciones}</td>
                  <td className="px-5 py-4 text-sm font-mono font-semibold">{l.total_buses}</td>
                  <td className="px-5 py-4 text-right">
                    {isAdmin && (
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => { setSelected(l); setModal('lineas'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                        <button onClick={() => deleteLinea(l.id_linea)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface-container-high">
              <tr>
                {['Estación', 'Línea', 'Dist. km', 'Capacidad', 'Aforo Actual', 'Ocupación', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {estaciones.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay estaciones registradas</td></tr>
              ) : estaciones.map(e => {
                const pct = e.capacidad_max > 0 ? Math.round((e.aforo_actual / e.capacidad_max) * 100) : 0;
                const isCritical = pct >= 150;
                return (
                  <tr key={e.id_estacion} className="hover:bg-surface-container transition-colors">
                    <td className="px-5 py-4 font-semibold text-on-surface text-sm">{e.nombre}</td>
                    <td className="px-5 py-4 text-sm text-on-surface-variant">{e.linea_nombre || '—'}</td>
                    <td className="px-5 py-4 text-sm font-mono text-on-surface-variant">{e.distancia_km != null && e.distancia_km > 0 ? `${e.distancia_km} km` : '—'}</td>
                    <td className="px-5 py-4 text-sm font-mono">{e.capacidad_max}</td>
                    <td className="px-5 py-4 text-sm font-mono font-semibold">{e.aforo_actual}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-surface-container rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full transition-all ${isCritical ? 'bg-error' : 'bg-secondary'}`} style={{ width: `${Math.min(pct, 100)}%` }}></div>
                        </div>
                        <span className={`text-xs font-bold ${isCritical ? 'text-error' : 'text-on-surface-variant'}`}>{pct}%</span>
                        {isCritical && <span className="material-symbols-outlined text-error text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {isAdmin && (
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => { setSelected(e); setModal('estaciones'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                          <button onClick={() => deleteEstacion(e.id_estacion)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'lineas' && (
        <Modal title={selected ? 'Editar Línea' : 'Nueva Línea'} onClose={() => setModal(null)} size="sm">
          <LineaForm initial={selected} municipalidades={municipalidades} onSave={saveLinea} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'estaciones' && (
        <Modal title={selected ? 'Editar Estación' : 'Nueva Estación'} onClose={() => setModal(null)} size="sm">
          <EstacionForm initial={selected} lineas={lineas} onSave={saveEstacion} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
