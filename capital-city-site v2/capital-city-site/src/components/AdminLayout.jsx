import { NavLink, Outlet } from 'react-router-dom';
import { SITE_NAME } from '../config/site.js';
import CityBackground from './CityBackground.jsx';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Resumo', end: true },
  { to: '/admin/candidaturas', label: 'Candidaturas' },
  { to: '/admin/auditoria', label: 'Auditoria' },
];

export default function AdminLayout() {
  return (
    <div className="app admin-app">
      <CityBackground />
      <header className="topbar">
        <NavLink to="/admin" className="brand" aria-label={`${SITE_NAME} - painel administrativo`}>
          <span className="brand-mark" aria-hidden="true">CC</span>
          <span className="brand-name">{SITE_NAME}</span>
        </NavLink>
        <nav className="topbar-nav" aria-label="Painel administrativo">
          {ADMIN_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className="nav-link">
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/painel" className="nav-link">Meu painel</NavLink>
        </nav>
      </header>
      <main className="site-main admin-main">
        <Outlet />
      </main>
    </div>
  );
}
