import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { ApiError } from '#lib/api/client.ts';
import { getThread } from '#lib/api/emails.ts';
import { currentInbox } from '#lib/stores/inbox.svelte.ts';
import { accessToken } from '#lib/stores/session.svelte.ts';
import type { ThreadState } from '../state.svelte.ts';

/** Fetches the thread with its message bodies. */
export function createLoadThread(state: ThreadState, threadId: string) {
	return async function loadThread(): Promise<void> {
		if (state.loading) return;
		const inbox = currentInbox.value;
		if (!inbox) {
			state.error = 'No inbox selected.';
			return;
		}
		state.loading = true;
		state.error = '';
		try {
			state.thread = await getThread(inbox.id, threadId);
		} catch (err) {
			if (err instanceof ApiError && err.status === 401) {
				accessToken.value = '';
				await goto(resolve('/login'));
				return;
			}
			state.error =
				err instanceof ApiError && err.status === 429
					? 'Resend is rate limiting us. Try again in a moment.'
					: err instanceof ApiError && err.status === 404
						? 'This thread no longer exists.'
						: 'Couldn’t load this thread.';
		} finally {
			state.loading = false;
		}
	};
}
