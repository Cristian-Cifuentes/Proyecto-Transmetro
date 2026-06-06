import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden ml-[280px]">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
        <footer className="px-6 py-3 border-t border-outline-variant bg-surface-container-low flex justify-between items-center text-xs text-on-surface-variant">
          <span className="uppercase tracking-widest font-bold">
            Estado del Servidor: <span className="text-emerald-600">En Línea</span>
            <span className="mx-3 text-outline-variant">|</span>
            Sistema v1.0
          </span>
          <span>© 2024 Municipalidad de Guatemala. Todos los derechos reservados.</span>
        </footer>
      </div>
    </div>
  );
}
