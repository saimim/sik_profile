// The browser-tab icon: the owner's initials on the accent colour. Updates itself when the name or colour changes.
import { initials, accent } from '../lib/content.js';

const escape = (s) => s.replace(/[<>&"']/g, '');

export function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="${accent}"/>
  <text x="32" y="43" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" fill="#fff">${escape(initials)}</text>
</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
