import { NavLink, Outlet } from 'react-router-dom';
import { NAV_LINKS, SITE_NAME } from '../config/site.js';
import CityBackground from './CityBackground.jsx';

export default function Layout() {
  return (
    <div className="app">
      <CityBackground />
      <header className="site-header">
        <NavLink to="/" className="brand" aria-label={`${SITE_NAME} - início`}>
          <span className="brand-mark" aria-hidden="true">CC</span>
          <span className="brand-name">{SITE_NAME}</span>
        </NavLink>
        <nav className="site-nav" aria-label="Principal">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className="nav-link">
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p>© 2026 {SITE_NAME}. Todos os direitos reservados.</p>
        <p>Não afiliado à Roblox Corporation.</p>
      </footer>
    </div>
  );
}
