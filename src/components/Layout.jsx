import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/index.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.js';

// Layout for patient and staff surfaces: header with logo + language + a11y,
// optional nav chips, back button, and a footer note.
export default function Layout({ children, title, nav, surface = 'patient' }) {
  const { t, lang, setLang, textSize, setTextSize, contrast, setContrast } = useI18n();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <header className="bg-primary text-white shadow-md no-print">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <Link to={surface === 'staff' ? '/staff' : '/app'} className="flex items-center gap-2 text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span className="font-bold text-lg">{t('appName')}</span>
          </Link>
          {profile && (
            <span className="text-sm bg-primary-light px-3 py-1 rounded-full flex items-center gap-2" role="status">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {profile.name}
              {profile.role === 'staff' && profile.hospitalId ? ` · ${profile.hospitalId}` : ''}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <label className="sr-only" htmlFor="lang-select">{t('common.language')}</label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-white text-gray-900 rounded px-2 py-2 min-h-tap text-sm"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
            <div className="flex rounded overflow-hidden" role="group" aria-label={t('common.textSize')}>
              {['base', 'lg', 'xl'].map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTextSize(s)}
                  aria-pressed={textSize === s}
                  className={`px-2 py-2 min-h-tap text-sm ${textSize === s ? 'bg-accent text-white' : 'bg-white text-gray-900'}`}
                >
                  {['A', 'A+', 'A++'][i]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setContrast(contrast === 'high' ? 'normal' : 'high')}
              aria-pressed={contrast === 'high'}
              className="px-2 py-2 min-h-tap text-sm bg-white text-gray-900 rounded"
              title={t('common.highContrast')}
            >
              <span aria-hidden="true">◐</span> {t('common.highContrast')}
            </button>
            {user && (
              <button type="button" onClick={handleLogout} className="px-3 py-2 min-h-tap text-sm bg-accent text-white rounded">
                {t('common.logout')}
              </button>
            )}
          </div>
        </div>
        {nav && (
          <nav aria-label={surface} className="max-w-6xl mx-auto px-4 pb-3 flex gap-2 overflow-x-auto">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-1 px-3 py-2 min-h-tap rounded-full whitespace-nowrap text-sm font-semibold ${
                    isActive ? 'bg-accent text-white' : 'bg-primary-light text-white'
                  }`
                }
              >
                {item.icon && (
                  typeof item.icon === 'string' ? 
                    <span aria-hidden="true">{item.icon}</span> : 
                    <span aria-hidden="true">{item.icon}</span>
                )}
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">
        {title && (
          <div className="flex items-center gap-3 mb-4">
            <BackButton />
            <h1 className="text-2xl font-bold text-primary">{title}</h1>
          </div>
        )}
        {children}
      </main>

      <footer className="bg-primary-dark text-white text-center text-sm py-3 no-print">
        {t('landing.demo')} · {t('landing.noPhone')}
      </footer>
    </div>
  );
}

export function BackButton({ to = -1, label }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => (typeof to === 'number' ? navigate(to) : navigate(to))}
      className="px-3 py-2 min-h-tap rounded bg-gray-200 text-gray-900 font-semibold"
      aria-label={label || t('common.back')}
    >
      <span aria-hidden="true">←</span> {label || t('common.back')}
    </button>
  );
}
