// kit 0.3.14 (DM M4 L1, 14 Dec 2026: Noy opened the lesson and got an old page): the page itself is not stamped (only what
// it links is), and a server with no Cache-Control (Python's http.server, GitHub Pages for 10 minutes) lets the browser
// keep an old index.html or review.html: it then loads the OLD stamped code and lesson.css, so a new screen shows with no
// styles. On load the page asks the server for its own HTML (no-cache) and compares the stamp of the module that started
// it; if the server's page is newer it reloads once, with ?fresh=<stamp> so it can never loop. No storage, no network
// beyond the page's own origin; nothing in a file:// page or when the stamps agree (the SCORM zip: always agree).
export async function freshPage(moduleUrl, entry) {
  try {
    if (location.protocol === 'file:') return;
    const mine = (new URL(moduleUrl).search.match(/[?&]v=([0-9A-Za-z]+)/) || [])[1];
    if (!mine) return;
    const res = await fetch(location.href, { cache: 'no-cache' });
    if (!res.ok) return;
    const html = await res.text();
    const theirs = (html.match(new RegExp(entry.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '\\?v=([0-9A-Za-z]+)')) || [])[1];
    if (!theirs || theirs === mine) return;
    const url = new URL(location.href);
    if (url.searchParams.get('fresh') === theirs) return; // reloaded once already: never loop
    url.searchParams.set('fresh', theirs);
    location.replace(url.href);
    await new Promise(() => {}); // the page is leaving: start nothing
  } catch { /* offline or blocked: keep the page as it is */ }
}
