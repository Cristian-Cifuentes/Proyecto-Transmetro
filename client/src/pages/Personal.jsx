import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

function PilotoForm({ initial, buses, onSave, onClose }) {
  const [form, setForm] = useState(initial || {
    nombre: '', dpi: '', educacion: '', residencia: '', telefono: '', id_bus: ''
  });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => { e.preventDefault(); await onSave(form); onClose(); };
  // Only show unassigned buses or the current bus
  const busesDisponibles = buses.filter(b =>
    !b.piloto_nombre || b.id_bus === Number(initial?.id_bus)
  );
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Nombre *</label>
        <input className="field-input" value={form.nombre} onChange={set('nombre')} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="field-label">DPI</label>
          <input className="field-input" value={form.dpi} onChange={set('dpi')} placeholder="1234567890101" />
        </div>
        <div>
          <label className="field-label">Teléfono</label>
          <input className="field-input" value={form.telefono} onChange={set('telefono')} placeholder="5555-5555" />
        </div>
      </div>
      <div>
        <label className="field-label">Educación</label>
        <input className="field-input" value={form.educacion} onChange={set('educacion')} placeholder="Bachillerato" />
      </div>
      <div>
        <label className="field-label">Residencia</label>
        <input className="field-input" value={form.residencia} onChange={set('residencia')} placeholder="Zona 12, Guatemala" />
      </div>
      <div>
        <label className="field-label">Bus Asignado</label>
        <select className="field-input" value={form.id_bus} onChange={set('id_bus')}>
          <option value="">-- Sin bus --</option>
          {busesDisponibles.map(b => (
            <option key={b.id_bus} value={b.id_bus}>{b.placa} — {b.estado}</option>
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

function GuardiaForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || {
    nombre: '', dpi: '', turno: 'MAÑANA', id_acceso: ''
  });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const submit = async e => { e.preventDefault(); await onSave(form); onClose(); };
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="field-label">Nombre *</label>
        <input className="field-input" value={form.nombre} onChange={set('nombre')} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="field-label">DPI</label>
          <input className="field-input" value={form.dpi} onChange={set('dpi')} placeholder="1234567890101" />
        </div>
        <div>
          <label className="field-label">Turno</label>
          <select className="field-input" value={form.turno} onChange={set('turno')}>
            <option value="MAÑANA">Mañana</option>
            <option value="TARDE">Tarde</option>
            <option value="NOCHE">Noche</option>
          </select>
        </div>
      </div>
      <div>
        <label className="field-label">ID de Acceso</label>
        <input type="number" className="field-input" value={form.id_acceso} onChange={set('id_acceso')} placeholder="ID del acceso de estación" min={1} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Guardar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

export default function Personal() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Administrador';
  const [pilotos, setPilotos] = useState([]);
  const [guardias, setGuardias] = useState([]);
  const [buses, setBuses] = useState([]);
  const [tab, setTab] = useState('pilotos');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, g, b] = await Promise.all([
        api.get('/pilotos'),
        api.get('/guardias'),
        api.get('/buses'),
      ]);
      setPilotos(p.data);
      setGuardias(g.data);
      setBuses(b.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const savePiloto = async form => {
    if (selected) await api.put(`/pilotos/${selected.id_piloto}`, form);
    else await api.post('/pilotos', form);
    load();
  };

  const deletePiloto = async id => {
    if (!confirm('¿Eliminar este piloto?')) return;
    await api.delete(`/pilotos/${id}`);
    load();
  };

  const saveGuardia = async form => {
    if (selected) await api.put(`/guardias/${selected.id_guardia}`, form);
    else await api.post('/guardias', form);
    load();
  };

  const deleteGuardia = async id => {
    if (!confirm('¿Eliminar este guardia?')) return;
    await api.delete(`/guardias/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Gestión de Personal</h2>
          <p className="text-on-surface-variant text-sm mt-1">Pilotos y guardias del sistema Transmetro</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setSelected(null); setModal(tab); }} className="btn-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">person_add</span>
            Agregar {tab === 'pilotos' ? 'Piloto' : 'Guardia'}
          </button>
        )}
      </div>

      <div className="flex gap-1 bg-surface-container p-1 rounded-lg w-fit">
        {[{ key: 'pilotos', label: 'Pilotos', icon: 'local_taxi', count: pilotos.length },
          { key: 'guardias', label: 'Guardias', icon: 'security', count: guardias.length }
        ].map(({ key, label, icon, count }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold transition-all ${tab === key ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            <span className="material-symbols-outlined text-[16px]">{icon}</span>
            {label} <span className="text-xs">({count})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span></div>
      ) : tab === 'pilotos' ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface-container-high">
              <tr>
                {['Nombre', 'DPI', 'Teléfono', 'Educación', 'Residencia', 'Bus Asignado', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {pilotos.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay pilotos registrados</td></tr>
              ) : pilotos.map(p => (
                <tr key={p.id_piloto} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3 font-semibold text-on-surface text-sm">{p.nombre}</td>
                  <td className="px-4 py-3 text-xs font-mono text-on-surface-variant">{p.dpi || '—'}</td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{p.telefono || '—'}</td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{p.educacion || '—'}</td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{p.residencia || '—'}</td>
                  <td className="px-4 py-3 text-sm font-mono">
                    {p.bus_asignado
                      ? <span className="text-emerald-700 font-bold">{p.bus_asignado}</span>
                      : <span className="text-on-surface-variant">—</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isAdmin && (
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => { setSelected(p); setModal('pilotos'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                        <button onClick={() => deletePiloto(p.id_piloto)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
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
                {['Nombre', 'DPI', 'Turno', 'Estación', 'Acceso ID', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {guardias.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay guardias registrados</td></tr>
              ) : guardias.map(g => (
                <tr key={g.id_guardia} className="hover:bg-surface-container transition-colors">
                  <td className="px-4 py-3 font-semibold text-on-surface text-sm">{g.nombre}</td>
                  <td className="px-4 py-3 text-xs font-mono text-on-surface-variant">{g.dpi || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={g.turno} /></td>
                  <td className="px-4 py-3 text-sm text-on-surface-variant">{g.estacion_nombre || '—'}</td>
                  <td className="px-4 py-3 text-sm font-mono text-on-surface-variant">{g.id_acceso || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    {isAdmin && (
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => { setSelected(g); setModal('guardias'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                        <button onClick={() => deleteGuardia(g.id_guardia)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'pilotos' && (
        <Modal title={selected ? 'Editar Piloto' : 'Nuevo Piloto'} onClose={() => setModal(null)} size="sm">
          <PilotoForm initial={selected} buses={buses} onSave={savePiloto} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'guardias' && (
        <Modal title={selected ? 'Editar Guardia' : 'Nuevo Guardia'} onClose={() => setModal(null)} size="sm">
          <GuardiaForm initial={selected} onSave={saveGuardia} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
