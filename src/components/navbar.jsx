import React from 'react';

export default function Navbar({ activeView, onNavigate, theme, onToggleTheme, compareCount, planCount }) {
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'directory', label: 'Location Directory' },
    { id: 'compare', label: 'Compare', badge: `${compareCount}/3` },
    { id: 'plan', label: 'My Visit Plan', badge: `${planCount}/5` },
    { id: 'about', label: 'About & Help' }
  ];

  const isHighContrast = theme === 'high-contrast';

  return (
    <header className="sticky-top border-bottom bg-body">
      <nav className="navbar navbar-expand-lg container" aria-label="Primary navigation">
        <button
          type="button"
          className="navbar-brand btn btn-link text-decoration-none fw-bold d-flex align-items-center gap-2 p-0"
          onClick={() => onNavigate('home')}
        >
          <i className="bi bi-compass-fill text-primary" aria-hidden="true"></i>
          <span>Campus Access Guide</span>
        </button>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation menu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <li className="nav-item" key={item.id}>
                  <button
                    type="button"
                    className={`nav-link btn btn-link text-decoration-none ${isActive ? 'active fw-semibold' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.id)}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="badge rounded-pill text-bg-secondary ms-2">{item.badge}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="d-flex align-items-center">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              aria-pressed={isHighContrast}
              onClick={onToggleTheme}
            >
              <i className="bi bi-contrast me-1" aria-hidden="true"></i>
              <span>{isHighContrast ? 'Change to Light Mode' : 'Change to Dark Mode'}</span>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
