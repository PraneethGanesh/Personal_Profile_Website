export function productionContactConfig(value) {
  if (!value?.trim()) {
    return { apiBaseUrl: '' };
  }
  let url;
  try { url = new URL(value.trim()); }
  catch { throw new Error('CONTACT_API_URL must be a valid HTTPS origin.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash
      || url.pathname !== '/' || !url.hostname.includes('.') || url.hostname.endsWith('.localhost')
      || url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '0.0.0.0') {
    throw new Error('CONTACT_API_URL must be a public HTTPS origin, with no credentials, path, query, or fragment. Do not include /api/contact.');
  }
  return { apiBaseUrl: url.origin };
}
