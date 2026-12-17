import { BUSINESS } from '../constants/business';

export function createQuoteId() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `SS-${datePart}-${randPart}`;
}

export function formatPhoneInput(value) {
  let raw = String(value || '').replace(/\D/g, '');
  if (raw.length > 10) raw = raw.slice(0, 10);
  if (raw.length > 6) {
    return `(${raw.slice(0, 3)}) ${raw.slice(3, 6)}-${raw.slice(6)}`;
  }
  if (raw.length > 3) {
    return `(${raw.slice(0, 3)}) ${raw.slice(3)}`;
  }
  return raw;
}

export function formatQuoteSummaryText({
  quoteId,
  items = [],
  startDate = '',
  endDate = '',
  rentalDays = 1,
  fulfillment = 'pickup',
  subtotal = 0,
  client = {}
}) {
  const fulfillmentLabel =
    fulfillment === 'delivery'
      ? 'Delivery & Setup (Hudson Valley)'
      : `Warehouse Pickup (${BUSINESS.addressLine1})`;

  return [
    `Superior Sounds Quote Request (${quoteId})`,
    `Name: ${client.name || 'Client'}`,
    `Phone: ${client.phone || 'N/A'}`,
    `Email: ${client.email || 'N/A'}`,
    `Event: ${client.eventType || 'Event'} (${client.venueCity || 'Hudson Valley'})`,
    `Dates: ${startDate || 'TBD'} to ${endDate || 'TBD'} (${rentalDays} ${rentalDays === 1 ? 'day' : 'days'})`,
    `Fulfillment: ${fulfillmentLabel}`,
    ``,
    `Equipment:`,
    ...items.map((i) => `• ${i.quantity}x ${i.name} ($${i.price}/day)`),
    ``,
    `Estimated Subtotal: $${subtotal.toLocaleString()}`,
    client.notes ? `Notes: ${client.notes}` : null
  ]
    .filter(Boolean)
    .join('\n');
}

export async function submitToQuoteApi(payload) {
  try {
    const response = await fetch('/api/quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      return { ok: false, delivered: false, quoteId: payload.quoteId };
    }

    return await response.json();
  } catch {
    return { ok: false, delivered: false, quoteId: payload.quoteId };
  }
}
