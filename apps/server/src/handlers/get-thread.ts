import type { BunRequest } from 'bun';
import { getResend } from '../resend/client.ts';
import { resendError } from '../resend/errors.ts';

/**
 * One inbox thread with its messages (oldest first, bodies included).
 * Path: `/api/threads/:id`. Query: `inbox` (inbox id, required).
 */
export async function getThread(req: Request): Promise<Response> {
	const threadId = (req as BunRequest<'/api/threads/:id'>).params.id;
	const inboxId = new URL(req.url).searchParams.get('inbox');
	if (!inboxId) return Response.json({ error: 'missing inbox' }, { status: 400 });

	const { data, error } = await getResend().inboxes.threads.emails.list({
		inboxId,
		threadId,
		limit: 100
	});
	if (error) return resendError(error);

	const messages = data.data
		.map((message) => ({
			id: message.id,
			direction: message.direction,
			from: message.from,
			to: message.to,
			cc: message.cc,
			subject: message.subject ?? '',
			text: message.text,
			html: message.html,
			received_at: message.received_at,
			attachments: message.attachments
		}))
		.sort((a, b) => Date.parse(a.received_at) - Date.parse(b.received_at));

	return Response.json({ id: threadId, subject: messages[0]?.subject ?? '', messages });
}
