import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import App from "./App.jsx"; // your existing optimizer UI
import HowItWorksPage from "./pages/HowItWorksPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";
import { LANDING_PAGE_LOCKED } from "./siteConfig.js";
import { ThemeProvider } from "./theme.jsx";
import "./index.css";

// Page transition: the old page fades out, then the new one fades and rises in.
const pageVariants = {
  initial: { opacity: 0, y: 14 },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.25, ease: "easeIn" },
  },
};

function Page({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  // The landing page, or the optimizer while the landing page is locked.
  const home = LANDING_PAGE_LOCKED
    ? <Navigate to="/optimizer" replace />
    : <Page><LandingPage /></Page>;
  return (
    // Wait for the old page to leave, then start the new one at the top.
    <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={home} />
        <Route path="/optimizer" element={<Page><App /></Page>} />
        <Route path="/how-it-works" element={<Page><HowItWorksPage /></Page>} />
        <Route path="/legal" element={<Page><LegalPage /></Page>} />
        {/* Unknown paths go home */}
        <Route path="*" element={home} />
      </Routes>
    </AnimatePresence>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* Set your subpath here (e.g., GitHub Pages repo name) */}
    <BrowserRouter basename="/sathanius-class-optimizer">
      {/* Honors the OS "reduce motion" setting: fades only, no movement. */}
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AnimatedRoutes />
        </ThemeProvider>
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>
);
