import { getResend } from '../resend/client.ts';
import { resendError } from '../resend/errors.ts';

/**
 * One page of an inbox's mail (threads in its Inbox folder), newest first, using Resend's cursor
 * pagination. Query: `inbox` (inbox id, required), `limit` (1-100, default 50), `after` (id of the
 * last thread of the previous page).
 */
export async function listEmails(req: Request): Promise<Response> {
	const params = new URL(req.url).searchParams;
	const inboxId = params.get('inbox');
	if (!inboxId) return Response.json({ error: 'missing inbox' }, { status: 400 });
	const limit = Math.min(Math.max(Number(params.get('limit')) || 50, 1), 100);
	const after = params.get('after') || undefined;

	const { data, error } = await getResend().inboxes.threads.list({
		inboxId,
		folders: ['inbox'],
		limit,
		after
	});
	if (error) return resendError(error);

	return Response.json({
		emails: data.data.map((thread) => ({
			id: thread.id,
			from: thread.from ?? '',
			subject: thread.subject ?? '',
			created_at: thread.received_at,
			has_attachment: thread.has_attachment
		})),
		has_more: data.has_more
	});
}
