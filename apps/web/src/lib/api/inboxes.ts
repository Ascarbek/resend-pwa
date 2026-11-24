import { api } from './client.ts';

/** An inbox as listed by `GET /api/inboxes`. */
export type Inbox = {
	id: string;
	name: string | null;
	email_address: string;
	unread: number;
};

export type InboxList = { inboxes: Inbox[]; has_more: boolean };

/** The account's inboxes, newest first. */
export function listInboxes(): Promise<InboxList> {
	return api<InboxList>('/inboxes');
}
