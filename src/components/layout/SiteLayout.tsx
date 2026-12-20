import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ScrollManager } from './ScrollManager';
import { RouteLoader } from './RouteLoader';
import { MOTION_TRANSITION } from '../../lib/motion';

export function SiteLayout() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#0F172A]">
      <ScrollManager />
      <SiteHeader />

      <main id="main-content" className="flex-1 pt-[77px] focus:outline-none">
        <Suspense fallback={<RouteLoader />}>
          <motion.div
            key={location.pathname}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={MOTION_TRANSITION.page}
          >
            <Outlet />
          </motion.div>
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
