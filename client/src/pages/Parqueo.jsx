import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

function EntradaModal({ buses, parqueos, onSave, onClose }) {
  const [form, setForm] = useState({ id_bus: '', id_parqueo: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => {
    e.preventDefault();
    try { await onSave(form); onClose(); }
    catch (err) { alert(err.response?.data?.message || 'Error al registrar entrada'); }
  };
  const busesDisponibles = buses.filter(b => b.estado !== 'EN_PARQUEO');
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Bus *</label>
        <select className="field-input" value={form.id_bus} onChange={set('id_bus')} required>
          <option value="">-- Seleccione bus --</option>
          {busesDisponibles.map(b => (
            <option key={b.id_bus} value={b.id_bus}>{b.placa} ({b.estado})</option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label">Parqueo *</label>
        <select className="field-input" value={form.id_parqueo} onChange={set('id_parqueo')} required>
          <option value="">-- Seleccione parqueo --</option>
          {parqueos.map(p => (
            <option key={p.id_parqueo} value={p.id_parqueo}>
              Parqueo #{p.id_parqueo} — {p.estacion_nombre || 'Sin estación'} ({p.ocupacion}/{p.capacidad})
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Registrar Entrada</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

function SalidaModal({ buses, onSave, onClose }) {
  const [idBus, setIdBus] = useState('');
  const submit = async e => {
    e.preventDefault();
    try { await onSave({ id_bus: idBus }); onClose(); }
    catch (err) { alert(err.response?.data?.message || 'Error al registrar salida'); }
  };
  const busesEnParqueo = buses.filter(b => b.estado === 'EN_PARQUEO');
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Bus a retirar *</label>
        <select className="field-input" value={idBus} onChange={e => setIdBus(e.target.value)} required>
          <option value="">-- Seleccione bus --</option>
          {busesEnParqueo.map(b => (
            <option key={b.id_bus} value={b.id_bus}>{b.placa}</option>
          ))}
        </select>
      </div>
      {busesEnParqueo.length === 0 && (
        <p className="text-sm text-on-surface-variant bg-surface-container p-3 rounded-lg">No hay buses en parqueo actualmente.</p>
      )}
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1" disabled={busesEnParqueo.length === 0}>Registrar Salida</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

function ParqueoForm({ initial, estaciones, onSave, onClose }) {
  const [form, setForm] = useState(initial || { id_estacion: '', capacidad: 10 });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => { e.preventDefault(); await onSave(form); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Estación</label>
        <select className="field-input" value={form.id_estacion} onChange={set('id_estacion')}>
          <option value="">-- Sin estación --</option>
          {estaciones.map(e => <option key={e.id_estacion} value={e.id_estacion}>{e.nombre}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label">Capacidad Máxima</label>
        <input type="number" className="field-input" value={form.capacidad} onChange={set('capacidad')} min={1} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Guardar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

export default function Parqueo() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrador';
  const [parqueos, setParqueos] = useState([]);
  const [registros, setRegistros] = useState([]);
  const [buses, setBuses] = useState([]);
  const [estaciones, setEstaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('parqueos');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, r, b, e] = await Promise.all([
        api.get('/parqueo'),
        api.get('/parqueo/registros'),
        api.get('/buses'),
        api.get('/estaciones'),
      ]);
      setParqueos(p.data);
      setRegistros(r.data);
      setBuses(b.data);
      setEstaciones(e.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveParqueo = async form => {
    if (selected) await api.put(`/parqueo/${selected.id_parqueo}`, form);
    else await api.post('/parqueo', form);
    load();
  };

  const deleteParqueo = async id => {
    if (!confirm('¿Eliminar este parqueo?')) return;
    await api.delete(`/parqueo/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Control de Parqueo</h2>
          <p className="text-on-surface-variant text-sm mt-1">Gestión de entradas y salidas de buses</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setModal('entrada')} className="btn-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">login</span> Entrada
          </button>
          <button onClick={() => setModal('salida')} className="bg-surface-container-lowest border border-outline-variant text-primary px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-[16px]">logout</span> Salida
          </button>
          {isAdmin && (
            <button onClick={() => { setSelected(null); setModal('parqueo'); }} className="bg-surface-container-lowest border border-outline-variant text-on-surface-variant px-4 py-2 rounded-lg text-xs font-bold uppercase flex items-center gap-2 hover:bg-surface-container transition-colors">
              <span className="material-symbols-outlined text-[16px]">add</span> Nuevo Parqueo
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Parqueos',       value: parqueos.length,                                                        icon: 'local_parking', color: 'text-primary' },
          { label: 'Buses en Parqueo', value: buses.filter(b => b.estado === 'EN_PARQUEO').length,                  icon: 'directions_bus', color: 'text-sky-600' },
          { label: 'Capacidad Total', value: parqueos.reduce((s, p) => s + (Number(p.capacidad) || 0), 0),           icon: 'garage',        color: 'text-secondary' },
          { label: 'Registros Hoy',  value: registros.filter(r => new Date(r.fecha_entrada).toDateString() === new Date().toDateString()).length, icon: 'receipt', color: 'text-emerald-600' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="bg-surface-container-lowest border border-outline-variant p-4 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className={`material-symbols-outlined ${color} text-[20px]`} style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
              <span className="text-xs font-bold uppercase text-on-surface-variant">{label}</span>
            </div>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-surface-container p-1 rounded-lg w-fit">
        {[{ key: 'parqueos', label: 'Parqueos' }, { key: 'registros', label: 'Registros' }].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 rounded text-sm font-bold transition-all ${tab === key ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span></div>
      ) : tab === 'parqueos' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {parqueos.length === 0 ? (
            <div className="col-span-3 text-center py-16 text-on-surface-variant text-sm">No hay parqueos registrados</div>
          ) : parqueos.map(p => {
            const cap = Number(p.capacidad) || 0;
            const ocu = Number(p.ocupacion) || 0;
            const pct = cap > 0 ? Math.round((ocu / cap) * 100) : 0;
            const isFull = pct >= 100;
            return (
              <div key={p.id_parqueo} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-on-surface">Parqueo #{p.id_parqueo}</h4>
                    <p className="text-sm text-on-surface-variant mt-0.5">{p.estacion_nombre || 'Sin estación'}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <button onClick={() => { setSelected(p); setModal('parqueo'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                      <button onClick={() => deleteParqueo(p.id_parqueo)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-on-surface-variant font-bold">Ocupación</span>
                  <span className={`text-sm font-bold ${isFull ? 'text-error' : 'text-on-surface'}`}>{ocu}/{cap}</span>
                </div>
                <div className="w-full bg-surface-container-high rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${isFull ? 'bg-error' : 'bg-secondary'}`} style={{ width: `${Math.min(pct, 100)}%` }}></div>
                </div>
                <p className={`text-xs font-bold mt-1 text-right ${isFull ? 'text-error' : 'text-on-surface-variant'}`}>{pct}%</p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface-container-high">
              <tr>
                {['Bus', 'Estación', 'Entrada', 'Salida', 'Estado'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {registros.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay registros</td></tr>
              ) : registros.map((r, i) => (
                <tr key={i} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-sm text-on-surface">{r.placa}</td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{r.estacion_nombre || '—'}</td>
                  <td className="px-4 py-3 text-sm font-mono">{new Date(r.fecha_entrada).toLocaleString('es-GT')}</td>
                  <td className="px-4 py-3 text-sm font-mono">{r.fecha_salida ? new Date(r.fecha_salida).toLocaleString('es-GT') : '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${r.fecha_salida ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'}`}>
                      {r.fecha_salida ? 'Completado' : 'En parqueo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'entrada' && (
        <Modal title="Registrar Entrada" onClose={() => setModal(null)} size="sm">
          <EntradaModal buses={buses} parqueos={parqueos} onSave={form => api.post('/parqueo/entrada', form).then(load)} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'salida' && (
        <Modal title="Registrar Salida" onClose={() => setModal(null)} size="sm">
          <SalidaModal buses={buses} onSave={form => api.post('/parqueo/salida', form).then(load)} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'parqueo' && (
        <Modal title={selected ? 'Editar Parqueo' : 'Nuevo Parqueo'} onClose={() => setModal(null)} size="sm">
          <ParqueoForm initial={selected} estaciones={estaciones} onSave={saveParqueo} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
