import { goto } from '$app/navigation';
import { resolve } from '$app/paths';

/**
 * Back to the inbox. Pops history when the thread was opened from the inbox (so the system back
 * gesture stays in sync), otherwise (deep link, e.g. from a notification) replaces this entry.
 */
export function createBack(fromInbox: boolean) {
	return function back(): void {
		if (fromInbox) history.back();
		else void goto(resolve('/'), { replaceState: true });
	};
}
