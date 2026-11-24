import { persisted } from './persisted.svelte.ts';

export type CurrentInbox = { id: string; email_address: string };

/** The inbox the PWA is showing. For now this is the account's first inbox. */
export const currentInbox = persisted<CurrentInbox | null>('resend-pwa:current-inbox', null);
