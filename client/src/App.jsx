import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LineasEstaciones from './pages/LineasEstaciones';
import Flota from './pages/Flota';
import Personal from './pages/Personal';
import Parqueo from './pages/Parqueo';
import Reportes from './pages/Reportes';
import Usuarios from './pages/Usuarios';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/lineas" element={<LineasEstaciones />} />
            <Route path="/flota" element={<Flota />} />
            <Route path="/personal" element={<Personal />} />
            <Route path="/parqueo" element={<Parqueo />} />
            <Route path="/reportes" element={<Reportes />} />
            <Route path="/usuarios" element={<Usuarios />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
