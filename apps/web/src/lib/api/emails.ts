import { api } from './client.ts';

/** An inbox thread as listed by `GET /api/emails` (metadata only, no body). */
export type EmailSummary = {
	id: string;
	/** Raw From header, e.g. `Maya Chen <maya@example.com>`. */
	from: string;
	subject: string;
	created_at: string;
	has_attachment: boolean;
};

export type EmailPage = { emails: EmailSummary[]; has_more: boolean };

/**
 * One page of the inbox's mail, newest first.
 * Pass the last id of the previous page as `after`.
 */
export function listEmails(inboxId: string, after?: string, limit = 50): Promise<EmailPage> {
	const params = new URLSearchParams({ inbox: inboxId, limit: String(limit) });
	if (after) params.set('after', after);
	return api<EmailPage>(`/emails?${params}`);
}

export type ThreadMessage = {
	id: string;
	direction: 'inbound' | 'outbound';
	/** Raw From header; may carry a display name (`Maya Chen <maya@example.com>`). */
	from: string;
	to: string[];
	cc: string[];
	subject: string;
	text: string | null;
	html: string | null;
	received_at: string;
	attachments: { id: string; filename: string | null; size: number | null }[];
};

/** A thread and its messages, oldest first. */
export type Thread = { id: string; subject: string; messages: ThreadMessage[] };

export function getThread(inboxId: string, threadId: string): Promise<Thread> {
	const params = new URLSearchParams({ inbox: inboxId });
	return api<Thread>(`/threads/${encodeURIComponent(threadId)}?${params}`);
}
