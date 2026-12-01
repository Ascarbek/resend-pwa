/** Readable plain text from an HTML email body (no scripts run, no resources load). */
export function htmlToText(html: string): string {
	if (!html) return '';
	const doc = new DOMParser().parseFromString(html, 'text/html');
	doc.querySelectorAll('script, style, head').forEach((el) => el.remove());
	doc.querySelectorAll('br').forEach((el) => el.replaceWith('\n'));
	doc.querySelectorAll('p, div, tr, li, h1, h2, h3, h4, h5, h6').forEach((el) => el.append('\n'));
	return (doc.body.textContent ?? '')
		.replace(/[ \t\u00a0]+/g, ' ')
		.replace(/ *\n */g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}
