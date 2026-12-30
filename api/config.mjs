import { contactEnabled } from '../lib/contact.mjs';

export default {
  fetch(request) {
    if (request.method !== 'GET') return Response.json({ error: 'Method not supported.' }, { status: 405 });
    return Response.json({ contactEnabled: contactEnabled() }, { headers: { 'Cache-Control': 'no-store' } });
  }
};
