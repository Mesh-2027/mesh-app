// Operator details for Impressum and Datenschutz. Change here if anything changes.
export const OPERATOR = {
  name: "Patrick Düll",
  street: "Rosenbuschstraße 6",
  city: "80538 München",
  email: "patrickduell24@gmail.com",
};

// Where contact-form messages go (override with CONTACT_EMAIL on Vercel).
export const CONTACT_TO = process.env.CONTACT_EMAIL || OPERATOR.email;
