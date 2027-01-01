import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PYQ_ROUTES } from '@/data/catalogueConfig';
import { pyqApi } from '@/services/api';
import { PyqSessionStatus } from '@/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { PyqPracticeWorkspace } from '@/components/pyq/PyqPracticeWorkspace';

export const PyqPracticePage: React.FC = () => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState<PyqSessionStatus | null>(null);

  useDocumentTitle({
    title: 'Full Practice (3,657 Questions) — UPSC PYQ Intelligence | RankAstra',
    description:
      'Complete UPSC Prelims GS Paper I bilingual PYQ workspace (1995–2026) with subject filters, original diagrams and elimination techniques.',
    canonicalPath: PYQ_ROUTES.fullPractice,
  });

  const redirectToRegister = useCallback(
    (hash?: string) => {
      const targetHash =
        hash && /^#q\d{4}-\d+$/i.test(hash)
          ? hash
          : window.location.hash && /^#q\d{4}-\d+$/i.test(window.location.hash)
          ? window.location.hash
          : '';
      navigate(`${PYQ_ROUTES.register}${targetHash}`, { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    let active = true;
    pyqApi
      .getSessionStatus()
      .then((status) => {
        if (!active) return;
        if (!status.active) {
          redirectToRegister(window.location.hash);
          return;
        }
        setSession(status);
      })
      .catch(() => {
        if (active) {
          redirectToRegister(window.location.hash);
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [redirectToRegister]);

  const handleLogout = async () => {
    try {
      await pyqApi.logout();
    } finally {
      redirectToRegister('');
    }
  };

  if (checking || !session?.active) {
    return (
      <section className="min-h-screen bg-[#FFFCF5] py-16">
        <div className="container-shell">
          <div className="mx-auto max-w-md rounded-[20px] border border-[#071D3B]/12 bg-white p-8 text-center shadow-institutional">
            <p className="font-serif text-lg font-bold text-[#071D3B]">
              Verifying Student Access...
            </p>
            <p className="mt-1 text-xs text-[#596579]">
              Checking active RankAstra PYQ session credentials.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <PyqPracticeWorkspace
      tier="full"
      studentName={session.studentName}
      initialLanguage={session.preferredLanguage || 'en'}
      onUnauthorized={redirectToRegister}
      onLogout={handleLogout}
    />
  );
};
