import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const TITLES = {
  '/': 'Panel de Control de Red',
  '/lineas': 'Líneas & Estaciones',
  '/flota': 'Gestión de Flota',
  '/personal': 'Gestión de Personal',
  '/parqueo': 'Control de Parqueo',
  '/reportes': 'Reportes del Sistema',
};

export default function Header() {
  const { user } = useAuth();
  const location = useLocation();
  const title = TITLES[location.pathname] || 'Transmetro Control';
  const today = new Date().toLocaleDateString('es-GT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <header className="w-full h-16 bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center px-6 sticky top-0 z-40 flex-shrink-0">
      <div className="flex items-center gap-4">
        <span className="text-base font-bold text-primary">{title}</span>
        <span className="text-outline-variant hidden md:inline">|</span>
        <span className="text-on-surface-variant text-sm hidden md:inline capitalize">{today}</span>
      </div>
      <div className="flex items-center gap-4">
        {user?.role === 'Operador' && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border border-yellow-300">
            <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>visibility</span>
            Solo lectura
          </span>
        )}
        <div className="flex items-center gap-2 pl-4 border-l border-outline-variant">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-on-surface leading-tight">{user?.nombre}</p>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-tighter">{user?.role}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container font-bold text-sm">
            {user?.nombre?.charAt(0) || 'A'}
          </div>
        </div>
      </div>
    </header>
  );
}
