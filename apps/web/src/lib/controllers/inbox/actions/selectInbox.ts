import { listInboxes } from '#lib/api/inboxes.ts';
import { currentInbox, type CurrentInbox } from '#lib/stores/inbox.svelte.ts';
import type { InboxState } from '../state.svelte.ts';

/**
 * Returns the current inbox, picking the account's first one when none is set yet.
 * API errors propagate to the caller.
 */
export function createSelectInbox(state: InboxState) {
	return async function selectInbox(): Promise<CurrentInbox | null> {
		if (currentInbox.value) return currentInbox.value;
		const [first] = (await listInboxes()).inboxes;
		if (!first) {
			state.hasMore = false;
			state.error = 'No inboxes in your Resend account yet.';
			return null;
		}
		state.hasMore = true;
		currentInbox.value = { id: first.id, email_address: first.email_address };
		return currentInbox.value;
	};
}
