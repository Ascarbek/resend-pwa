/** Maps a Resend SDK error to a response, keeping rate limits and not-found visible to the PWA. */
export function resendError(error: { message: string; statusCode: number | null }): Response {
	console.error(`[resend] ${error.statusCode ?? '?'}: ${error.message}`);
	const status = error.statusCode === 429 || error.statusCode === 404 ? error.statusCode : 502;
	return Response.json({ error: error.message }, { status });
}
