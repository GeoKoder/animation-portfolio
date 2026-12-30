import { sendEnquiry } from '../lib/contact.mjs';

export default {
  async fetch(request) {
    if (request.method !== 'POST') return Response.json({ error: 'Method not supported.' }, { status: 405 });
    let input;
    try {
      const body = await request.text();
      if (body.length > 16000) return Response.json({ error: 'Enquiry is too long.' }, { status: 413 });
      input = JSON.parse(body);
    } catch {
      return Response.json({ error: 'Invalid enquiry.' }, { status: 400 });
    }
    const { status, body } = await sendEnquiry(input);
    return Response.json(body, { status });
  }
};
