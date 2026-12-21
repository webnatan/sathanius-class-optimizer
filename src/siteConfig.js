/* Site-wide switches. */

// While true, the landing page is hidden on the published site: "/" and unknown
// addresses go to the optimizer, and the optimizer's "Back" link is not shown.
// The local dev server (npm run dev) always shows the landing page, so it can be
// edited and previewed while locked. Set this to false to bring it back online.
const LOCK_LANDING_PAGE = false;

export const LANDING_PAGE_LOCKED = LOCK_LANDING_PAGE && import.meta.env.PROD;
