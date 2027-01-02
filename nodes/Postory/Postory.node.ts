import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError, sleep } from 'n8n-workflow';

import type { RefusalFacts } from './GenericFunctions';
import {
	accountReasons,
	getAccounts,
	getAccountsOrDefault,
	getAccountsOrNew,
	getFolders,
	getImageModels,
	getNetworks,
	getPostTypes,
	getSets,
	getTextModels,
	isUnsettled,
	noneScheduled,
	postoryApiRequest,
	postoryApiRequestAllItems,
	simplifyPost,
	toParts,
	USER_AGENT,
	waitForGeneration,
} from './GenericFunctions';
import { fieldProperties, operationProperties, resourceProperty } from './PostoryDescription';

/** Media options only a video takes (dropped for an image). */
const VIDEO_ONLY = ['start_image', 'sound', 'reference_images', 'reference_videos', 'reference_audio', 'continue_video'];
/** Media options only an image takes (dropped for a video). */
const IMAGE_ONLY = ['images', 'example_images'];
/** Media options typed as comma-separated IDs and sent as a list. */
const ID_LISTS = ['reference_images', 'reference_videos', 'reference_audio', 'images', 'example_images'];

function list(value: unknown): string[] {
	return String(value ?? '')
		.split(',')
		.map((v) => v.trim())
		.filter((v) => v.length > 0);
}

/** Account ids from the picker (an array) or from an expression or an AI tool's `$fromAI` (a string, comma-separated or a JSON array). */
function ids(value: unknown): string[] {
	if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter((v) => v.length > 0);
	const text = String(value ?? '').trim();
	if (text.startsWith('[')) {
		try {
			const parsed: unknown = JSON.parse(text);
			if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter((v) => v.length > 0);
		} catch {
			// not JSON: read it as a comma-separated list
		}
	}
	return list(text);
}

/** The account picked under Options (empty: what the call does with none — the default account, else every account for a read). */
function accountOf(this: IExecuteFunctions, i: number): string {
	const options = this.getNodeParameter('accountOptions', i, {}) as IDataObject;
	return String(options.connectionId || this.getNodeParameter('connectionId', i, '') || '');
}

/** A required ID field, trimmed; an empty one (an expression that found nothing) is the user's to fix. */
function required(this: IExecuteFunctions, name: string, i: number): string {
	const value = String(this.getNodeParameter(name, i, '') ?? '').trim();
	if (!value || value === 'undefined' || value === 'null') {
		throw new NodeOperationError(this.getNode(), `${name} is empty`, {
			itemIndex: i,
			description: 'Check the expression that fills it: the previous node gave no value',
		});
	}
	return value;
}

/** A date or time with no offset: what the n8n date picker stores (`2026-12-28T09:30:00`) and most sheets hold. */
const WALL_CLOCK = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;

/** How far `zone` is ahead of UTC at `at`, in ms. */
function zoneOffset(zone: string, at: number): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
	}).formatToParts(at);
	const n = (type: string) => Number(parts.find((part) => part.type === type)?.value);
	return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - at;
}

/** The moment in UTC. A time with no offset is the workflow's own time (Workflow settings → Timezone), as in n8n's nodes. */
function isoTime(this: IExecuteFunctions, value: unknown): string {
	const text = String(value ?? '').trim();
	const wall = WALL_CLOCK.exec(text);
	if (wall) {
		const [year, month, day, hour, minute, second] = wall.slice(1).map((v) => Number(v ?? 0));
		const asUtc = Date.UTC(year, month - 1, day, hour, minute, second);
		const zone = this.getTimezone();
		// Twice: the first guess may sit on the other side of a clock change.
		const guess = asUtc - zoneOffset(zone, asUtc);
		return new Date(asUtc - zoneOffset(zone, guess)).toISOString();
	}
	const date = new Date(text);
	return Number.isNaN(date.getTime()) ? text : date.toISOString();
}

