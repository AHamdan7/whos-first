// The page that opens the app in Expo Go. One kind of phone is enough.
export const phones = 1;
export default async function ({ open, ok }) {
  const go = (await open('go.html#01234567-89ab-cdef-0123-456789abcdef/76543210-89ab-cdef-0123-456789abcdef')); await go.snap('go');
  ok('the page for Expo Go has its button', await go.p.getByText('Open in Expo Go').getAttribute('href') === 'exp://u.expo.dev/01234567-89ab-cdef-0123-456789abcdef/group/76543210-89ab-cdef-0123-456789abcdef');
  const odd = await open('go.html#https://example.com/x'); ok('and no button for anything else', !await odd.p.getByText('Open in Expo Go').isVisible());
}
