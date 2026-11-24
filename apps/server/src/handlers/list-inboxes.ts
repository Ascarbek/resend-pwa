import { getResend } from '../resend/client.ts';
import { resendError } from '../resend/errors.ts';

/** The account's inboxes (Resend returns them newest first). */
export async function listInboxes(): Promise<Response> {
	const { data, error } = await getResend().inboxes.list({ limit: 100 });
	if (error) return resendError(error);

	return Response.json({
		inboxes: data.data.map((inbox) => ({
			id: inbox.id,
			name: inbox.name,
			email_address: inbox.email_address,
			unread: inbox.unread
		})),
		has_more: data.has_more
	});
}
