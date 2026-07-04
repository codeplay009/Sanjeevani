import { Link, Outlet, NavLink, useLocation } from 'react-router-dom'
import { siteConfig } from '../config/site.js'
import WhatsAppFab from './WhatsAppFab.jsx'
import './Layout.css'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/availability', label: 'Clinic Hours' },
  { to: '/home-visit', label: 'Home Visit' },
]

export default function Layout() {
  const location = useLocation()
  const hideFab = location.pathname.startsWith('/admin')

  return (
    <div className="layout">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand">
            <span className="brand__icon" aria-hidden="true">
              +
            </span>
            <span>
              <strong>{siteConfig.clinicName}</strong>
              <small>{siteConfig.doctorName}</small>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Main navigation">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={location.pathname === to ? 'active' : undefined}
              >
                {label}
              </Link>
            ))}
            <NavLink to="/admin" className="nav-admin">
              Admin
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>
          <strong>{siteConfig.clinicName}</strong> · {siteConfig.clinicAddress}
        </p>
        <p>
          Phone:{' '}
          <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}>
            {siteConfig.phone}
          </a>{' '}
          ·{' '}
          Email:{' '}
          <a href={`mailto:${siteConfig.email}`}>
            {siteConfig.email}
          </a>
        </p>
        <p className="developer-credit" style={{ marginTop: '1rem', fontSize: '0.875rem', opacity: 0.8 }}>
          Developed by <a href="https://rvportfolio-wine.vercel.app/" target="_blank" rel="noopener noreferrer">Codeplay</a>
        </p>
      </footer>

      {!hideFab && <WhatsAppFab />}
    </div>
  )
}
