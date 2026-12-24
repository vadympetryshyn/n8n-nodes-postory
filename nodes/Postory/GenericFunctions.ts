import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	INodePropertyOptions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, sleep } from 'n8n-workflow';

import { PACKAGE_VERSION } from './version';

type Context = IExecuteFunctions | ILoadOptionsFunctions | IHookFunctions;

/** Every call names this package, so Postory counts n8n calls apart (never trusted for access). */
export const USER_AGENT = `n8n-nodes-postory/${PACKAGE_VERSION}`;

export async function baseUrl(this: Context): Promise<string> {
	const credentials = await this.getCredentials('postoryApi');
	const url = String(credentials.baseUrl || 'https://postory.io').trim();
	return url.replace(/\/+$/, '');
}

/**
 * A new random Idempotency-Key for each call, so it never matches a retry: a retried item is a new
 * request. Postory's own pace guard (no second post to an account within 10 minutes, no identical
 * text within 24 hours) is what stops a retried publish going out twice.
 */
export function idempotencyKey(): string {
	const hex = '0123456789abcdef';
	let out = 'n8n-';
	for (let i = 0; i < 32; i++) out += hex[Math.floor(Math.random() * 16)];
	return out;
}

function problemOf(error: unknown): IDataObject | undefined {
	const e = error as { response?: { body?: unknown; data?: unknown }; cause?: { response?: { data?: unknown } } };
	const body = e?.response?.body ?? e?.response?.data ?? e?.cause?.response?.data;
	if (body && typeof body === 'object') return body as IDataObject;
	if (typeof body === 'string') {
		try {
			return JSON.parse(body) as IDataObject;
		} catch {
			return undefined;
		}
	}
	return undefined;
}

/** What a refusal says as facts, kept on the thrown error (re-wrapping hands the same error back). */
export interface RefusalFacts {
	/** The account's owner must open the saved draft and confirm it (TikTok): the draft has to stay. */
	needsOwner?: boolean;
	/** Some account's post went out, is on its way or may have: the draft has to stay. */
	unsettled?: boolean;
	/** The words of `description` that say the draft is saved: untrue once the step deletes it. */
	savedNote?: string;
}

export function savedNote(postId?: string): string {
	return `. The post is saved as a draft in Postory${postId ? `: ${postId}` : ''}`;
}

/** The issues of a problem, a preflight entry or a delivery line (there under `error`). */
function issuesOf(entry: IDataObject): IDataObject[] {
	const issues = entry.issues ?? (entry.error as IDataObject | undefined)?.issues;
	return Array.isArray(issues) ? (issues as IDataObject[]) : [];
}

/** The issue that waits for the account's owner to confirm the post on its preview page. */
export function ownerIssue(entry: IDataObject): IDataObject | undefined {
	return [entry, (entry.error ?? {}) as IDataObject, ...issuesOf(entry)].find((one) => one.code === 'tiktok_consent_required');
}

/** Refusals of an account whose post went out, is on its way, or ended with no clear answer. */
const UNSETTLED = new Set([
	'already_published', 'already_publishing', 'already_scheduled', 'outcome_unconfirmed', 'partial_delivery', 'timeout', 'internal_error',
]);

/** Whether a problem or a delivery line leaves open that its post went out. */
export function isUnsettled(entry: IDataObject): boolean {
	return UNSETTLED.has(String(((entry.error ?? entry) as IDataObject).code));
}

/** The headline of a schedule no account confirmed. */
export function noneScheduled(lines: IDataObject[]): string {
	return lines.some(isUnsettled) ? 'The post may have been scheduled: check your calendar before you run this again' : 'Nothing was scheduled';
}

/** Each account that stands in the way, as a person reads it. */
export function accountReasons(entries: IDataObject[]): string {
	return entries
		.map((entry) => {
			const error = (entry.error ?? entry) as IDataObject;
			const why =
				issuesOf(entry).map((issue) => String(issue.message ?? issue.code)).join('; ') ||
				String(error.message ?? error.code ?? 'refused');
			return entry.label ? `${String(entry.label)}: ${why}` : why;
		})
		.join(' · ');
}

