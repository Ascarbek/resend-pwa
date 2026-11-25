import { getThread } from '#lib/api/emails.ts';
import { currentInbox } from '#lib/stores/inbox.svelte.ts';

/** Fetches the tapped thread and logs everything. Temporary until the thread view exists. */
export function createOpenThread() {
	return async function openThread(threadId: string): Promise<void> {
		const inbox = currentInbox.value;
		if (!inbox) return;
		try {
			const res = (await getThread(inbox.id, threadId)) as {
				thread: unknown;
				latest_inbound: unknown;
				latest_inbound_error: unknown;
			};
			console.log('thread', threadId, res);
			console.log('thread messages (inboxes.threads.emails.list)', res.thread);
			console.log('latest inbound (emails.receiving.get)', res.latest_inbound);
			if (res.latest_inbound_error) console.error('receiving.get failed', res.latest_inbound_error);
		} catch (err) {
			console.error('Couldn’t load thread', threadId, err);
		}
	};
}
