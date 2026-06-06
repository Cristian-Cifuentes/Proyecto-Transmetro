import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: 'dashboard' },
  { to: '/lineas', label: 'Líneas & Estaciones', icon: 'directions_bus' },
  { to: '/flota', label: 'Flota', icon: 'directions_transit' },
  { to: '/personal', label: 'Personal', icon: 'group' },
  { to: '/parqueo', label: 'Parqueo', icon: 'local_parking' },
  { to: '/reportes', label: 'Reportes', icon: 'assessment' },
  { to: '/usuarios', label: 'Usuarios', icon: 'manage_accounts', adminOnly: true },
];

export default function Sidebar() {
  const { logout, user } = useAuth();

  return (
    <aside className="fixed left-0 top-0 h-full w-[280px] bg-surface-container-lowest border-r border-outline-variant z-50 flex flex-col">
      <div className="p-6 flex flex-col gap-1 border-b border-outline-variant">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded flex items-center justify-center text-white flex-shrink-0">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1", fontSize: '22px' }}>
              directions_transit
            </span>
          </div>
          <div>
            <h1 className="text-base font-bold text-primary leading-tight">Gestión Transmetro</h1>
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">
              Municipalidad de Guatemala
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {nav.filter(({ adminOnly }) => !adminOnly || user?.role === 'Administrador').map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center px-6 py-3.5 gap-3 transition-all text-sm font-bold uppercase tracking-wider ${
                isActive
                  ? 'text-primary border-l-4 border-primary bg-surface-container-low'
                  : 'text-on-surface-variant hover:bg-surface-container border-l-4 border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className="material-symbols-outlined"
                  style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {icon}
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-outline-variant">
        <div className="px-6 py-3 text-xs text-on-surface-variant">
          <p className="font-semibold text-on-surface">{user?.nombre}</p>
          <p className="text-[11px] uppercase tracking-wide">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="w-full text-on-surface-variant flex items-center px-6 py-4 gap-3 hover:bg-surface-container transition-all text-sm font-bold uppercase tracking-wider"
        >
          <span className="material-symbols-outlined">logout</span>
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