/** A Postory problem+json refusal as an n8n error a person can act on. */
function apiError(this: Context, error: unknown): NodeApiError {
	const problem = problemOf(error);
	if (!problem) return new NodeApiError(this.getNode(), error as JsonObject);
	const code = String(problem.code ?? '');
	let message = String(problem.message ?? problem.title ?? 'Postory refused the request');
	let description = `Postory code: ${code || 'unknown'}`;
	if (code === 'credit_limit' && problem.buy_url) {
		// The API's own message speaks to an AI app about "the user"; here the user reads it.
		message = 'Not enough Postory credits for this step';
		const [needed, available] = [problem.credits_needed, problem.credits_available];
		const numbers = needed != null && available != null ? `It needs ${needed} credits, you have ${available}. ` : '';
		description = `${numbers}Your plan and credits: ${problem.buy_url}`;
	} else if (code === 'trial_limit' && problem.buy_url) {
		description = `Your free trial does not include more of this. Start your plan: ${problem.buy_url}`;
	} else if (code === 'plan_limit' && problem.buy_url) {
		description = `Your Postory plan does not include this. A bigger plan does: ${problem.buy_url}`;
	} else if (code === 'subscription_required' && problem.buy_url) {
		message = 'This needs a Postory plan: without one only drafts are saved';
		description = `Start a plan, or the free trial if you have not had it: ${problem.buy_url}`;
	} else if (problem.next_allowed_at) {
		description = `${description}. Next allowed at ${problem.next_allowed_at}`;
	} else if (code === 'rate_limited') {
		description = `${description}. Postory's rate limit was reached; try again later`;
	}
	const issues = Array.isArray(problem.issues) ? (problem.issues as IDataObject[]) : [];
	const reasons = issues
		.map((issue) => {
			const text = String(issue.message ?? issue.code ?? '');
			const field = Array.isArray(issue.loc) ? (issue.loc as unknown[]).filter((l) => l !== 'body').join('.') : String(issue.field ?? '');
			return text && field ? `${field}: ${text}` : text;
		})
		.filter((m) => m);
	if (reasons.length) description = `${description}. ${reasons.join('; ')}`;
	const entries = [problem];
	const preflight = problem.preflight as IDataObject | undefined;
	if (preflight && typeof preflight === 'object') {
		const lines = Array.isArray(preflight.deliveries) ? (preflight.deliveries as IDataObject[]) : [preflight];
		entries.push(...lines);
		const why = lines
			.filter((line) => line.ok === false || (!line.confirmation_token && line.ok !== true))
			.map((line) => {
				const lineIssues = Array.isArray(line.issues) ? (line.issues as IDataObject[]) : [];
				const text = lineIssues.map((issue) => String(issue.message ?? issue.code)).join('; ');
				return text && line.label ? `${String(line.label)}: ${text}` : text;
			})
			.filter((m) => m);
		if (why.length) description = `${description}. ${why.join(' · ')}`;
	}
	// A schedule to several accounts, all refused: why is on each account's line.
	const refused = (Array.isArray(problem.deliveries) ? (problem.deliveries as IDataObject[]) : []).filter((line) => line.ok === false);
	if (refused.length) {
		entries.push(...refused);
		message = noneScheduled(refused);
		description = `${description}. ${accountReasons(refused)}`;
	}
	// These two speak to an API caller (a field to pass, an object to read); here a person reads them in n8n.
	const savedAs = typeof problem.post_id === 'string' ? problem.post_id : undefined;
	if (code === 'account_choice_required') {
		message = 'Pick an account: you have several connected and no default one';
		const labels = (Array.isArray(problem.accounts) ? (problem.accounts as IDataObject[]) : [])
			.map((account) => String(account.label ?? account.handle ?? account.connection_id))
			.join(', ');
		return new NodeApiError(this.getNode(), problem as JsonObject, {
			message,
			description: `Choose it in this step${labels ? ` (${labels})` : ''}, or set a default account in Postory → Channels`,
			httpCode: String(problem.status ?? ''),
		});
	}
	const facts: RefusalFacts = { needsOwner: entries.some((entry) => ownerIssue(entry)), unsettled: entries.some(isUnsettled) };
	if (code === 'preflight_failed') {
		message = 'Nothing went out: the post cannot be published or scheduled as it is';
		facts.savedNote = savedNote(savedAs);
		description = `${description.replace(/\.$/, '')}${facts.savedNote}`;
	}
	if (problem.hint) description = `${description}. ${String(problem.hint)}`;
	return Object.assign(new NodeApiError(this.getNode(), problem as JsonObject, {
		message,
		description,
		httpCode: String(problem.status ?? ''),
	}), facts);
}

