// Keep in sync with src/admin/visitRoute.js. The standalone API must apply
// this allowlist even when older clients send an unfiltered URL.
const VISIT_ROUTES = [
  'login', 'register', 'profile', 'community', 'plugins', 'unity',
  'blender', 'admin', 'confidentiality', 'docs',
];

export function visitRoute(path) {
  if (typeof path !== 'string' || !path.startsWith('/')) return '/';

  const [, fragment = ''] = path.split('#', 2);
  const route = fragment.replace(/^\//, '').split('?', 1)[0].toLowerCase();
  if (route.startsWith('docs/')) return '/#/docs';

  const label = VISIT_ROUTES.find((knownRoute) => knownRoute === route);
  return label ? `/#/${label}` : '/';
}
