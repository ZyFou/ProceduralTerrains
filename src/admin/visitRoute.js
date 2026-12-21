// Keep in sync with api/src/visit-route.js. Do not send raw URL values.
const VISIT_ROUTES = [
  'login', 'register', 'profile', 'community', 'plugins', 'unity',
  'blender', 'admin', 'confidentiality', 'docs',
];

export function visitRouteFromHash(hash) {
  const route = hash.replace(/^#\/?/, '').split('?', 1)[0].toLowerCase();
  if (route.startsWith('docs/')) return '/#/docs';

  const label = VISIT_ROUTES.find((knownRoute) => knownRoute === route);
  return label ? `/#/${label}` : '/';
}
