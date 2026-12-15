import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, absUrl } from '../data/site';

/**
 * /llms.txt: a plain-text summary of the site for AI assistants, built from
 * the same content collections as the pages so it cannot drift from them.
 */
export const GET: APIRoute = async () => {
  const services = (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);
  const areas = (await getCollection('areas')).sort((a, b) => a.data.order - b.data.order);
  const projects = await getCollection('projects', ({ data }) => !data.draft);

  const lines = [
    `# ${SITE.title}`,
    '',
    `> Joinery-led building contractor based in Stirling, Scotland, trading since ${SITE.foundingYear}. Kitchens, loft conversions, house extensions and general joinery for homeowners in and around Stirling. Fully insured; free, no-obligation quotes.`,
    '',
    `${SITE.legalName} is a company registered in Scotland (company number ${SITE.companyNumber}). Jamie has been a joiner for over 20 years and set up the company in ${SITE.foundingYear}. The business is joinery-led: most work starts with in-house carpentry and joinery, and other trades are coordinated as needed for larger projects such as extensions and loft conversions.`,
    '',
    '## Services',
    '',
    ...services.map((s) => `- [${s.data.cardTitle ?? s.data.title}](${absUrl(`/services/${s.id}/`)}): ${s.data.shortDescription}`),
    '',
    '## Areas covered',
    '',
    ...areas.map((a) => `- [${a.data.title}](${absUrl(`/areas/${a.id}/`)}): ${a.data.intro} Covers ${a.data.covers.join(', ')} (${a.data.postcodes.join(', ')}).`),
    `- [All areas covered](${absUrl('/areas/')})`,
    '',
    '## Portfolio',
    '',
    ...projects.map((p) => `- [${p.data.title}](${absUrl(`/portfolio/${p.id}/`)}): ${p.data.description} ${p.data.location}, ${p.data.completedDate}.`),
    `- [All projects](${absUrl('/portfolio/')})`,
    '',
    '## Other pages',
    '',
    `- [About](${absUrl('/about/')}): Company background and history since ${SITE.foundingYear}.`,
    `- [Contact](${absUrl('/contact/')}): Free quote request form, phone, email and WhatsApp.`,
    `- [Privacy Policy](${absUrl('/privacy/')})`,
    '',
    '## Contact',
    '',
    `- Phone: ${SITE.phone}`,
    `- Email: ${SITE.email}`,
    `- WhatsApp: ${SITE.whatsappUrl}`,
    `- Hours: ${SITE.hours}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
