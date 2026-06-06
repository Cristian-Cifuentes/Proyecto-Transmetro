import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, login, loading } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    const result = await login(form.username, form.password);
    if (!result.success) setError(result.message);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-lg overflow-hidden">
          <div className="bg-primary px-8 py-10 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-white" style={{ fontSize: '36px', fontVariationSettings: "'FILL' 1" }}>
                directions_transit
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white">Sistema Transmetro</h1>
            <p className="text-primary-fixed-dim text-sm mt-1">Control y Gestión de Flota</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">
                Usuario
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                  person
                </span>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-outline-variant rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                  placeholder="Ingrese su usuario"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">
                Contraseña
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                  lock
                </span>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-outline-variant rounded-lg bg-surface-container-low text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                  placeholder="Ingrese su contraseña"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-error-container text-on-error-container rounded-lg text-sm">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-on-primary py-3 rounded-lg font-bold uppercase tracking-wider text-sm hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                  Verificando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  Ingresar al Sistema
                </>
              )}
            </button>

            <div className="border-t border-outline-variant pt-4">
              <p className="text-xs text-on-surface-variant text-center mb-3 uppercase tracking-wider font-bold">Accesos de prueba</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ username: 'admin', password: 'admin123' })}
                  className="px-3 py-2 bg-primary-container/30 text-primary rounded text-xs font-semibold hover:bg-primary-container/50 transition-colors"
                >
                  Administrador
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ username: 'operador', password: 'op123' })}
                  className="px-3 py-2 bg-surface-container text-on-surface-variant rounded text-xs font-semibold hover:bg-surface-container-high transition-colors"
                >
                  Operador
                </button>
              </div>
            </div>
          </form>
        </div>
        <p className="text-center text-xs text-on-surface-variant mt-4">
          © 2024 Municipalidad de Guatemala
        </p>
      </div>
    </div>
  );
}
