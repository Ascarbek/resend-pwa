import type { Thread } from '#lib/api/emails.ts';
import type { EmailHeading } from '#lib/transitions/threadHandoff.ts';
import { initials } from './initials.ts';
import { parseDate } from './parseDate.ts';
import { senderName } from './senderName.ts';
import { time } from './time.ts';

/** A thread's header row (as in the inbox): first inbound sender, latest message time. */
export function threadHeading(thread: Thread): EmailHeading {
	const first =
		thread.messages.find((message) => message.direction === 'inbound') ?? thread.messages[0];
	const latest = thread.messages.at(-1);
	const date = parseDate(latest?.received_at ?? '');
	const from = first?.from ?? '';
	return {
		name: from,
		initials: initials(senderName(from)),
		date,
		time: time(date),
		subject: thread.subject
	};
}
