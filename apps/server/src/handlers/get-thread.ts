import type { BunRequest } from 'bun';
import { getResend } from '../resend/client.ts';
import { resendError } from '../resend/errors.ts';

/**
 * The messages of one inbox thread, plus the newest inbound message fetched separately with
 * `emails.receiving.get` (exploring which call carries the sender's display name).
 * Path: `/api/threads/:id`. Query: `inbox` (inbox id, required).
 */
export async function getThread(req: Request): Promise<Response> {
	const threadId = (req as BunRequest<'/api/threads/:id'>).params.id;
	const inboxId = new URL(req.url).searchParams.get('inbox');
	if (!inboxId) return Response.json({ error: 'missing inbox' }, { status: 400 });

	const resend = getResend();
	const { data, error } = await resend.inboxes.threads.emails.list({
		inboxId,
		threadId,
		limit: 100
	});
	if (error) return resendError(error);

	const latestInbound = data.data
		.filter((message) => message.direction === 'inbound')
		.reduce<(typeof data.data)[number] | null>(
			(latest, message) =>
				!latest || Date.parse(message.received_at) > Date.parse(latest.received_at)
					? message
					: latest,
			null
		);
	const received = latestInbound ? await resend.emails.receiving.get(latestInbound.id) : null;

	// Passed through as-is for now; shape it once the thread view exists.
	return Response.json({
		thread: data,
		latest_inbound_id: latestInbound?.id ?? null,
		latest_inbound: received?.data ?? null,
		latest_inbound_error: received?.error ?? null
	});
}
