import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const ESTADOS = ['DISPONIBLE', 'ASIGNADO', 'EN_RUTA', 'EN_PARQUEO', 'MANTENIMIENTO'];

function BusForm({ initial, lineas, onSave, onClose }) {
  const [form, setForm] = useState(initial || {
    placa: '', capacidad: 60, estado: 'DISPONIBLE', id_linea: '', pasajeros_actuales: 0
  });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => { e.preventDefault(); await onSave(form); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Placa *</label>
        <input className="field-input" value={form.placa} onChange={set('placa')} required placeholder="P-123ABC" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="field-label">Capacidad (pasajeros)</label>
          <input type="number" className="field-input" value={form.capacidad} onChange={set('capacidad')} min={1} />
        </div>
        <div>
          <label className="field-label">Estado</label>
          <select className="field-input" value={form.estado} onChange={set('estado')}>
            {ESTADOS.map(e => <option key={e} value={e}>{e.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="field-label">Línea Asignada</label>
        <select className="field-input" value={form.id_linea} onChange={set('id_linea')}>
          <option value="">-- Sin asignar --</option>
          {lineas.map(l => <option key={l.id_linea} value={l.id_linea}>{l.nombre}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label">Pasajeros Actuales</label>
        <input type="number" className="field-input" value={form.pasajeros_actuales} onChange={set('pasajeros_actuales')} min={0} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Guardar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

function PasajerosModal({ bus, onSave, onClose }) {
  const [value, setValue] = useState(bus.pasajeros_actuales ?? 0);
  const submit = async e => { e.preventDefault(); await onSave(Number(value)); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-on-surface-variant">Bus: <strong className="text-on-surface font-mono">{bus.placa}</strong> — Capacidad: <strong>{bus.capacidad}</strong></p>
      <div>
        <label className="field-label">Pasajeros Actuales</label>
        <input type="number" className="field-input" value={value} onChange={e => setValue(e.target.value)} min={0} max={bus.capacidad} autoFocus />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Actualizar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

function EstadoModal({ bus, onSave, onClose }) {
  const [estado, setEstado] = useState(bus.estado);
  const submit = async e => { e.preventDefault(); await onSave(estado); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-on-surface-variant">Bus: <strong className="text-on-surface font-mono">{bus.placa}</strong></p>
      <div>
        <label className="field-label">Nuevo Estado</label>
        <div className="grid grid-cols-1 gap-2 mt-2">
          {ESTADOS.map(e => (
            <label key={e} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${estado === e ? 'border-primary bg-primary/5' : 'border-outline-variant hover:bg-surface-container'}`}>
              <input type="radio" name="estado" value={e} checked={estado === e} onChange={() => setEstado(e)} className="text-primary" />
              <StatusBadge status={e} />
            </label>
          ))}
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Actualizar Estado</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

export default function Flota() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrador';
  const [buses, setBuses] = useState([]);
  const [lineas, setLineas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [b, l] = await Promise.all([api.get('/buses'), api.get('/lineas')]);
      setBuses(b.data);
      setLineas(l.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveBus = async form => {
    if (selected && modal === 'edit') await api.put(`/buses/${selected.id_bus}`, form);
    else await api.post('/buses', form);
    load();
  };

  const updateEstado = async estado => {
    await api.patch(`/buses/${selected.id_bus}/estado`, { estado });
    load();
  };

  const updatePasajeros = async pasajeros_actuales => {
    await api.patch(`/buses/${selected.id_bus}/pasajeros`, { pasajeros_actuales });
    load();
  };

  const deleteBus = async id => {
    if (!confirm('¿Eliminar este bus?')) return;
    await api.delete(`/buses/${id}`);
    load();
  };

  const filtered = filter ? buses.filter(b => b.estado === filter) : buses;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Gestión de Flota</h2>
          <p className="text-on-surface-variant text-sm mt-1">Control y monitoreo de unidades del sistema</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setSelected(null); setModal('edit'); }} className="btn-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">add</span> Registrar Bus
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[{ key: '', label: 'Todos', count: buses.length },
          ...ESTADOS.map(e => ({ key: e, label: e.replace(/_/g, ' '), count: buses.filter(b => b.estado === e).length }))
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-2 rounded-lg text-xs font-bold uppercase transition-all border ${filter === key ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'}`}
          >
            {label} <span className="ml-1 font-mono">{count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span></div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface-container-high">
              <tr>
                {['Placa', 'Capacidad', 'Pasajeros', 'Estado', 'Línea', 'Piloto', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay buses registrados</td></tr>
              ) : filtered.map(b => (
                <tr key={b.id_bus} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-on-surface text-sm">{b.placa}</td>
                  <td className="px-4 py-3 text-sm font-mono text-on-surface-variant">{b.capacidad}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => { setSelected(b); setModal('pasajeros'); }} className="flex items-center gap-1 hover:opacity-80 transition-opacity" title="Actualizar pasajeros">
                      <span className="text-sm font-mono font-semibold text-on-surface">{b.pasajeros_actuales ?? 0}</span>
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {isAdmin ? (
                        <button onClick={() => { setSelected(b); setModal('estado'); }} className="hover:opacity-80 transition-opacity" title="Cambiar estado">
                          <StatusBadge status={b.estado} />
                        </button>
                      ) : (
                        <StatusBadge status={b.estado} />
                      )}
                      {b.waiting_alert && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-300">
                          <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                          Espera 5 min
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{b.linea_nombre || '—'}</td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{b.piloto_nombre || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    {isAdmin && (
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => { setSelected(b); setModal('edit'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                        <button onClick={() => deleteBus(b.id_bus)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'edit' && (
        <Modal title={selected ? 'Editar Bus' : 'Registrar Bus'} onClose={() => setModal(null)} size="sm">
          <BusForm initial={selected} lineas={lineas} onSave={saveBus} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'estado' && selected && (
        <Modal title="Cambiar Estado" onClose={() => setModal(null)} size="sm">
          <EstadoModal bus={selected} onSave={updateEstado} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'pasajeros' && selected && (
        <Modal title="Actualizar Pasajeros" onClose={() => setModal(null)} size="sm">
          <PasajerosModal bus={selected} onSave={updatePasajeros} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
