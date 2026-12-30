const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function contactEnabled(env = process.env) {
  return Boolean(env.RESEND_API_KEY && env.CONTACT_FROM);
}

export async function sendEnquiry(input, env = process.env, send = fetch) {
  const result = (status, body) => ({ status, body });
  if (!contactEnabled(env)) return result(503, { error: 'Email delivery is not configured.' });
  if (!input || typeof input !== 'object') return result(400, { error: 'Invalid enquiry.' });
  const field = (key, max) => typeof input[key] === 'string' ? input[key].trim().slice(0, max) : '';
  const name = field('name', 120), email = field('email', 254), company = field('company', 160);
  const type = field('type', 100), budget = field('budget', 100), description = field('description', 5000);
  if (!name || !emailPattern.test(email) || !type || !description) return result(400, { error: 'Complete the required fields.' });
  try {
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json', 'User-Agent': 'RobertKamauPortfolio/1.0' },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO || 'blender.lets@gmail.com'],
        reply_to: email,
        subject: 'Portfolio enquiry: ' + type.replace(/[\r\n]/g, ' '),
        text: ['Name: ' + name, 'Email: ' + email, 'Organisation: ' + (company || '—'), 'Project type: ' + type, 'Budget: ' + (budget || '—'), '', description].join('\n')
      })
    });
    if (!response.ok) return result(502, { error: 'Email delivery failed.' });
    return result(200, { sent: true });
  } catch {
    return result(502, { error: 'Email delivery failed.' });
  }
}
