import { Link } from 'react-router-dom';
import Layout from '../../components/Layout.jsx';
import { useI18n } from '../../i18n/index.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useRealtime } from '../../hooks/useRealtime.js';
import { todayStr } from '../../lib/dates.js';
import { waitMinutesLabel, DEFAULT_SERVICE_SEC, formatDurationLong } from '../../lib/wait.js';
import { groupTokens } from '../../lib/queue.js';

// Reception home: stats cards + big action buttons + demo banner.
export default function StaffHome() {
  const { t } = useI18n();
  const { profile } = useAuth();
  const hospitalId = profile?.hospitalId;
  const today = todayStr();
  const { data: apptIds } = useRealtime(hospitalId ? `hospitalAppointments/${hospitalId}/${today}` : null);
  const { data: queue } = useRealtime(hospitalId ? `publicQueue/${hospitalId}/${today}` : null);
  const { data: appointments } = useRealtime(apptIds ? 'appointments' : null);

  if (!hospitalId) {
    return (
      <Layout surface="staff" title={t('staff.home')}>
        <div className="bg-white rounded-2xl border-2 border-gray-300 p-6 text-center">
          <p className="text-xl font-semibold">🏥 {t('staff.setupNeeded')}</p>
          <Link to="/staff/hospital-setup" className="inline-block mt-4 bg-primary text-white font-bold text-lg rounded-xl px-6 py-4 min-h-tap">
            ⚙️ {t('staff.hospitalSetup')}
          </Link>
        </div>
      </Layout>
    );
  }

  const todays = Object.entries(apptIds || {}).map(([id]) => ({ id, ...(appointments?.[id] || {}) }));
  const groups = groupTokens(Object.fromEntries(todays.map((a) => [a.id, a])));
  const avgSec = queue?.stats?.avgServiceSec || DEFAULT_SERVICE_SEC;
  const estMin = waitMinutesLabel((groups.waiting.length + (groups.called.length ? 1 : 0)) * avgSec);

  const cards = [
    { icon: '🎫', label: t('staff.totalTokens'), value: todays.length },
    { icon: '⏳', label: t('staff.waitingNow'), value: groups.waiting.length },
    { icon: '✅', label: t('staff.servedCount'), value: groups.served.length },
    { icon: '❌', label: t('staff.skippedCount'), value: groups.skipped.length },
    { icon: '⏱️', label: t('staff.avgService'), value: formatDurationLong(avgSec) },
    { icon: '🕒', label: t('staff.estWaitNew'), value: `~${estMin} min` },
  ];

  return (
    <Layout
      surface="staff"
      title={t('staff.home')}
      nav={[
        { to: '/staff', icon: '🏠', label: t('staff.home'), end: true },
        { to: '/staff/appointments', icon: '📅', label: t('staff.appointments') },
        { to: '/staff/new', icon: '➕', label: t('staff.newAppointment') },
        { to: '/staff/queue', icon: '📣', label: t('staff.queueControl') },
        { to: '/staff/hospital', icon: '🏥', label: t('staff.hospitalSettings') },
        { to: '/staff/profile', icon: '👤', label: t('staff.staffProfile') },
      ]}
    >
      <p className="bg-yellow-100 border-2 border-yellow-500 rounded-xl p-3 font-semibold" role="note">
        🛡️ {t('staff.demoBanner')}
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border-2 border-gray-200 p-4 text-center shadow-sm">
            <p className="text-3xl" aria-hidden="true">{c.icon}</p>
            <p className="text-3xl font-black text-primary">{c.value}</p>
            <p className="text-sm font-semibold text-gray-700">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 mt-6 sm:grid-cols-2">
        <Link to="/staff/new" className="bg-accent text-white rounded-2xl p-6 font-bold text-xl flex items-center gap-3 min-h-tap shadow hover:bg-accent-light">
          <span aria-hidden="true" className="text-4xl">🎫</span> {t('staff.issueQuickToken')}
        </Link>
        <Link to="/staff/new" className="bg-primary text-white rounded-2xl p-6 font-bold text-xl flex items-center gap-3 min-h-tap shadow hover:bg-primary-light">
          <span aria-hidden="true" className="text-4xl">📅</span> {t('staff.newAppointment')}
        </Link>
        <Link to="/staff/queue" className="bg-primary text-white rounded-2xl p-6 font-bold text-xl flex items-center gap-3 min-h-tap shadow hover:bg-primary-light">
          <span aria-hidden="true" className="text-4xl">📣</span> {t('staff.queueControl')}
        </Link>
        <a
          href={`/display/${hospitalId}`}
          target="_blank"
          rel="noreferrer"
          className="bg-white border-2 border-primary text-primary rounded-2xl p-6 font-bold text-xl flex items-center gap-3 min-h-tap shadow hover:bg-gray-50"
        >
          <span aria-hidden="true" className="text-4xl">📺</span> {t('staff.openDisplay')}
        </a>
      </div>
    </Layout>
  );
}
