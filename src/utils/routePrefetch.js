export const routeLoaders = {
  '/rules': () => import('../pages/RulesPage'),
  '/modules': () => import('../pages/ModulesPage'),
  '/masteran': () => import('../pages/MasteranPage'),
  '/leader': () => import('../pages/LeadershipPage'),
};

const prefetchedRoutes = new Set();

function shouldSkipPrefetch() {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection;
  if (!conn) return false;
  return Boolean(conn.saveData) || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
}

export function prefetchRoute(path) {
  if (!path || prefetchedRoutes.has(path)) return;
  const loader = routeLoaders[path];
  if (!loader || shouldSkipPrefetch()) return;
  prefetchedRoutes.add(path);
  loader().catch(() => {
    prefetchedRoutes.delete(path);
  });
}
