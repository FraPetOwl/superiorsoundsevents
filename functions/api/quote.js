function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateQuoteId() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `SS-${datePart}-${randPart}`;
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function buildQuoteEmail(body, quoteId) {
  const items = Array.isArray(body.items) ? body.items : [];
  const rentalDays = Number(body.rentalDays) || 1;
  const subtotal = Number(body.subtotal) || 0;
  const fulfillmentLabel =
    body.fulfillment === 'delivery'
      ? 'Delivery & On-Site Setup (Hudson Valley)'
      : 'Warehouse Pickup (91 College Ave, Poughkeepsie)';

  const itemsText = items
    .map(
      (i) =>
        `- ${i.quantity}x ${i.name} ($${i.price}/day x ${rentalDays}d = $${Number(i.price) * Number(i.quantity) * rentalDays})`
    )
    .join('\n');

  const itemRowsHtml = items
    .map((i) => {
      const lineTotal = Number(i.price) * Number(i.quantity) * rentalDays;
      return `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">
            ${escapeHtml(i.name)}
            <div style="font-size:12px;font-weight:400;color:#64748b;">${escapeHtml(i.category || '')}</div>
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">${escapeHtml(i.quantity)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">$${escapeHtml(i.price)}/day</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;">$${lineTotal.toLocaleString()}</td>
        </tr>
      `;
    })
    .join('');

  const subject = `[Quote ${quoteId}] $${subtotal.toLocaleString()} • ${body.eventType || 'Rental'} • ${body.name}`;

  const text = [
    `NEW RENTAL QUOTE REQUEST (${quoteId})`,
    `========================================`,
    `Client: ${body.name}`,
    `Phone: ${body.phone || 'N/A'}`,
    `Email: ${body.email || 'N/A'}`,
    `Event Type: ${body.eventType || 'Event'}`,
    `Venue / Town: ${body.venueCity || 'Hudson Valley'}`,
    `Dates: ${body.startDate || 'TBD'} to ${body.endDate || 'TBD'} (${rentalDays} ${rentalDays === 1 ? 'day' : 'days'})`,
    `Fulfillment: ${fulfillmentLabel}`,
    `Estimated Subtotal: $${subtotal.toLocaleString()}`,
    ``,
    `EQUIPMENT REQUESTED:`,
    itemsText || '(No items listed)',
    ``,
    `SPECIAL NOTES:`,
    body.notes || 'None',
    ``,
    `Tip: Hit Reply to respond directly to ${body.email || 'the client'}.`
  ].join('\n');

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f172a;color:#ffffff;padding:20px 24px;border-bottom:3px solid #06b6d4;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:#22d3ee;font-weight:700;">Superior Sounds • New Quote Request</div>
        <h1 style="margin:6px 0 0 0;font-size:22px;color:#ffffff;">${escapeHtml(quoteId)} — $${subtotal.toLocaleString()} Est.</h1>
      </div>

      <div style="padding:24px;color:#1e293b;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
          <tr>
            <td style="padding:12px 14px;width:50%;vertical-align:top;">
              <div style="font-size:11px;text-transform:uppercase;color:#0284c7;font-weight:700;margin-bottom:6px;">Customer</div>
              <div style="font-size:14px;font-weight:700;color:#0f172a;">${escapeHtml(body.name)}</div>
              <div style="font-size:13px;margin-top:4px;"><a href="tel:${escapeHtml(body.phone)}" style="color:#0284c7;text-decoration:none;font-weight:600;">${escapeHtml(body.phone || 'No phone')}</a></div>
              <div style="font-size:13px;margin-top:2px;"><a href="mailto:${escapeHtml(body.email)}" style="color:#0284c7;text-decoration:none;">${escapeHtml(body.email || 'No email')}</a></div>
            </td>
            <td style="padding:12px 14px;width:50%;vertical-align:top;">
              <div style="font-size:11px;text-transform:uppercase;color:#0284c7;font-weight:700;margin-bottom:6px;">Event Window</div>
              <div style="font-size:13px;"><strong>Type:</strong> ${escapeHtml(body.eventType || 'N/A')}</div>
              <div style="font-size:13px;"><strong>Location:</strong> ${escapeHtml(body.venueCity || 'Hudson Valley')}</div>
              <div style="font-size:13px;"><strong>Dates:</strong> ${escapeHtml(body.startDate)} → ${escapeHtml(body.endDate)} (${rentalDays}d)</div>
              <div style="font-size:13px;"><strong>Method:</strong> ${escapeHtml(fulfillmentLabel)}</div>
            </td>
          </tr>
        </table>

        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:13px;">
          <thead>
            <tr style="background:#0f172a;color:#ffffff;">
              <th style="padding:10px 12px;text-align:left;">Equipment</th>
              <th style="padding:10px 12px;text-align:center;">Qty</th>
              <th style="padding:10px 12px;text-align:center;">Rate</th>
              <th style="padding:10px 12px;text-align:right;">Total (${rentalDays}d)</th>
            </tr>
          </thead>
          <tbody>
            ${itemRowsHtml}
          </tbody>
        </table>

        <div style="text-align:right;font-size:18px;font-weight:800;color:#0f172a;margin-bottom:18px;">
          Estimated Subtotal: <span style="color:#0284c7;">$${subtotal.toLocaleString()}</span>
        </div>

        ${
          body.notes
            ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:12px 14px;font-size:13px;color:#78350f;">
                 <strong>Client Notes:</strong><br/>${escapeHtml(body.notes).replace(/\n/g, '<br/>')}
               </div>`
            : ''
        }

        <p style="margin-top:20px;font-size:12px;color:#64748b;">
          Hit <strong>Reply</strong> to email ${escapeHtml(body.name)} directly.
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
}

function buildContactEmail(body, refId) {
  const subject = `[Website Inquiry] ${body.eventType || 'General'} • ${body.name}`;

  const text = [
    `NEW WEBSITE INQUIRY (${refId})`,
    `========================================`,
    `Name: ${body.name}`,
    `Phone: ${body.phone || 'N/A'}`,
    `Email: ${body.email || 'N/A'}`,
    `Event Type: ${body.eventType || 'N/A'}`,
    `Event Date: ${body.eventDate || 'TBD'}`,
    `Venue / Location: ${body.venueLocation || 'Hudson Valley'}`,
    `Estimated Guest Count: ${body.guestCount || 'N/A'}`,
    ``,
    `MESSAGE:`,
    body.message || 'None',
    ``,
    `Tip: Hit Reply to respond directly to ${body.email || 'the client'}.`
  ].join('\n');

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f172a;color:#ffffff;padding:18px 24px;border-bottom:3px solid #06b6d4;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:#22d3ee;font-weight:700;">Superior Sounds • Website Inquiry</div>
        <h2 style="margin:6px 0 0 0;font-size:20px;color:#ffffff;">${escapeHtml(body.name)} — ${escapeHtml(body.eventType || 'Event Inquiry')}</h2>
      </div>
      <div style="padding:22px;color:#1e293b;font-size:14px;line-height:1.5;">
        <p><strong>Phone:</strong> <a href="tel:${escapeHtml(body.phone)}">${escapeHtml(body.phone || 'N/A')}</a></p>
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(body.email)}">${escapeHtml(body.email || 'N/A')}</a></p>
        <p><strong>Event Date:</strong> ${escapeHtml(body.eventDate || 'TBD')}</p>
        <p><strong>Venue / Location:</strong> ${escapeHtml(body.venueLocation || 'Hudson Valley')}</p>
        <p><strong>Guest Count:</strong> ${escapeHtml(body.guestCount || 'N/A')}</p>
        <div style="margin-top:14px;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
          <strong>Message:</strong><br/>${escapeHtml(body.message || 'No details provided.').replace(/\n/g, '<br/>')}
        </div>
      </div>
    </div>
  `;

  return { subject, text, html };
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, delivered: false, error: 'Invalid JSON request body' }, 400);
  }

  if (!body || !String(body.name || '').trim()) {
    return jsonResponse({ ok: false, delivered: false, error: 'Customer name is required' }, 400);
  }

  const quoteId = body.quoteId || generateQuoteId();
  const isContact = body.type === 'contact';
  const emailPayload = isContact ? buildContactEmail(body, quoteId) : buildQuoteEmail(body, quoteId);

  const apiKey = env?.RESEND_API_KEY;
  if (!apiKey) {
    return jsonResponse({
      ok: true,
      delivered: false,
      quoteId,
      reason: 'RESEND_API_KEY_NOT_CONFIGURED'
    });
  }

  const toEmail = env.QUOTE_TO_EMAIL || 'info@superiorsoundsevents.com';
  const fromEmail = env.QUOTE_FROM_EMAIL || 'Superior Sounds <onboarding@resend.dev>';

  const resendBody = {
    from: fromEmail,
    to: [toEmail],
    subject: emailPayload.subject,
    html: emailPayload.html,
    text: emailPayload.text
  };

  if (body.email && String(body.email).includes('@')) {
    resendBody.reply_to = String(body.email).trim();
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(resendBody)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return jsonResponse({
        ok: true,
        delivered: false,
        quoteId,
        reason: 'RESEND_REJECTED',
        detail: data?.message || `HTTP ${res.status}`
      });
    }

    return jsonResponse({
      ok: true,
      delivered: true,
      quoteId,
      emailId: data?.id || null
    });
  } catch (err) {
    return jsonResponse({
      ok: true,
      delivered: false,
      quoteId,
      reason: 'NETWORK_ERROR',
      detail: err?.message || 'Failed to reach email relay'
    });
  }
}
