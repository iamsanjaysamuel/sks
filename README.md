# SK Studio Website

Open `index.html` directly, or run a small local server from this folder.

## Included

- Responsive one-page booking website for SK Studio
- SEO title, description, Open Graph tags, Twitter card tags, canonical tag, robots.txt, sitemap.xml, and LocalBusiness structured data
- Security-oriented meta tags including Content Security Policy and referrer policy
- Service sections and booking process content
- Gallery, testimonials, FAQ, and contact sections
- Booking form with name, email, phone, date, time, and duration
- Current duration options: 4 Hours and 8 Hours
- Future duration options shown as coming soon: 2 Hours and 6 Hours
- Enquiry email flow to contact@skstudio.space
- Floating WhatsApp chat button for +91 83094 92788
- Privacy-friendly unique visitor counter using browser local storage
- Responsive layout for mobile, tablet, laptop, and desktop screens

## Update Before Publishing

- Replace `https://skstudio.example/` in `index.html`, `robots.txt`, and `sitemap.xml` with the real domain.
- Replace `Full studio address to be updated here, India` with the exact studio address.
- Replace the testimonial coming-soon cards with real customer reviews after launch.
- Add more real gallery photos when available.
- Replace the local visitor counter with server analytics if you need true site-wide unique counts across all devices.

## Live Integration Notes

Before publishing, connect the form submission to a backend or form service.

Recommended production flow:

1. Submit booking request to a secure backend endpoint.
2. Send request email to the customer and owner.
3. Notify SK Studio by email or WhatsApp.
4. Call the customer within 5 minutes for confirmation.
5. Add payment and calendar blocking later if required.

The current static front end opens the visitor's email app with the enquiry details. Silent email sending requires a backend or form service.

## Hosting Security Headers

When hosting, configure these server headers in addition to the current meta tags:

- `Strict-Transport-Security`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Permissions-Policy`

## Security Readiness Check

- No third-party scripts are loaded.
- Booking data is escaped before being shown in the confirmation popup.
- WhatsApp opens in a new tab with `rel="noopener"`.
- Content Security Policy and referrer policy are present as meta tags.
- Visitor count is local and does not collect personal information.
- True production security headers must be configured at the hosting/server layer.
