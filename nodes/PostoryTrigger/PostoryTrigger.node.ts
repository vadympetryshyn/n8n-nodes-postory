import { createHmac, timingSafeEqual } from 'crypto';
import type {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { getAccounts, postoryApiRequest } from '../Postory/GenericFunctions';

/** Standard Webhooks: `v1,<base64 HMAC-SHA256 of "id.timestamp.body">`, key = base64 tail of `whsec_…`. */
export function verifySignature(
	secret: string,
	id: string,
	timestamp: string,
	body: string,
	header: string,
	nowS = Math.floor(Date.now() / 1000),
): boolean {
	if (!secret || !id || !timestamp || !header) return false;
	const ts = Number(timestamp);
	if (!Number.isFinite(ts) || Math.abs(nowS - ts) > 300) return false;
	const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
	const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${body}`).digest();
	return header.split(' ').some((candidate) => {
		const [version, value] = candidate.split(',', 2);
		if (version !== 'v1' || !value) return false;
		const given = Buffer.from(value, 'base64');
		return given.length === expected.length && timingSafeEqual(given, expected);
	});
}

export class PostoryTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Postory Trigger',
		name: 'postoryTrigger',
		icon: { light: 'file:postory.svg', dark: 'file:postory.dark.svg' },
		group: ['trigger'],
		version: [1],
		subtitle: '={{$parameter["events"].join(", ")}}',
		description: 'Starts the workflow when a Postory post is published, fails or is scheduled, a reply arrives or an import ends',
		defaults: { name: 'Postory Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'postoryApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				required: true,
				default: ['post.published'],
				options: [
					{ name: 'Import Completed', value: 'import.completed', description: 'An account data import ended' },
					{ name: 'Post Failed', value: 'post.failed', description: 'A delivery could not be published' },
					{ name: 'Post Published', value: 'post.published', description: 'A post went live on a network' },
					{ name: 'Post Scheduled', value: 'post.scheduled', description: 'A post was scheduled or queued' },
					{ name: 'Reply Received', value: 'reply.received', description: 'Someone replied under your post' },
				],
			},
			{
				displayName: 'Account Names or IDs',
				name: 'connectionIds',
				type: 'multiOptions',
				typeOptions: { loadOptionsMethod: 'getAccounts' },
				default: [],
				description:
					'Only events of these accounts; empty for all. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
			{
				displayName:
					'Postory sends events only to a public https address: a local n8n needs a tunnel. Each active Postory Trigger uses one of your 10 webhooks.',
				name: 'notice',
				type: 'notice',
				default: '',
			},
		],
	};

	methods = { loadOptions: { getAccounts } };

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				if (!data.webhookId) return false;
				try {
					const hook = await postoryApiRequest.call(this, 'GET', `/webhooks/${data.webhookId}`);
					if (hook.url === this.getNodeWebhookUrl('default') && hook.is_enabled !== false) return true;
				} catch (error) {
					// Gone or unreadable: make a new one.
					this.logger.warn(`Postory webhook ${String(data.webhookId)} not readable: ${(error as Error).message}`);
				}
				delete data.webhookId;
				delete data.secret;
				return false;
			},
			async create(this: IHookFunctions): Promise<boolean> {
				const events = this.getNodeParameter('events') as string[];
				const connectionIds = this.getNodeParameter('connectionIds', []) as string[];
				const body: IDataObject = {
					url: this.getNodeWebhookUrl('default'),
					events,
					name: `n8n: ${this.getWorkflow().name ?? this.getWorkflow().id}`.slice(0, 80),
				};
				if (connectionIds.length) body.connection_ids = connectionIds;
				const answer = await postoryApiRequest.call(this, 'POST', '/webhooks', body, undefined, { idempotent: true });
				const hook = answer.webhook as IDataObject;
				const data = this.getWorkflowStaticData('node');
				data.webhookId = hook.id;
				data.secret = answer.secret;
				return true;
			},
			async delete(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				if (data.webhookId) {
					try {
						await postoryApiRequest.call(this, 'DELETE', `/webhooks/${data.webhookId}`);
					} catch (error) {
						this.logger.warn(`Postory webhook ${String(data.webhookId)} not deleted: ${(error as Error).message}`);
						return false;
					}
				}
				delete data.webhookId;
				delete data.secret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const req = this.getRequestObject();
		const headers = this.getHeaderData() as IDataObject;
		const data = this.getWorkflowStaticData('node');
		const raw = (req as unknown as { rawBody?: Buffer }).rawBody;
		const body = raw ? raw.toString('utf8') : JSON.stringify(this.getBodyData());
		const ok = verifySignature(
			String(data.secret ?? ''),
			String(headers['webhook-id'] ?? ''),
			String(headers['webhook-timestamp'] ?? ''),
			body,
			String(headers['webhook-signature'] ?? ''),
		);
		if (!ok) {
			const res = this.getResponseObject();
			res.status(401).json({ error: 'invalid signature' });
			return { noWebhookResponse: true };
		}
		const event = this.getBodyData() as IDataObject;
		// The test call (`webhook.test`) proves the link; it starts no workflow.
		if (event.type === 'webhook.test') return { webhookResponse: { ok: true } };
		return { workflowData: [this.helpers.returnJsonArray([event])] };
	}
}
