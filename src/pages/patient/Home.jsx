import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout.jsx';
import BigButton from '../../components/BigButton.jsx';
import { useI18n } from '../../i18n/index.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useRealtime } from '../../hooks/useRealtime.js';
import { todayStr } from '../../lib/dates.js';
import { peopleAhead } from '../../lib/queue.js';
import { waitMinutesLabel, DEFAULT_SERVICE_SEC } from '../../lib/wait.js';

// Patient home: greeting, big buttons, live status card for today's token,
// and a download-card button.
export default function PatientHome() {
  const { t } = useI18n();
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const today = todayStr();
  const { data: myIds } = useRealtime(user ? `userAppointments/${user.uid}` : null);
  const { data: appointments } = useRealtime(myIds ? 'appointments' : null);

  const activeToday = useMemo(() => {
    if (!appointments || !myIds) return null;
    const mine = Object.keys(myIds).map((id) => ({ id, ...(appointments[id] || {}) }));
    return mine.find((a) => a.date === today && ['waiting', 'called', 'skipped'].includes(a.status)) || null;
  }, [appointments, myIds, today]);

  const queue = useRealtime(activeToday ? `publicQueue/${activeToday.hospitalId}/${today}` : null).data;

  const live = useMemo(() => {
    if (!activeToday || !queue) return null;
    const tokens = queue.tokens || {};
    const waiting = Object.keys(tokens).map(Number).filter((n) => tokens[n].status === 'waiting');
    const nowCalling = Object.keys(tokens).map(Number).filter((n) => tokens[n].status === 'called').pop() || null;
    const ahead = peopleAhead(activeToday.tokenNo, waiting, nowCalling != null);
    const avgSec = queue.stats?.avgServiceSec || DEFAULT_SERVICE_SEC;
    const waitMin = waitMinutesLabel(ahead * avgSec);
    return { nowCalling, ahead, waitMin };
  }, [activeToday, queue]);

  const patientNav = [
    { to: '/app', icon: '🏠', label: t('patient.home'), end: true },
    { to: '/app/near-me', icon: '🗺️', label: t('patient.nearMe') },
    { to: '/app/book', icon: '📅', label: t('patient.book') },
    { to: '/app/appointments', icon: '🎫', label: t('patient.myAppointments') },
    { to: '/app/profile', icon: '👤', label: t('patient.profileTitle') },
  ];

  return (
    <Layout surface="patient" nav={patientNav}>
      <h1 className="text-3xl font-bold text-primary">
        🙏 {t('patient.greeting')}, {profile?.name?.split(' ')[0] || ''}!
      </h1>

      {live && activeToday ? (
        <div className="mt-4 bg-primary text-white rounded-2xl p-5 shadow-lg" aria-live="polite">
          <p className="font-bold text-accent-light text-lg">🎫 {t('patient.activeToday')}</p>
          <div className="flex flex-wrap items-end gap-4 mt-1">
            <p className="text-5xl font-black">{activeToday.tokenNo}</p>
            <div className="text-lg">
              <p>📣 {t('patient.nowCalling')}: <strong>{live.nowCalling ?? '—'}</strong></p>
              <p>👥 {t('patient.peopleAhead')}: <strong>{live.ahead}</strong></p>
              <p>🕒 {t('patient.estWait')}: <strong>{live.ahead === 0 ? t('common.yourTurn') : t('patient.aboutMin', { min: live.waitMin })}</strong></p>
            </div>
          </div>
          <p className="mt-2 text-sm opacity-80">{activeToday.hospitalName} · {activeToday.slotStart ? `${activeToday.slotStart.slice(0, 2)}:${activeToday.slotStart.slice(2, 4)}` : t('staff.walkinLabel')}</p>
        </div>
      ) : (
        <p className="mt-4 bg-white border-2 border-gray-300 rounded-xl p-4 text-gray-700">📭 {t('patient.noAppointments')}</p>
      )}

      <div className="grid gap-4 mt-6 sm:grid-cols-2">
        <BigButton icon="🗺️" onClick={() => navigate('/app/near-me')}>{t('patient.findNear')}</BigButton>
        <BigButton icon="📅" variant="accent" onClick={() => navigate('/app/book')}>{t('patient.book')}</BigButton>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link to="/app/card" className="inline-flex items-center gap-2 font-bold rounded-xl px-5 py-3 min-h-tap bg-white border-2 border-primary text-primary shadow">
          <span aria-hidden="true">🪪</span> {t('patient.downloadCard')}
        </Link>
        <Link to="/app/appointments" className="inline-flex items-center gap-2 font-bold rounded-xl px-5 py-3 min-h-tap bg-white border-2 border-primary text-primary shadow">
          <span aria-hidden="true">🎫</span> {t('patient.myAppointments')}
        </Link>
      </div>
    </Layout>
  );
}
