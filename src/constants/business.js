export const BUSINESS = {
  name: 'Superior Sounds',
  legalName: 'Superior Sounds Events',
  phoneDisplay: '845.475.5732',
  phoneFormatted: '(845) 475-5732',
  phoneHref: 'tel:+18454755732',
  smsNumber: '+18454755732',
  email: 'info@superiorsoundsevents.com',
  emailHref: 'mailto:info@superiorsoundsevents.com',
  addressLine1: '91 College Ave',
  addressLine2: 'Poughkeepsie, NY 12603',
  fullAddress: '91 College Ave, Poughkeepsie, NY 12603',
  hours: 'All Days: 11:00 AM – 7:00 PM',
  instagramHandle: '@superiorsounds',
  instagramUrl: 'https://www.instagram.com/superiorsounds'
};

export function buildSmsHref(message) {
  return `sms:${BUSINESS.smsNumber}?&body=${encodeURIComponent(message)}`;
}

export function buildMailtoHref(subject, body) {
  return `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
