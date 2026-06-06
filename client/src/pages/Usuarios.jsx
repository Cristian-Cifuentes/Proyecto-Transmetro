import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';

const ROLES = ['Administrador', 'Operador'];

function UsuarioForm({ initial, onSave, onClose }) {
  const isEdit = !!initial;
  const [form, setForm] = useState(
    initial
      ? { nombre: initial.nombre, username: initial.username, password: '', rol: initial.rol, activo: initial.activo }
      : { nombre: '', username: '', password: '', rol: 'Operador', activo: 1 }
  );
  const [error, setError] = useState('');
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar');
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <p className="text-sm text-error bg-error/10 px-3 py-2 rounded-lg">{error}</p>}
      <div>
        <label className="field-label">Nombre completo *</label>
        <input className="field-input" value={form.nombre} onChange={set('nombre')} required placeholder="Ej: Juan Pérez" />
      </div>
      <div>
        <label className="field-label">Username *</label>
        <input className="field-input" value={form.username} onChange={set('username')} required placeholder="Ej: jperez" autoComplete="off" />
      </div>
      <div>
        <label className="field-label">{isEdit ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}</label>
        <input
          type="password"
          className="field-input"
          value={form.password}
          onChange={set('password')}
          required={!isEdit}
          placeholder={isEdit ? '••••••••' : 'Mínimo 6 caracteres'}
          autoComplete="new-password"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="field-label">Rol *</label>
          <select className="field-input" value={form.rol} onChange={set('rol')}>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        {isEdit && (
          <div>
            <label className="field-label">Estado</label>
            <select className="field-input" value={form.activo} onChange={e => setForm(f => ({ ...f, activo: Number(e.target.value) }))}>
              <option value={1}>Activo</option>
              <option value={0}>Inactivo</option>
            </select>
          </div>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Guardar</button>
        <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancelar</button>
      </div>
    </form>
  );
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/usuarios');
      setUsuarios(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveUsuario = async form => {
    if (selected) await api.put(`/usuarios/${selected.id_usuario}`, form);
    else await api.post('/usuarios', form);
    load();
  };

  const deleteUsuario = async id => {
    if (!confirm('¿Eliminar este usuario?')) return;
    await api.delete(`/usuarios/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Gestión de Usuarios</h2>
          <p className="text-on-surface-variant text-sm mt-1">Cuentas de acceso al sistema</p>
        </div>
        <button onClick={() => { setSelected(null); setModal('form'); }} className="btn-primary flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]">person_add</span>
          Nuevo Usuario
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span></div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-surface-container-high">
              <tr>
                {['Nombre', 'Username', 'Rol', 'Estado', 'Creado', ''].map(h => (
                  <th key={h} className="px-5 py-3 text-xs font-bold uppercase text-on-surface-variant tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {usuarios.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-on-surface-variant text-sm">No hay usuarios registrados</td></tr>
              ) : usuarios.map(u => (
                <tr key={u.id_usuario} className="hover:bg-surface-container transition-colors">
                  <td className="px-5 py-4 font-semibold text-on-surface text-sm">{u.nombre}</td>
                  <td className="px-5 py-4 text-sm font-mono text-on-surface-variant">{u.username}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${u.rol === 'Administrador' ? 'bg-primary/10 text-primary' : 'bg-surface-container text-on-surface-variant'}`}>
                      {u.rol}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${u.activo ? 'bg-emerald-100 text-emerald-800' : 'bg-error/10 text-error'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-on-surface-variant font-mono">
                    {new Date(u.created_at).toLocaleDateString('es-GT')}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setSelected(u); setModal('form'); }} className="icon-btn text-secondary"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                      <button onClick={() => deleteUsuario(u.id_usuario)} className="icon-btn text-error"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'form' && (
        <Modal title={selected ? 'Editar Usuario' : 'Nuevo Usuario'} onClose={() => setModal(null)} size="sm">
          <UsuarioForm initial={selected} onSave={saveUsuario} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
