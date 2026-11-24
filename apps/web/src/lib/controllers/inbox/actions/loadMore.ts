import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { ApiError } from '#lib/api/client.ts';
import { listEmails } from '#lib/api/emails.ts';
import { currentInbox } from '#lib/stores/inbox.svelte.ts';
import { accessToken } from '#lib/stores/session.svelte.ts';
import type { InboxState } from '../state.svelte.ts';
import { createSelectInbox } from './selectInbox.ts';

/**
 * Fetches the current inbox's next page (cursor = last loaded id) and appends it.
 * Picks the current inbox first if none is set.
 */
export function createLoadMore(state: InboxState) {
	const selectInbox = createSelectInbox(state);
	return async function loadMore(): Promise<void> {
		if (state.loading) return;
		state.loading = true;
		state.error = '';
		try {
			const inbox = await selectInbox();
			if (!inbox || !state.hasMore) return;
			const page = await listEmails(inbox.id, state.emails.at(-1)?.id);
			const seen = new Set(state.emails.map((email) => email.id));
			state.batchStart = state.emails.length;
			state.emails.push(...page.emails.filter((email) => !seen.has(email.id)));
			state.hasMore = page.has_more;
		} catch (err) {
			if (err instanceof ApiError && err.status === 401) {
				// Token no longer accepted (rotated on the server): sign in again.
				accessToken.value = '';
				await goto(resolve('/login'));
				return;
			}
			// The stored inbox may have been deleted in Resend: pick again on retry.
			if (err instanceof ApiError && err.status === 404) currentInbox.value = null;
			state.error =
				err instanceof ApiError && err.status === 429
					? 'Resend is rate limiting us. Try again in a moment.'
					: 'Couldn’t load emails.';
		} finally {
			state.loading = false;
		}
	};
}