/** One call to Postory's public API v1 (`path` starts with `/`). */
export async function postoryApiRequest(
	this: Context,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
	qs?: IDataObject,
	options: { idempotent?: boolean; returnFullResponse?: boolean } = {},
): Promise<IDataObject> {
	const headers: IDataObject = { 'User-Agent': USER_AGENT, Accept: 'application/json' };
	if (options.idempotent) headers['Idempotency-Key'] = idempotencyKey();
	const request: IHttpRequestOptions = {
		method,
		url: `${await baseUrl.call(this)}/api/v1${path}`,
		headers,
		json: true,
	};
	if (body && Object.keys(body).length) request.body = body;
	if (qs) {
		const clean: IDataObject = {};
		for (const [k, v] of Object.entries(qs)) if (v !== undefined && v !== '' && v !== null) clean[k] = v;
		if (Object.keys(clean).length) request.qs = clean;
	}
	if (options.returnFullResponse) request.returnFullResponse = true;
	for (let attempt = 0; ; attempt++) {
		try {
			return (await this.helpers.httpRequestWithAuthentication.call(this, 'postoryApi', request)) as IDataObject;
		} catch (error) {
			const problem = problemOf(error);
			// One short wait on a rate limit, then the refusal is the user's to see.
			if (problem?.code === 'rate_limited' && attempt === 0) {
				await sleep(5000);
				continue;
			}
			throw apiError.call(this, error);
		}
	}
}

/** Every page of a cursor-paginated list (`items`, `next_cursor`, `has_more`). */
export async function postoryApiRequestAllItems(
	this: IExecuteFunctions,
	path: string,
	qs: IDataObject,
	limit?: number,
	pageSize = 50,
): Promise<IDataObject[]> {
	const out: IDataObject[] = [];
	let cursor: string | undefined;
	do {
		const page = await postoryApiRequest.call(this, 'GET', path, undefined, {
			...qs,
			limit: limit ? Math.min(pageSize, limit - out.length) : pageSize,
			cursor,
		});
		out.push(...((page.items as IDataObject[]) ?? []));
		cursor = page.has_more ? (page.next_cursor as string) : undefined;
	} while (cursor && (!limit || out.length < limit));
	return limit ? out.slice(0, limit) : out;
}

const PENDING = new Set(['queued', 'running', 'pending']);

/** Poll a generation (`/generations`, `/images`, `/videos`) until it ends or `timeoutS` passes. */
export async function waitForGeneration(
	this: IExecuteFunctions,
	path: string,
	first: IDataObject,
	timeoutS: number,
): Promise<IDataObject> {
	let answer = first;
	const id = String(first.generation_id ?? '');
	const deadline = Date.now() + timeoutS * 1000;
	while (id && PENDING.has(String(answer.status)) && Date.now() < deadline) {
		const waitS = Math.max(1, Math.min(20, Math.floor((deadline - Date.now()) / 1000)));
		answer = await postoryApiRequest.call(this, 'GET', `${path}/${id}`, undefined, { wait_s: waitS });
	}
	return answer;
}

export async function getAccounts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/accounts');
	return ((answer.accounts as IDataObject[]) ?? []).map((a) => ({
		name: `${a.label ?? a.handle ?? a.connection_id} (${a.platform})`,
		value: String(a.connection_id),
		description: a.can_publish === false ? String(a.reason ?? 'Cannot publish now') : undefined,
	}));
}

/** The same list headed by the default account (empty), for reads: with none named and no default set, Postory reads every account. */
export async function getAccountsOrDefault(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return [{ name: 'Default Account (Every Account if None Is Set)', value: '' }, ...(await getAccounts.call(this))];
}

/** The same list headed by "New Account" (empty), for Get Connect Link: it reconnects an expired one of that network first. */
export async function getAccountsOrNew(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return [{ name: 'New Account (or the Expired One)', value: '' }, ...(await getAccounts.call(this))];
}

/** The user's saved sets, headed by None (empty): a post from one takes its accounts and setup. */
export async function getSets(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/sets');
	return [
		{ name: 'None', value: '' },
		...((answer.sets as IDataObject[]) ?? []).map((set) => ({ name: String(set.name), value: String(set.id) })),
	];
}

export async function getNetworks(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/networks');
	return ((answer.networks as IDataObject[]) ?? []).map((n) => ({
		name: String(n.label ?? n.network),
		value: String(n.network),
	}));
}

const DEFAULT_CHOICE = { name: 'Default', value: '' };

/** The text models Generate Post writes with. */
export async function getTextModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/generation-options');
	return [DEFAULT_CHOICE, ...((answer.models as IDataObject[]) ?? []).map((m) => ({ name: String(m.name ?? m.slug), value: String(m.slug) }))];
}

/** The models Generate Image draws with. */
export async function getImageModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/generation-options');
	const models = ((answer.image as IDataObject | null)?.models as IDataObject[]) ?? [];
	return [DEFAULT_CHOICE, ...models.map((m) => ({ name: String(m.name ?? m.id), value: String(m.id) }))];
}

/** The media library's folders. */
export async function getFolders(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/media-library', undefined, { limit: 1 });
	return [DEFAULT_CHOICE, ...((answer.folders as IDataObject[]) ?? []).map((f) => ({ name: String(f.name), value: String(f.id ?? f.folder_id) }))];
}

