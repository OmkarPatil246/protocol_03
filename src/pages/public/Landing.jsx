import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/index.jsx';
import LanguageSwitcher from '../../components/LanguageSwitcher.jsx';

// Landing page: 4 big buttons. Guests can browse hospitals; booking needs an account.
export default function Landing() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <header className="bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 text-xl font-bold">
            <span aria-hidden="true">🏥</span> {t('appName')}
          </span>
          <span className="text-sm opacity-90 hidden sm:inline">— {t('tagline')}</span>
          <div className="ml-auto"><LanguageSwitcher /></div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-primary text-center">{t('landing.welcome')}</h1>
        <p className="text-lg text-center mt-2 max-w-2xl mx-auto">{t('landing.sub')}</p>

        <div className="grid gap-4 mt-8 sm:grid-cols-2">
          <Link
            to="/app"
            className="flex flex-col items-center gap-2 bg-primary text-white rounded-2xl p-6 min-h-tap shadow hover:bg-primary-light"
          >
            <span aria-hidden="true" className="text-5xl">🧑</span>
            <span className="text-xl font-bold">{t('landing.patient')}</span>
          </Link>
          <Link
            to="/login"
            className="flex flex-col items-center gap-2 bg-accent text-white rounded-2xl p-6 min-h-tap shadow hover:bg-accent-light"
          >
            <span aria-hidden="true" className="text-5xl">👨‍💼</span>
            <span className="text-xl font-bold">{t('landing.staff')}</span>
          </Link>
          <Link
            to="/hospitals"
            className="flex flex-col items-center gap-2 bg-white border-2 border-primary text-primary rounded-2xl p-6 min-h-tap shadow hover:bg-gray-50"
          >
            <span aria-hidden="true" className="text-5xl">🗺️</span>
            <span className="text-xl font-bold">{t('landing.nearMe')}</span>
          </Link>
          <Link
            to="/display/DEMO"
            className="flex flex-col items-center gap-2 bg-white border-2 border-accent text-primary rounded-2xl p-6 min-h-tap shadow hover:bg-gray-50"
          >
            <span aria-hidden="true" className="text-5xl">📺</span>
            <span className="text-xl font-bold">{t('landing.openDisplay')}</span>
          </Link>
        </div>

        <div className="mt-8 rounded-xl bg-yellow-50 border-2 border-yellow-500 p-4 text-center" role="note">
          <p className="font-semibold text-lg">📱 {t('landing.noPhone')}</p>
        </div>
        <p className="text-center mt-3 text-sm text-gray-700">🛡️ {t('landing.demo')}</p>
      </main>

      <footer className="bg-primary-dark text-white text-center py-3 text-sm">
        SwasthQueue · Inclusive Healthcare Queue Management · Challenge CV-P03-029
      </footer>
    </div>
  );
}
