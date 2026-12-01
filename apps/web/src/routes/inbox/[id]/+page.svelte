<script lang="ts">
	import { page } from '$app/state';
	import ThreadPage from '#lib/pages/ThreadPage.svelte';
</script>

{#key page.params.id}
	<ThreadPage id={page.params.id ?? ''} />
{/key}
