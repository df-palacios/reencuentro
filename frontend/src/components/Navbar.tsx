import { NavLink } from 'react-router-dom';

const enlaces = [
  { to: '/', label: 'Inicio', icon: '⌂' },
  { to: '/reportes', label: 'Buscar', icon: '⌕' },
  { to: '/mapa', label: 'Mapa', icon: '◎' },
  { to: '/crear', label: 'Reportar', icon: '+' },
];

function clases(activo: boolean) {
  return `flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors ${
    activo ? 'text-primary' : 'text-muted'
  }`;
}

export function Navbar() {
  return (
    <>
      {/* Barra superior — escritorio */}
      <header className="hidden md:block sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded bg-primary font-mono text-sm font-bold text-white">
              RE
            </span>
            <span className="font-extrabold tracking-tight text-ink">Reencuentro</span>
          </NavLink>
          <nav className="flex items-center gap-1">
            {enlaces.map((e) => (
              <NavLink
                key={e.to}
                to={e.to}
                end={e.to === '/'}
                className={({ isActive }) =>
                  `rounded px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive ? 'bg-primary-light text-primary' : 'text-muted hover:text-ink'
                  }`
                }
              >
                {e.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Barra inferior fija — movil, uso con una sola mano en emergencia */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-line bg-surface md:hidden">
        {enlaces.map((e) => (
          <NavLink key={e.to} to={e.to} end={e.to === '/'} className={({ isActive }) => `${clases(isActive)} flex-1 py-2.5`}>
            <span className="text-lg leading-none">{e.icon}</span>
            {e.label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
