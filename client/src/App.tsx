import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { EnquiryProvider } from '@/hooks/useEnquiryModal';
import { Layout } from '@/components/layout/Layout';

// Code-split page bundles for optimal initial load performance
const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const MentorshipPage = lazy(() =>
  import('@/pages/MentorshipPage').then((m) => ({ default: m.MentorshipPage }))
);
const MentorshipEnrollPage = lazy(() =>
  import('@/pages/MentorshipEnrollPage').then((m) => ({ default: m.MentorshipEnrollPage }))
);
const SubjectsPage = lazy(() =>
  import('@/pages/SubjectsPage').then((m) => ({ default: m.SubjectsPage }))
);
const PricingPage = lazy(() =>
  import('@/pages/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const CurrentAffairsPage = lazy(() =>
  import('@/pages/CurrentAffairsPage').then((m) => ({ default: m.CurrentAffairsPage }))
);
const ArticleDetailPage = lazy(() =>
  import('@/pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const ResourcesPage = lazy(() =>
  import('@/pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const PyqPage = lazy(() => import('@/pages/PyqPage').then((m) => ({ default: m.PyqPage })));
const PyqFreePage = lazy(() =>
  import('@/pages/PyqFreePage').then((m) => ({ default: m.PyqFreePage }))
);
const PyqRegisterPage = lazy(() =>
  import('@/pages/PyqRegisterPage').then((m) => ({ default: m.PyqRegisterPage }))
);
const PyqPracticePage = lazy(() =>
  import('@/pages/PyqPracticePage').then((m) => ({ default: m.PyqPracticePage }))
);
const PyqAdminPage = lazy(() =>
  import('@/pages/PyqAdminPage').then((m) => ({ default: m.PyqAdminPage }))
);
const StorePage = lazy(() => import('@/pages/StorePage').then((m) => ({ default: m.StorePage })));
const ProductDetailPage = lazy(() =>
  import('@/pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ContactPage = lazy(() =>
  import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const FaqPage = lazy(() => import('@/pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const PrivacyPolicyPage = lazy(() =>
  import('@/pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() => import('@/pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const RefundPolicyPage = lazy(() =>
  import('@/pages/RefundPolicyPage').then((m) => ({ default: m.RefundPolicyPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const PageLoader: React.FC = () => (
  <div className="container-shell py-20 text-center" role="status" aria-label="Loading page">
    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#071D3B]/15 border-t-[#C9972B]" />
    <p className="mt-3 text-xs font-medium text-[#596579]">Loading RankAstra...</p>
  </div>
);

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <EnquiryProvider>
          <Layout>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/about-us" element={<Navigate to="/about" replace />} />
                <Route path="/mentorship" element={<MentorshipPage />} />
                <Route path="/mentorship/enroll" element={<MentorshipEnrollPage />} />
                <Route path="/enroll" element={<Navigate to="/mentorship/enroll" replace />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/plans" element={<Navigate to="/pricing" replace />} />
                <Route path="/subjects" element={<SubjectsPage />} />
                <Route path="/subjects/:slug" element={<SubjectsPage />} />
                <Route path="/current-affairs" element={<CurrentAffairsPage />} />
                <Route path="/current-affairs/:slug" element={<ArticleDetailPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/pyq" element={<PyqPage />} />
                <Route path="/pyq/free" element={<PyqFreePage />} />
                <Route path="/pyq/register" element={<PyqRegisterPage />} />
                <Route path="/pyq/practice" element={<PyqPracticePage />} />
                <Route path="/pyq/admin" element={<PyqAdminPage />} />
                <Route path="/admin" element={<PyqAdminPage defaultTab="articles" />} />
                <Route path="/admin/articles" element={<PyqAdminPage defaultTab="articles" />} />
                <Route path="/store" element={<StorePage />} />
                <Route path="/store/:slug" element={<ProductDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms-and-conditions" element={<TermsPage />} />
                <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
                <Route path="/cancellation-and-refund-policy" element={<RefundPolicyPage />} />
                <Route
                  path="/refund-policy"
                  element={<Navigate to="/cancellation-and-refund-policy" replace />}
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Layout>
        </EnquiryProvider>
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
