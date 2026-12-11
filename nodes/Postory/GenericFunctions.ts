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

/** A Postory problem+json refusal as an n8n error a person can act on. */
function apiError(this: Context, error: unknown): NodeApiError {
	const problem = problemOf(error);
	if (!problem) return new NodeApiError(this.getNode(), error as JsonObject);
	const code = String(problem.code ?? '');
	const message = String(problem.message ?? problem.title ?? 'Postory refused the request');
	let description = `Postory code: ${code || 'unknown'}`;
	if (code === 'credit_limit' && problem.buy_url) {
		description = `Not enough Postory credits (needed ${problem.credits_needed ?? '?'}, available ${
			problem.credits_available ?? '?'
		}). Buy credits: ${problem.buy_url}`;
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
	const preflight = problem.preflight as IDataObject | undefined;
	if (preflight && typeof preflight === 'object') {
		const lines = Array.isArray(preflight.deliveries) ? (preflight.deliveries as IDataObject[]) : [preflight];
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
	if (problem.hint) description = `${description}. ${String(problem.hint)}`;
	return new NodeApiError(this.getNode(), problem as JsonObject, {
		message,
		description,
		httpCode: String(problem.status ?? ''),
	});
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

/** The same list headed by "Default Account" (empty), for fields that may stay unset. */
export async function getAccountsOrDefault(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	return [{ name: 'Default Account', value: '' }, ...(await getAccounts.call(this))];
}

export async function getNetworks(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const answer = await postoryApiRequest.call(this, 'GET', '/networks');
	return ((answer.networks as IDataObject[]) ?? []).map((n) => ({
		name: String(n.label ?? n.network),
		value: String(n.network),
	}));
}

/** Text with blank-line-separated parts → `[{text}]`, one part per thread post. */
export function toParts(text: string, splitThread: boolean): IDataObject[] {
	const parts = splitThread ? text.split(/\n\s*---\s*\n/) : [text];
	return parts.map((t) => t.trim()).filter((t) => t.length > 0).map((t) => ({ text: t }));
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
			status: d.status,
			scheduled_at: d.scheduled_at,
			platform: (d.account as IDataObject | undefined)?.platform ?? d.platform,
			connection_id: d.connection_id,
			permalink: d.permalink,
			...(d.error ? { error: (d.error as IDataObject).message } : {}),
		}));
	}
	if (!out.deliveries && out.scheduled_post_id) {
		out.deliveries = [
			{
				id: out.scheduled_post_id,
				status: answer.status,
				scheduled_at: answer.scheduled_at,
				connection_id: answer.connection_id,
			},
		];
	}
	return out;
}