/** Every kind of post an account chooses from, with the networks that offer it. */
export async function getPostTypes(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/networks');
	const takers = new Map<string, string[]>();
	for (const n of (answer.networks as IDataObject[]) ?? []) {
		const kinds = (n.post_types as IDataObject[]) ?? [];
		if (kinds.length < 2) continue; // nothing to choose there
		for (const kind of kinds) takers.set(String(kind.id), [...(takers.get(String(kind.id)) ?? []), String(n.label ?? n.network)]);
	}
	return [DEFAULT_CHOICE, ...[...takers].map(([kind, on]) => ({ name: `${kind[0].toUpperCase()}${kind.slice(1).replace(/_/g, ' ')} (${on.join(', ')})`, value: kind }))];
}

/** Text with blank-line-separated parts → `[{text}]`, one part per thread post. */
export function toParts(text: string, splitThread: boolean): IDataObject[] {
	const parts = splitThread ? text.split(/\n\s*---\s*\n/) : [text];
	return parts.map((t) => t.trim()).filter((t) => t.length > 0).map((t) => ({ text: t }));
}

/** A delivery waiting for its time: `pending` in one answer, `scheduled` in another — one word here. */
function waiting(status: unknown): unknown {
	return status === 'pending' ? 'scheduled' : status;
}

/** The network of a delivery line; a line without it takes it from the post's accounts. */
function platformOf(answer: IDataObject, line: IDataObject): unknown {
	const own = (line.account as IDataObject | undefined)?.platform ?? line.platform;
	if (own) return own;
	const draft = answer.draft as IDataObject | undefined;
	const accounts = [answer.accounts, draft?.accounts, draft?.targets, draft ? [draft] : []].flatMap((list) =>
		Array.isArray(list) ? (list as IDataObject[]) : [],
	);
	return accounts.find((account) => account.platform && account.connection_id === line.connection_id)?.platform;
}

/** Why a delivery line was refused, for a workflow to act on: the code and, when its owner must confirm it, the page. */
function refusalOf(line: IDataObject): IDataObject {
	const error = line.error as IDataObject;
	const issue = ownerIssue(line) ?? issuesOf(line)[0] ?? error;
	const code = issue.code ?? error.code;
	return { ...(code ? { code } : {}), ...(issue.preview_url ? { preview_url: issue.preview_url } : {}) };
}

/** The fields most workflows read, for the Simplify switch. */
export function simplifyPost(answer: IDataObject): IDataObject {
	const keep = [
		'post_id',
		'status',
		'mode',
		'scheduled_post_id',
		'scheduled_at',
		'task_id',
		'web_url',
		'preview_url',
		'needs_confirmation',
		'permalink',
		'last_error',
		// A post from a set: the set's accounts no longer connected, and what of it was left off.
		'dropped_accounts',
		'skipped',
	];
	const out: IDataObject = {};
	for (const k of keep) if (answer[k] !== undefined && answer[k] !== null) out[k] = answer[k];
	// A one-call publish nests its one delivery under `publish`.
	const published = answer.publish as IDataObject | undefined;
	for (const k of ['task_id', 'permalink', 'last_error']) if (!out[k] && published?.[k]) out[k] = published[k];
	const schedule = answer.schedule as IDataObject | undefined;
	if (!out.scheduled_post_id && schedule?.scheduled_post_id) out.scheduled_post_id = schedule.scheduled_post_id;
	// Each delivery's ID is what Delivery → Get Status, Cancel and Reschedule take.
	const draft = answer.draft as IDataObject | undefined;
	const rows = (answer.deliveries ?? draft?.schedules) as IDataObject[] | undefined;
	if (Array.isArray(rows) && rows.length) {
		out.deliveries = rows.map((d) => ({
			id: d.scheduled_post_id ?? d.id ?? d.task_id,
			status: waiting(d.status),
			scheduled_at: d.scheduled_at ?? answer.scheduled_at,
			platform: platformOf(answer, d),
			connection_id: d.connection_id,
			permalink: d.permalink,
			...(d.error ? { error: (d.error as IDataObject).message, ...refusalOf(d) } : {}),
		}));
	}
	if (!out.deliveries && out.scheduled_post_id) {
		out.deliveries = [
			{
				id: out.scheduled_post_id,
				status: waiting(answer.status),
				scheduled_at: answer.scheduled_at,
				platform: platformOf(answer, answer),
				connection_id: answer.connection_id,
			},
		];
	}
	// One time for the whole post: said once at the top, whichever way the post was made.
	const times = [...new Set(((out.deliveries as IDataObject[]) ?? []).map((d) => d.scheduled_at).filter(Boolean))];
	if (!out.scheduled_at && times.length === 1) out.scheduled_at = times[0] as string;
	return out;
}