export class Postory implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Postory',
		name: 'postory',
		icon: { light: 'file:postory.svg', dark: 'file:postory.dark.svg' },
		group: ['output'],
		version: [1],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Create, schedule and publish social posts, and generate posts, images and videos with Postory AI',
		defaults: { name: 'Postory' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'postoryApi', required: true }],
		properties: [resourceProperty, ...operationProperties, ...fieldProperties],
	};

	methods = {
		loadOptions: {
			getAccounts, getAccountsOrDefault, getAccountsOrNew, getFolders, getImageModels, getNetworks, getPostTypes, getSets, getTextModels,
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const out = await run.call(this, resource, operation, i);
				for (const json of Array.isArray(out) ? out : [out]) {
					returnData.push({ json, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					const description = (error as { description?: string }).description;
					// Only error/message/details keys let n8n route the item to the error output (On Error: Continue (using error output)).
					returnData.push({ json: { error: (error as Error).message, ...(description ? { details: description } : {}) }, pairedItem: { item: i } });
					continue;
				}
				// Re-wrapping hands back an error already wrapped by the request helper.
				if (error instanceof NodeOperationError) throw new NodeOperationError(this.getNode(), error);
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}
		return [returnData];
	}
}

async function run(
	this: IExecuteFunctions,
	resource: string,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const key = { idempotent: true };

	// ------------------------------------------------------------- account
	if (resource === 'account') {
		if (operation === 'getAll') {
			const answer = await postoryApiRequest.call(this, 'GET', '/accounts');
			return (answer.accounts as IDataObject[]) ?? [];
		}
		if (operation === 'getNetworks') {
			const answer = await postoryApiRequest.call(this, 'GET', '/networks');
			return (answer.networks as IDataObject[]) ?? [];
		}
		if (operation === 'getConnectLink') {
			const network = this.getNodeParameter('network', i) as string;
			const connectionId = accountOf.call(this, i);
			return postoryApiRequest.call(this, 'GET', `/networks/${encodeURIComponent(network)}/connect-link`, undefined, {
				connection_id: connectionId,
			});
		}
	}

	// ---------------------------------------------------------------- post
	if (resource === 'post') {
		const postId = () => encodeURIComponent(required.call(this, 'postId', i));
		const simplify = () => this.getNodeParameter('simplify', i, true) as boolean;

		if (operation === 'create') return createPost.call(this, i);
		if (operation === 'get') return postoryApiRequest.call(this, 'GET', `/drafts/${postId()}`);
		if (operation === 'getAll') {
			const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
			const all = this.getNodeParameter('returnAll', i) as boolean;
			const limit = all ? undefined : (this.getNodeParameter('limit', i) as number);
			const connectionId = accountOf.call(this, i);
			return postoryApiRequestAllItems.call(this, '/drafts', { status: 'draft', ...filters, connection_id: connectionId }, limit);
		}
		if (operation === 'update') {
			const fields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
			const body = postBody.call(this, fields, i);
			if (fields.text) body.parts = toParts(String(fields.text), Boolean(fields.splitThread));
			const set = String(this.getNodeParameter('set', i, '') ?? '').trim();
			if (!Object.keys(body).length && !set) {
				throw new NodeOperationError(this.getNode(), 'Add a set or at least one field to change', { itemIndex: i });
			}
			// Postory takes a set alone: the fields go first, and the set is added to what they made.
			const changed = Object.keys(body).length
				? await postoryApiRequest.call(this, 'PATCH', `/drafts/${postId()}`, body)
				: undefined;
			return set ? postoryApiRequest.call(this, 'PATCH', `/drafts/${postId()}`, { set }) : (changed as IDataObject);
		}
		if (operation === 'schedule') {
			const when = this.getNodeParameter('when', i) as string;
			const scheduledAt = when === 'next_slot' ? 'next_slot' : isoTime.call(this, this.getNodeParameter('scheduledAt', i));
			const answer = await schedule.call(this, postId(), scheduledAt, i);
			return simplify() ? simplifyPost(answer) : answer;
		}
		if (operation === 'publish') {
			const answer = await publishNow.call(this, postId(), i);
			return simplify() ? simplifyPost(answer) : answer;
		}
		if (operation === 'comment') {
			return postoryApiRequest.call(this, 'POST', `/posts/${postId()}/comment-on-network`, {
				text: required.call(this, 'commentText', i),
				delay_seconds: Math.round((this.getNodeParameter('commentDelay', i, 0) as number) * 60),
			});
		}
		if (operation === 'archive') return postoryApiRequest.call(this, 'POST', `/drafts/${postId()}/archive`);
	}

	// --------------------------------------------------------------- media
	if (resource === 'media') {
		if (operation === 'saveVideoFrame') {
			const options = this.getNodeParameter('frameOptions', i, {}) as IDataObject;
			const body: IDataObject = {
				video_id: (this.getNodeParameter('frameVideoId', i) as string).trim(),
				at_seconds: this.getNodeParameter('atSeconds', i) as number,
			};
			if (String(options.folder ?? '').trim()) body.folder = String(options.folder).trim();
			return postoryApiRequest.call(this, 'POST', '/videos/frame', body);
		}
		if (operation === 'putOnBackground') {
			const options = this.getNodeParameter('backgroundOptions', i, {}) as IDataObject;
			const body: IDataObject = { image_id: required.call(this, 'backgroundImageId', i) };
			const background = String(this.getNodeParameter('background', i, '') ?? '').trim();
			if (background) body.background = background;
			// 0 is a value of its own here: no margin, square corners.
			if (options.padding !== undefined) body.padding = Number(options.padding);
			if (options.corners !== undefined) body.corners = Number(options.corners);
			if (options.shape) body.shape = options.shape;
			if (options.shadow) body.shadow = options.shadow;
			if (options.replace) body.replace = true;
			if (String(options.folder ?? '').trim()) body.folder = String(options.folder).trim();
			return postoryApiRequest.call(this, 'POST', '/images/background', body);
		}
		if (operation === 'editAudio') {
			const rows = ((this.getNodeParameter('audioParts', i, {}) as IDataObject).part ?? []) as IDataObject[];
			const parts = rows.map((row) => {
				const part: IDataObject = { audio_id: String(row.audio_id ?? '').trim() };
				if (Number(row.start) > 0) part.start = Number(row.start);
				if (Number(row.end) > 0) part.end = Number(row.end);
				return part;
			});
			if (!parts.length || parts.some((part) => !part.audio_id)) {
				throw new NodeOperationError(this.getNode(), 'Each part needs an Audio ID', { itemIndex: i });
			}
			const options = this.getNodeParameter('audioOptions', i, {}) as IDataObject;
			const body: IDataObject = { parts };
			if (Number(options.length) > 0) body.length = Number(options.length);
			if (Number(options.fade_in) > 0) body.fade_in = Number(options.fade_in);
			if (Number(options.fade_out) > 0) body.fade_out = Number(options.fade_out);
			if (String(options.folder ?? '').trim()) body.folder = String(options.folder).trim();
			if (options.keep) body.keep = options.keep;
			// With Keep it is made on a queue and paid for once: the same request again takes it up.
			let answer = await postoryApiRequest.call(this, 'POST', '/audio/edit', body);
			for (let tries = 0; answer.status === 'pending' && tries < 12; tries++) {
				await sleep(3000);
				answer = await postoryApiRequest.call(this, 'POST', '/audio/edit', body);
			}
			return answer;
		}
		if (operation === 'readVideo') {
			const path = `/media-library/${encodeURIComponent(required.call(this, 'videoId', i))}/read`;
			// Paid for once a file: the same request again takes up a read still running.
			let answer = await postoryApiRequest.call(this, 'POST', path, {});
			for (let tries = 0; answer.status === 'pending' && tries < 8; tries++) {
				await sleep(3000);
				answer = await postoryApiRequest.call(this, 'POST', path, {});
			}
			return answer;
		}
		if (operation === 'saveFromUrl') {
			const url = required.call(this, 'url', i);
			const options = this.getNodeParameter('libraryOptions', i, {}) as IDataObject;
			const given = Object.entries(options).filter(([, value]) => String(value ?? '').trim());
			return postoryApiRequest.call(this, 'POST', '/media-library/from-url', { url, ...Object.fromEntries(given) });
		}
		const postId = required.call(this, 'postId', i);
		const options = this.getNodeParameter('options', i, {}) as IDataObject;
		if (operation === 'upload') {
			const field = this.getNodeParameter('binaryPropertyName', i) as string;
			return uploadBinary.call(this, i, postId, field, options);
		}
		if (operation === 'attachFromUrl') {
			const url = this.getNodeParameter('url', i) as string;
			return postoryApiRequest.call(this, 'POST', `/drafts/${encodeURIComponent(postId)}/media/from-url`, { url, ...options });
		}
	}

	// ------------------------------------------------------------ delivery
	if (resource === 'delivery') {
		if (operation === 'getAll') {
			const all = this.getNodeParameter('returnAll', i) as boolean;
			const limit = all ? undefined : (this.getNodeParameter('limit', i) as number);
			const status = this.getNodeParameter('status', i) as string;
			return postoryApiRequestAllItems.call(this, '/deliveries', { status }, limit);
		}
		const id = encodeURIComponent(required.call(this, 'deliveryId', i));
		if (operation === 'getStatus') return postoryApiRequest.call(this, 'GET', `/deliveries/${id}`);
		if (operation === 'cancel') return postoryApiRequest.call(this, 'POST', `/deliveries/${id}/cancel`, {});
		if (operation === 'reschedule') {
			const scheduledAt = isoTime.call(this, this.getNodeParameter('scheduledAt', i));
			return postoryApiRequest.call(this, 'POST', `/deliveries/${id}/reschedule`, { scheduled_at: scheduledAt });
		}
	}

	// ------------------------------------------------------------- element
	if (resource === 'element') {
		if (operation === 'getAll') {
			const answer = await postoryApiRequest.call(this, 'GET', '/elements');
			const items = (answer.items as IDataObject[]) ?? [];
			if (this.getNodeParameter('returnAll', i)) return items;
			return items.slice(0, this.getNodeParameter('limit', i) as number);
		}
		const id = () => encodeURIComponent(required.call(this, 'elementId', i));
		if (operation === 'get') {
			const answer = await postoryApiRequest.call(this, 'GET', `/elements/${id()}`);
			return (answer.item as IDataObject) ?? answer;
		}
		if (operation === 'delete') return postoryApiRequest.call(this, 'DELETE', `/elements/${id()}`);
		if (operation === 'create' || operation === 'update') {
			const create = operation === 'create';
			const options = this.getNodeParameter(create ? 'createElementOptions' : 'updateElementOptions', i, {}) as IDataObject;
			const body: IDataObject = {};
			const name = String(this.getNodeParameter(create ? 'name' : 'newName', i, '')).trim();
			if (name) body.name = name;
			for (const [k, v] of Object.entries(options)) {
				if (k === 'asset_ids' || k === 'locations' || k === 'props' || k === 'characters') {
					// An empty list clears the files or the links on Update; Create sends none.
					const values = list(v);
					if (values.length || !create) body[k] = values;
				} else if (k === 'voice') {
					// Empty on Update unlinks the character's voice.
					if (String(v).trim() || !create) body.voice = String(v).trim();
				} else if (k === 'slug') {
					if (String(v).trim()) body.slug = String(v).trim();
				} else if (k === 'text') {
					if (String(v) !== '' || !create) body.text = v;
				} else if (v !== '' && v !== undefined) body[k] = v;
			}
			if (!create && !Object.keys(body).length) {
				throw new NodeOperationError(this.getNode(), 'Set a new name or an option to change', { itemIndex: i });
			}
			const answer = create
				? await postoryApiRequest.call(this, 'POST', '/elements', body, undefined, key)
				: await postoryApiRequest.call(this, 'PATCH', `/elements/${id()}`, body);
			return (answer.item as IDataObject) ?? answer;
		}
	}

	// ------------------------------------------------------------------ ai
	if (resource === 'ai') {
		if (operation === 'generatePost') {
			const options = this.getNodeParameter('postOptions', i, {}) as IDataObject;
			const body: IDataObject = { request: this.getNodeParameter('request', i) as string };
			const accounts = ids(this.getNodeParameter('connectionIds', i, []));
			if (accounts.length) body.connection_ids = accounts;
			for (const [k, v] of Object.entries(options)) {
				if (k === 'sources') {
					if (String(v).trim()) body.sources = [String(v)];
				}
				else if (k === 'documents') {
					const links = list(v);
					if (links.length) body.documents = links;
				}
				else if (k === 'image') {
					if (v === true) body.image = {};
				}
				else if (k === 'max_credits') {
					if (Number(v) > 0) body.max_credits = Number(v);
				} else if (v !== '' && v !== undefined) body[k] = v;
			}
			const first = await postoryApiRequest.call(this, 'POST', '/generations', body, undefined, key);
			return maybeWait.call(this, i, '/generations', first);
		}
		if (operation === 'generateImage' || operation === 'generateVideo') {
			const path = operation === 'generateImage' ? '/images' : '/videos';
			const options = this.getNodeParameter('mediaOptions', i, {}) as IDataObject;
			const maxCredits = Number(options.max_credits ?? 0);
			const body: IDataObject = { prompt: this.getNodeParameter('prompt', i) as string };
			for (const [k, v] of Object.entries(options)) {
				if (k === 'max_credits') continue;
				if (k === 'duration' && (operation !== 'generateVideo' || !Number(v))) continue;
				if (VIDEO_ONLY.includes(k) && operation !== 'generateVideo') continue;
				if (IMAGE_ONLY.includes(k) && operation !== 'generateImage') continue;
				if (k === 'variants' && Number(v) <= 1) continue;
				if (ID_LISTS.includes(k)) {
					const ids = String(v ?? '').split(',').map((s) => s.trim()).filter(Boolean);
					if (ids.length) body[k] = ids;
				} else if (v !== '' && v !== undefined) body[k] = v;
			}
			const quote = await postoryApiRequest.call(this, 'POST', `${path}/quote`, body);
			const price = Number(quote.price_credits ?? 0);
			if (maxCredits > 0 && price > maxCredits) {
				throw new NodeOperationError(this.getNode(), `The price is ${price} credits, above Max Credits (${maxCredits})`, {
					itemIndex: i,
				});
			}
			const first = await postoryApiRequest.call(this, 'POST', path, { confirmation_token: quote.confirmation_token }, undefined, key);
			return maybeWait.call(this, i, path, first);
		}
		if (operation === 'editVideo') {
			const rows = ((this.getNodeParameter('editParts', i, {}) as IDataObject).part ?? []) as IDataObject[];
			const parts = rows.map((row) => {
				const part: IDataObject = { video_id: String(row.video_id ?? '').trim() };
				if (Number(row.start) > 0) part.start = Number(row.start);
				if (Number(row.end) > 0) part.end = Number(row.end);
				return part;
			});
			if (!parts.length || parts.some((part) => !part.video_id)) {
				throw new NodeOperationError(this.getNode(), 'Each part needs a Video ID', { itemIndex: i });
			}
			const body: IDataObject = { parts };
			const editOptions = this.getNodeParameter('editOptions', i, {}) as IDataObject;
			const legacy = (name: string): unknown => this.getNodeParameter(name, i, '');
			const folder = String(editOptions.folder || legacy('folder') || '').trim();
			if (folder) body.folder = folder;
			const audioId = String(editOptions.editAudioId || legacy('editAudioId') || '').trim();
			if (audioId) {
				const audio: IDataObject = { audio_id: audioId, mode: editOptions.editAudioMode || legacy('editAudioMode') || 'replace' };
				const at = Number(editOptions.editAudioAt || legacy('editAudioAt') || 0);
				const from = Number(editOptions.editAudioStart || legacy('editAudioStart') || 0);
				if (at > 0) audio.at = at;
				if (from > 0) audio.start = from;
				if (Number(editOptions.editAudioEnd) > 0) audio.end = Number(editOptions.editAudioEnd);
				if (editOptions.editAudioLoop) audio.loop = true;
				if (Number(editOptions.editAudioFadeOut) > 0) audio.fade_out = Number(editOptions.editAudioFadeOut);
				body.audio = audio;
			}
			const names = String(editOptions.editCaptionsNames ?? '').split(',').map((s) => s.trim()).filter(Boolean);
			const text = String(editOptions.editCaptionsText ?? '').trim();
			if (editOptions.editCaptions !== 'none' && (editOptions.editCaptions || text || names.length)) {
				const captions: IDataObject = { style: editOptions.editCaptions || 'outline' };
				if (editOptions.editCaptionsPosition) captions.position = editOptions.editCaptionsPosition;
				if (text) captions.text = text;
				if (names.length) captions.names = names;
				body.captions = captions;
			}
			if (editOptions.editShape) {
				body.aspect_ratio = editOptions.editShape;
				if (editOptions.editCrop) body.crop = true;
			}
			if (Number(editOptions.editSpeed) > 0 && Number(editOptions.editSpeed) !== 1) body.speed = Number(editOptions.editSpeed);
			const first = await postoryApiRequest.call(this, 'POST', '/videos/edit', body, undefined, key);
			return maybeWait.call(this, i, '/videos', first);
		}
		if (operation === 'changeVideo') {
			const options = this.getNodeParameter('changeOptions', i, {}) as IDataObject;
			const body: IDataObject = {
				video_id: (this.getNodeParameter('changeVideoId', i) as string).trim(),
				prompt: (this.getNodeParameter('changePrompt', i) as string).trim(),
			};
			if (options.changer) body.changer = options.changer;
			if (options.resolution) body.resolution = options.resolution;
			if (options.work) body.work = options.work;
			const photos = String(options.reference_images ?? '').split(',').map((s) => s.trim()).filter(Boolean);
			if (photos.length) body.reference_images = photos;
			if (String(options.folder ?? '').trim()) body.folder = String(options.folder).trim();
			const quote = await postoryApiRequest.call(this, 'POST', '/videos/change/quote', body);
			const price = Number(quote.price_credits ?? 0);
			const maxCredits = Number(options.max_credits ?? 0);
			if (maxCredits > 0 && price > maxCredits) {
				throw new NodeOperationError(this.getNode(), `The price is ${price} credits, above Max Credits (${maxCredits})`, {
					itemIndex: i,
				});
			}
			const first = await postoryApiRequest.call(this, 'POST', '/videos/change', { confirmation_token: quote.confirmation_token }, undefined, key);
			return maybeWait.call(this, i, '/videos', first);
		}
		if (operation === 'upscaleVideo') {
			const options = this.getNodeParameter('upscaleOptions', i, {}) as IDataObject;
			const body: IDataObject = {
				video_id: (this.getNodeParameter('upscaleVideoId', i) as string).trim(),
				upscaler: this.getNodeParameter('upscaler', i) as string,
			};
			if (String(options.folder ?? '').trim()) body.folder = String(options.folder).trim();
			const quote = await postoryApiRequest.call(this, 'POST', '/videos/upscale/quote', body);
			const price = Number(quote.price_credits ?? 0);
			const maxCredits = Number(options.max_credits ?? 0);
			if (maxCredits > 0 && price > maxCredits) {
				throw new NodeOperationError(this.getNode(), `The price is ${price} credits, above Max Credits (${maxCredits})`, {
					itemIndex: i,
				});
			}
			const first = await postoryApiRequest.call(this, 'POST', '/videos/upscale', { confirmation_token: quote.confirmation_token }, undefined, key);
			return maybeWait.call(this, i, '/videos', first);
		}
		if (operation === 'getGeneration') {
			const kind = this.getNodeParameter('kind', i) as string;
			const id = encodeURIComponent(this.getNodeParameter('generationId', i) as string);
			return postoryApiRequest.call(this, 'GET', `/${kind}/${id}`);
		}
		if (operation === 'format') {
			return postoryApiRequest.call(this, 'POST', '/format', {
				text: this.getNodeParameter('text', i) as string,
				action: this.getNodeParameter('action', i) as string,
			}, undefined, key);
		}
	}

	// ----------------------------------------------------------- analytics
	if (resource === 'analytics') {
		const days = this.getNodeParameter('days', i) as number;
		const connectionId = accountOf.call(this, i);
		if (operation === 'getPostStats') {
			const postId = required.call(this, 'postId', i);
			return postoryApiRequest.call(this, 'GET', '/insights/post-stats', undefined, {
				post_id: postId, connection_id: connectionId, days,
			});
		}
		if (operation === 'getPerformance') {
			const since = this.getNodeParameter('since', i, '') as string;
			const until = this.getNodeParameter('until', i, '') as string;
			return postoryApiRequest.call(this, 'GET', '/insights/performance', undefined, {
				...(since || until ? { since, until } : { days }),
				connection_id: connectionId,
			});
		}
		if (operation === 'getPosts') {
			const since = this.getNodeParameter('since', i, '') as string;
			const until = this.getNodeParameter('until', i, '') as string;
			const all = this.getNodeParameter('returnAll', i) as boolean;
			const limit = all ? undefined : (this.getNodeParameter('limit', i) as number);
			return postoryApiRequestAllItems.call(this, '/archive/posts', {
				...(since || until ? { since, until } : { days }),
				connection_id: connectionId,
				sort: this.getNodeParameter('sort', i, 'recent') as string,
			}, limit);
		}
	}

	// --------------------------------------------------------------- reply
	if (resource === 'reply') {
		if (operation === 'getToAnswer') {
			const all = this.getNodeParameter('returnAll', i) as boolean;
			const limit = all ? undefined : (this.getNodeParameter('limit', i) as number);
			// Postory returns at most 10 replies a page; the cursor leads on.
			return postoryApiRequestAllItems.call(this, '/replies-to-answer', { connection_id: accountOf.call(this, i) }, limit, 10);
		}
		if (operation === 'getAll') {
			const all = this.getNodeParameter('returnAll', i) as boolean;
			const limit = all ? undefined : (this.getNodeParameter('limit', i) as number);
			const filters = this.getNodeParameter('replyFilters', i, {}) as IDataObject;
			return postoryApiRequestAllItems.call(this, '/archive/received-replies', {
				unanswered_only: filters.unanswered_only === true,
				connection_id: filters.connectionId,
				days: filters.days,
				q: filters.q,
			}, limit);
		}
		if (operation === 'answer') {
			const items = [{ reply_to: this.getNodeParameter('replyTo', i) as string, text: this.getNodeParameter('text', i) as string }];
			// Postory prices an answer first and sends it on the token it returns.
			const quote = await postoryApiRequest.call(this, 'POST', '/replies', { items });
			if (!quote.confirmation_token) throw replyNotSent.call(this, quote.items, i);
			const answer = await postoryApiRequest.call(this, 'POST', '/replies', { items, confirmation_token: quote.confirmation_token }, undefined, key);
			const lines = (answer.results ?? []) as IDataObject[];
			if (lines.length && lines.every((line) => line.ok === false)) throw replyNotSent.call(this, lines, i);
			return answer;
		}
	}

	throw new NodeOperationError(this.getNode(), `Unsupported operation ${resource}.${operation}`, { itemIndex: i });
}

/** The create/update body from the Additional Fields (text and media handled by the caller). */
function postBody(this: IExecuteFunctions, fields: IDataObject, i: number): IDataObject {
	const body: IDataObject = {};
	if (fields.firstComment) body.first_comment = fields.firstComment;
	if (fields.labels) body.labels = list(fields.labels);
	if (fields.postType) body.post_type = fields.postType;
	if (fields.networkSettings) {
		const raw = fields.networkSettings;
		let settings: IDataObject;
		try {
			settings = (typeof raw === 'string' ? JSON.parse(raw || '{}') : raw) as IDataObject;
		} catch {
			throw new NodeOperationError(this.getNode(), 'Network Settings is not valid JSON', { itemIndex: i });
		}
		if (Object.keys(settings).length) body.network_settings = settings;
	}
	const versions = ((fields.versions as IDataObject)?.version as IDataObject[]) ?? [];
	if (versions.length) {
		body.versions = versions
			.filter((v) => v.connectionId && v.text)
			.map((v) => ({ connection_id: v.connectionId, parts: toParts(String(v.text), Boolean(fields.splitThread)) }));
	}
	return body;
}

type Refusal = RefusalFacts & { message: string; description?: string | null; httpCode?: string | null };

/** Postory (or the node itself) said no, and nothing was done. A timeout (408 too), a 5xx or a lost answer is no refusal. */
function refused(error: unknown): boolean {
	const { unsettled, httpCode } = error as Refusal;
	if (unsettled) return false;
	return error instanceof NodeOperationError || (/^4\d\d$/.test(String(httpCode ?? '')) && String(httpCode) !== '408');
}

async function createPost(this: IExecuteFunctions, i: number): Promise<IDataObject> {
	const mode = this.getNodeParameter('mode', i) as string;
	const fields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
	const simplify = this.getNodeParameter('simplify', i, true) as boolean;
	const accounts = ids(this.getNodeParameter('connectionIds', i, []));
	const set = String(this.getNodeParameter('set', i, '') ?? '').trim();
	const parts = toParts(this.getNodeParameter('text', i, '') as string, Boolean(fields.splitThread));
	if (!parts.length && !set) throw new NodeOperationError(this.getNode(), 'Text is empty', { itemIndex: i });
	// With a set, what is left blank is the set's: send only what was filled in.
	const body: IDataObject = { ...postBody.call(this, fields, i), ...(parts.length ? { parts } : {}), ...(set ? { set } : {}) };
	if (accounts.length) body.connection_ids = accounts;
	const scheduledAt = mode === 'schedule' ? isoTime.call(this, this.getNodeParameter('scheduledAt', i)) : undefined;

	const urls = list(fields.mediaUrls);
	const binaries = list(fields.binaryProperties);
	const key = { idempotent: true };

	// No media: one call does it all.
	if (!urls.length && !binaries.length) {
		const answer = await postoryApiRequest.call(this, 'POST', '/posts', {
			...body, mode, ...(scheduledAt ? { scheduled_at: scheduledAt } : {}), ...(mode === 'now' ? { confirm: true } : {}),
		}, undefined, key);
		return simplify ? simplifyPost(answer) : answer;
	}

	// Media goes on the saved draft first, then the post goes out its way.
	const draft = await postoryApiRequest.call(this, 'POST', '/posts', { ...body, mode: 'draft' }, undefined, key);
	const postId = String(draft.post_id);
	// The accounts the draft was saved for: one disconnected meanwhile is refused, never swapped for another.
	const own = Array.isArray(draft.connection_ids) ? draft.connection_ids.map(String) : [];
	const media: IDataObject[] = [];
	let answer: IDataObject = {};
	try {
		for (const url of urls) {
			media.push(await postoryApiRequest.call(this, 'POST', `/drafts/${encodeURIComponent(postId)}/media/from-url`, { url }));
		}
		for (const field of binaries) media.push(await uploadBinary.call(this, i, postId, field, {}));
		// The answer reads like the one-call post's: mode, status and the post's links, media or not.
		if (mode === 'schedule' || mode === 'queue') {
			const scheduled = await schedule.call(this, encodeURIComponent(postId), mode === 'queue' ? 'next_slot' : String(scheduledAt), i, own);
			answer = { ...scheduled, status: scheduled.status === 'partially_scheduled' ? scheduled.status : 'scheduled' };
		} else if (mode === 'now') {
			answer = await publishNow.call(this, encodeURIComponent(postId), i, own);
		}
	} catch (error) {
		// A refused step leaves no draft behind: an hourly workflow would add one more on each run. An unclear
		// end (a timeout, a 5xx) keeps it: the post may have gone out.
		const facts = error as Refusal;
		const why = String(facts.description ?? '').replace(facts.savedNote ?? '', '');
		if (!refused(error)) {
			facts.description = `${why ? `${why}. ` : ''}The post is kept in Postory: ${postId}`;
		} else {
			facts.description = why;
			await postoryApiRequest.call(this, 'DELETE', `/drafts/${encodeURIComponent(postId)}`).catch(() => undefined);
		}
		if (error instanceof NodeOperationError) throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
		throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
	}
	const out: IDataObject = { ...draft, ...answer, post_id: postId, mode, ...(scheduledAt ? { scheduled_at: scheduledAt } : {}) };
	return simplify ? { ...simplifyPost(out), media_count: media.length } : { ...out, media };
}

/** A refused or failed answer is the step's error: the API answers 200 with the reason on its line. */
function replyNotSent(this: IExecuteFunctions, lines: unknown, i: number): NodeOperationError {
	const reasons = ((lines ?? []) as IDataObject[]).map((line) => ({
		error: line.error ?? { message: line.last_error ?? line.status },
	}));
	return new NodeOperationError(this.getNode(), 'The reply was not sent', {
		itemIndex: i,
		description: accountReasons(reasons),
	});
}

/** Queue a saved post. Several accounts answer one line each: nothing queued is an error, some is `partially_scheduled`. */
async function schedule(this: IExecuteFunctions, postId: string, scheduledAt: string, i: number, own: string[] = []): Promise<IDataObject> {
	if (own.length > 1) {
		const read = await postoryApiRequest.call(this, 'GET', `/drafts/${postId}`);
		const draft = (read.draft ?? read) as IDataObject;
		const accounts = Array.isArray(draft.accounts) ? (draft.accounts as IDataObject[]) : [];
		refuseOthers.call(this, [draft, ...accounts].filter((one) => one.connection_id), own, i);
	}
	const answer = await postoryApiRequest.call(this, 'POST', `/drafts/${postId}/schedule`, {
		scheduled_at: scheduledAt,
		...(own.length === 1 ? { connection_id: own[0] } : {}),
	}, undefined, { idempotent: true });
	if (!Array.isArray(answer.deliveries)) return answer;
	const lines = answer.deliveries as IDataObject[];
	const refused = lines.filter((line) => line.ok === false);
	if (refused.length === lines.length) {
		throw Object.assign(new NodeOperationError(this.getNode(), noneScheduled(refused), {
			itemIndex: i,
			description: accountReasons(refused),
		}), { unsettled: refused.some(isUnsettled) });
	}
	return { ...answer, status: refused.length ? 'partially_scheduled' : 'scheduled' };
}

/**
 * Check and price, then publish — one token per account when the post has several. As in `POST /posts`,
 * nothing goes out unless every account passes.
 */
async function publishNow(this: IExecuteFunctions, postId: string, i: number, own: string[] = []): Promise<IDataObject> {
	const one = own.length === 1 ? { connection_id: own[0] } : {};
	const preflight = await postoryApiRequest.call(this, 'POST', `/drafts/${postId}/preflight`, one);
	const entries = Array.isArray(preflight.deliveries) ? (preflight.deliveries as IDataObject[]) : [preflight];
	const blocked = entries.filter((entry) => !entry.confirmation_token);
	if (blocked.length) {
		throw new NodeOperationError(this.getNode(), 'Nothing was published: the post cannot go out as it is', {
			itemIndex: i,
			description: accountReasons(blocked),
		});
	}
	if (own.length) refuseOthers.call(this, entries, own, i);
	return publishWith.call(this, postId, entries, i);
}

/** The post goes only to the accounts it was saved for: all of them disconnected since, it would go to another one. */
function refuseOthers(this: IExecuteFunctions, entries: IDataObject[], own: string[], i: number): void {
	if (entries.length && entries.every((entry) => own.includes(String(entry.connection_id)))) return;
	throw new NodeOperationError(this.getNode(), 'The accounts this post is for are no longer connected. Nothing was sent.', {
		itemIndex: i,
	});
}

/**
 * Publish on each token. One account's refusal does not undo the others; none sent is the error, which says what
 * happened to each. An account with no clear answer is `unknown`, never `failed`: its post may have gone out.
 */
async function publishWith(this: IExecuteFunctions, postId: string, entries: IDataObject[], i: number): Promise<IDataObject> {
	const results: IDataObject[] = [];
	let sent = 0;
	const failures: Array<{ label: unknown; error: Refusal }> = [];
	for (const entry of entries) {
		try {
			const result = await postoryApiRequest.call(this, 'POST', `/drafts/${postId}/publish`, {
				confirmation_token: entry.confirmation_token,
			}, undefined, { idempotent: true });
			results.push({ ...(entry.connection_id ? { connection_id: entry.connection_id } : {}), ...result });
			sent++;
		} catch (error) {
			failures.push({ label: entry.label, error: error as Refusal });
			const { message, description } = error as Refusal;
			results.push({ connection_id: entry.connection_id, status: refused(error) ? 'failed' : 'unknown', error: { message, description } });
		}
	}
	if (!sent && failures.length === 1) throw failures[0].error;
	if (!sent) throw nothingPublished.call(this, failures, i);
	if (results.length === 1) return results[0];
	const statuses = [...new Set(results.map((result) => String(result.status)))];
	return { post_id: decodeURIComponent(postId), status: statuses.length === 1 ? statuses[0] : 'mixed', deliveries: results };
}

/** The error of a publish to several accounts that none confirmed: each one's own end, and whether any may have gone out. */
function nothingPublished(this: IExecuteFunctions, failures: Array<{ label: unknown; error: Refusal }>, i: number): NodeOperationError {
	const unsettled = failures.some(({ error }) => !refused(error));
	const lines = failures.map(({ label, error }) => {
		const why = String(error.description ?? '').replace(error.savedNote ?? '', '');
		const said = why && why !== error.message ? `${error.message}. ${why}` : error.message;
		return { label, error: { message: `${refused(error) ? 'not published' : 'may have been published'}: ${said}` } } as IDataObject;
	});
	return Object.assign(
		new NodeOperationError(this.getNode(), unsettled ? 'The post may have been published: check your accounts before you run this again' : 'Nothing was published', {
			itemIndex: i,
			description: accountReasons(lines),
		}),
		{ unsettled },
	);
}

/** Presign → PUT the bytes to storage → attach to the post. */
async function uploadBinary(
	this: IExecuteFunctions,
	i: number,
	postId: string,
	field: string,
	options: IDataObject,
): Promise<IDataObject> {
	const meta = this.helpers.assertBinaryData(i, field);
	const buffer = await this.helpers.getBinaryDataBuffer(i, field);
	const presign = await postoryApiRequest.call(this, 'POST', '/media', {
		post_id: postId,
		file_name: meta.fileName ?? `upload.${meta.fileExtension ?? 'bin'}`,
		mime_type: meta.mimeType,
		file_size: buffer.length,
		...options,
	}, undefined, { idempotent: true });
	const upload = presign.upload as IDataObject;
	await this.helpers.httpRequest({
		method: 'PUT',
		url: String(upload.url),
		headers: { ...((upload.headers as IDataObject) ?? {}), 'User-Agent': USER_AGENT },
		body: buffer,
		json: false,
	});
	return postoryApiRequest.call(this, 'POST', `/media/${encodeURIComponent(String(presign.media_id))}/attach`, {});
}

async function maybeWait(this: IExecuteFunctions, i: number, path: string, first: IDataObject): Promise<IDataObject> {
	const wait = this.getNodeParameter('wait', i, true) as boolean;
	if (!wait) return first;
	const timeout = this.getNodeParameter('timeout', i, 120) as number;
	return waitForGeneration.call(this, path, first, timeout);
}
