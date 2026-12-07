import type { INodeProperties } from 'n8n-workflow';

const show = (resource: string, operation: string[]) => ({ show: { resource: [resource], operation } });

export const resourceProperty: INodeProperties = {
	displayName: 'Resource',
	name: 'resource',
	type: 'options',
	noDataExpression: true,
	options: [
		{ name: 'Account', value: 'account' },
		{ name: 'AI', value: 'ai' },
		{ name: 'Analytics', value: 'analytics' },
		{ name: 'Delivery', value: 'delivery' },
		{ name: 'Media', value: 'media' },
		{ name: 'Post', value: 'post' },
		{ name: 'Reply', value: 'reply' },
	],
	default: 'post',
};

// ---------------------------------------------------------------- operations
export const operationProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['account'] } },
		options: [
			{ name: 'Get Connect Link', value: 'getConnectLink', description: 'Get a link that connects or reconnects a social account', action: 'Get a connect link' },
			{ name: 'Get Many', value: 'getAll', description: 'List the connected social accounts', action: 'Get many accounts' },
			{ name: 'Get Networks', value: 'getNetworks', description: 'List the networks Postory posts to', action: 'Get networks' },
		],
		default: 'getAll',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['post'] } },
		options: [
			{ name: 'Archive', value: 'archive', description: 'Move a post to the archive', action: 'Archive a post' },
			{ name: 'Create', value: 'create', description: 'Create a post as a draft, scheduled, queued or published now', action: 'Create a post' },
			{ name: 'Get', value: 'get', description: 'Get a post', action: 'Get a post' },
			{ name: 'Get Many', value: 'getAll', description: 'List posts', action: 'Get many posts' },
			{ name: 'Publish Now', value: 'publish', description: 'Publish a saved post now', action: 'Publish a post now' },
			{ name: 'Schedule', value: 'schedule', description: 'Schedule a saved post at a time or the next free slot', action: 'Schedule a post' },
			{ name: 'Update', value: 'update', description: 'Change a post', action: 'Update a post' },
		],
		default: 'create',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['media'] } },
		options: [
			{ name: 'Attach From URL', value: 'attachFromUrl', description: 'Attach an image, video or audio file from a public URL to a post', action: 'Attach media from a URL' },
			{ name: 'Save Video Frame', value: 'saveVideoFrame', description: 'Save the still of a video at a moment to the media library as an image', action: 'Save a video frame' },
			{ name: 'Upload', value: 'upload', description: 'Upload a file from the input to a post', action: 'Upload media to a post' },
		],
		default: 'upload',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['delivery'] } },
		options: [
			{ name: 'Cancel', value: 'cancel', description: 'Cancel a scheduled delivery', action: 'Cancel a delivery' },
			{ name: 'Get Many', value: 'getAll', description: 'List scheduled, failed or published deliveries', action: 'Get many deliveries' },
			{ name: 'Get Status', value: 'getStatus', description: 'Get the publishing status of a delivery', action: 'Get a delivery status' },
			{ name: 'Reschedule', value: 'reschedule', description: 'Move a scheduled delivery to another time', action: 'Reschedule a delivery' },
		],
		default: 'getAll',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['ai'] } },
		options: [
			{ name: 'Edit Video', value: 'editVideo', description: 'Join, trim, cut or replace part of library videos into one new video (free, never re-encoded)', action: 'Edit a video' },
			{ name: 'Format Text', value: 'format', description: 'Fix and lay out a text by its format rules (3 credits when it changes something)', action: 'Format a text' },
			{ name: 'Generate Image', value: 'generateImage', description: 'Make an AI image (paid, priced before it starts)', action: 'Generate an image' },
			{ name: 'Generate Post', value: 'generatePost', description: 'Have Postory AI write posts, saved as drafts (paid)', action: 'Generate a post' },
			{ name: 'Generate Video', value: 'generateVideo', description: 'Make an AI video (paid, priced before it starts)', action: 'Generate a video' },
			{ name: 'Get Generation', value: 'getGeneration', description: 'Get the result of a post, image or video generation', action: 'Get a generation' },
			{ name: 'Upscale Video', value: 'upscaleVideo', description: 'Recreate a video below 1080p in 1080p (paid, priced before it starts)', action: 'Upscale a video' },
		],
		default: 'generatePost',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['analytics'] } },
		options: [
			{ name: 'Get Performance', value: 'getPerformance', description: 'Get totals for a period across accounts', action: 'Get performance' },
			{ name: 'Get Post Stats', value: 'getPostStats', description: 'Get one post’s latest counts and its counts per day', action: 'Get post stats' },
		],
		default: 'getPostStats',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['reply'] } },
		options: [
			{ name: 'Answer', value: 'answer', description: 'Answer a comment under your post', action: 'Answer a reply' },
			{ name: 'Get Many to Answer', value: 'getToAnswer', description: 'List comments under your posts that wait for an answer', action: 'Get replies to answer' },
		],
		default: 'getToAnswer',
	},
];

// ------------------------------------------------------------------- shared
const accountsField = (resource: string, operation: string[], description: string): INodeProperties => ({
	displayName: 'Account Names or IDs',
	name: 'connectionIds',
	type: 'multiOptions',
	typeOptions: { loadOptionsMethod: 'getAccounts' },
	default: [],
	displayOptions: show(resource, operation),
	description: `${description}. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.`,
});

const accountField = (resource: string, operation: string[], description: string): INodeProperties => ({
	displayName: 'Account Name or ID',
	name: 'connectionId',
	type: 'options',
	typeOptions: { loadOptionsMethod: 'getAccountsOrDefault' },
	default: '',
	displayOptions: show(resource, operation),
	description: `${description}. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.`,
});

const postIdField = (resource: string, operation: string[]): INodeProperties => ({
	displayName: 'Post ID',
	name: 'postId',
	type: 'string',
	required: true,
	default: '',
	displayOptions: show(resource, operation),
	description: 'The Postory post ID (post_id)',
});

const simplifyField = (resource: string, operation: string[]): INodeProperties => ({
	displayName: 'Simplify',
	name: 'simplify',
	type: 'boolean',
	default: true,
	displayOptions: show(resource, operation),
	description: 'Whether to return a simplified version of the response instead of the raw data',
});

const returnAll = (resource: string, operation: string[]): INodeProperties[] => [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: show(resource, operation),
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		displayOptions: { show: { resource: [resource], operation, returnAll: [false] } },
		description: 'Max number of results to return',
	},
];

// ------------------------------------------------------------------ account
const accountFields: INodeProperties[] = [
	{
		displayName: 'Network Name or ID',
		name: 'network',
		type: 'options',
		typeOptions: { loadOptionsMethod: 'getNetworks' },
		required: true,
		default: '',
		displayOptions: show('account', ['getConnectLink']),
		description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
	},
	accountField('account', ['getConnectLink'], 'An account to reconnect; Default Account connects a new one'),
];

// --------------------------------------------------------------------- post
const postFields: INodeProperties[] = [
	accountsField('post', ['create'], 'Where to post. Empty: your default account'),
	{
		displayName: 'Mode',
		name: 'mode',
		type: 'options',
		options: [
			{ name: 'Draft', value: 'draft', description: 'Save it; nothing goes out' },
			{ name: 'Next Free Slot', value: 'queue', description: 'Schedule it at the account’s next free posting slot' },
			{ name: 'Publish Now', value: 'now', description: 'Publish it right away (3 credits per account)' },
			{ name: 'Schedule', value: 'schedule', description: 'Schedule it at a time' },
		],
		default: 'draft',
		displayOptions: show('post', ['create']),
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 6 },
		required: true,
		default: '',
		displayOptions: show('post', ['create']),
		description: 'The post. With Thread on, a line with only --- starts the next post of the thread.',
	},
	{
		displayName: 'Scheduled At',
		name: 'scheduledAt',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['post'], operation: ['create'], mode: ['schedule'] } },
		description: 'When to publish (2 minutes to 30 days ahead)',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show('post', ['create', 'update']),
		options: [
			{
				displayName: 'First Comment',
				name: 'firstComment',
				type: 'string',
				typeOptions: { rows: 2 },
				default: '',
				description: 'A comment Postory adds under the post once it is published',
			},
			{
				displayName: 'Labels',
				name: 'labels',
				type: 'string',
				default: '',
				description: 'Comma-separated label names (the app’s tags)',
			},
			{
				displayName: 'Media Binary Properties',
				name: 'binaryProperties',
				type: 'string',
				default: '',
				placeholder: 'data',
				description: 'Comma-separated input binary fields to upload and attach to the first post',
			},
			{
				displayName: 'Media URLs',
				name: 'mediaUrls',
				type: 'string',
				default: '',
				description: 'Comma-separated public URLs of images, videos or audio to attach to the first post',
			},
			{
				displayName: 'Network Settings (JSON)',
				name: 'networkSettings',
				type: 'json',
				default: '{}',
				description: 'Per-account settings keyed by account ID, e.g. a YouTube title. Get Networks and Postory’s API docs list them.',
			},
			{
				displayName: 'Per-Account Texts',
				name: 'versions',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				default: {},
				description: 'A different text for one account',
				options: [
					{
						displayName: 'Version',
						name: 'version',
						values: [
							{ displayName: 'Account ID', name: 'connectionId', type: 'string', default: '' },
							{ displayName: 'Text', name: 'text', type: 'string', typeOptions: { rows: 4 }, default: '' },
						],
					},
				],
			},
			{
				displayName: 'Post Type',
				name: 'postType',
				type: 'string',
				default: '',
				description: 'The kind of post where a network has several (e.g. reel, story, short). Get Networks lists them.',
			},
			{
				displayName: 'Text (Update)',
				name: 'text',
				type: 'string',
				typeOptions: { rows: 6 },
				default: '',
				description: 'New text for the post (Update only)',
			},
			{
				displayName: 'Thread',
				name: 'splitThread',
				type: 'boolean',
				default: false,
				description: 'Whether a line with only --- starts the next post of a thread',
			},
		],
	},
	postIdField('post', ['get', 'update', 'schedule', 'publish', 'archive']),
	{
		displayName: 'Approval Token',
		name: 'approvalToken',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		description:
			'Only with publish approval turned on in Postory: the approval_token a Publish Now or Create returned, after the link was approved (valid 10 minutes). Empty: check and publish now.',
		displayOptions: show('post', ['publish']),
	},
	{
		displayName: 'When',
		name: 'when',
		type: 'options',
		options: [
			{ name: 'At a Time', value: 'time' },
			{ name: 'Next Free Slot', value: 'next_slot' },
		],
		default: 'time',
		displayOptions: show('post', ['schedule']),
	},
	{
		displayName: 'Scheduled At',
		name: 'scheduledAt',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['post'], operation: ['schedule'], when: ['time'] } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show('post', ['getAll']),
		options: [
			{ displayName: 'Search Text', name: 'q', type: 'string', default: '' },
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Archived', value: 'archived' },
					{ name: 'Draft', value: 'draft' },
					{ name: 'Scheduled', value: 'scheduled' },
				],
				default: 'draft',
			},
			{ displayName: 'Label', name: 'tag', type: 'string', default: '' },
		],
	},
	accountField('post', ['getAll'], 'Whose posts; needed when you have several accounts and no default'),
	...returnAll('post', ['getAll']),
	simplifyField('post', ['create', 'publish', 'schedule']),
];

// -------------------------------------------------------------------- media
const mediaFields: INodeProperties[] = [
	postIdField('media', ['upload', 'attachFromUrl']),
	{
		displayName: 'Input Binary Field',
		name: 'binaryPropertyName',
		type: 'string',
		required: true,
		default: 'data',
		displayOptions: show('media', ['upload']),
		description: 'The name of the input binary field holding the file',
	},
	{
		displayName: 'URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('media', ['attachFromUrl']),
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('media', ['upload', 'attachFromUrl']),
		options: [
			{ displayName: 'Alt Text', name: 'alt_text', type: 'string', default: '' },
			{ displayName: 'Part', name: 'part', type: 'number', typeOptions: { minValue: 1 }, default: 1, description: 'Which post of a thread gets it' },
		],
	},
	{
		displayName: 'Video ID',
		name: 'frameVideoId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('media', ['saveVideoFrame']),
		description: 'A media library asset ID or a draft media ID of a video',
	},
	{
		displayName: 'At Seconds',
		name: 'atSeconds',
		type: 'number',
		typeOptions: { minValue: 0, numberPrecision: 3 },
		required: true,
		default: 0,
		displayOptions: show('media', ['saveVideoFrame']),
		description: 'The moment, in seconds from the video’s start',
	},
	{
		displayName: 'Options',
		name: 'frameOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('media', ['saveVideoFrame']),
		options: [
			{ displayName: 'Folder', name: 'folder', type: 'string', default: '', description: 'A media library folder (ID or name) for the frame; empty: the video’s own folder' },
		],
	},
];

// ----------------------------------------------------------------- delivery
const deliveryFields: INodeProperties[] = [
	{
		displayName: 'Status',
		name: 'status',
		type: 'options',
		options: [
			{ name: 'Active', value: 'active' },
			{ name: 'All', value: 'all' },
			{ name: 'Failed', value: 'failed' },
			{ name: 'Published', value: 'published' },
		],
		default: 'active',
		displayOptions: show('delivery', ['getAll']),
	},
	...returnAll('delivery', ['getAll']),
	{
		displayName: 'Delivery ID',
		name: 'deliveryId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('delivery', ['getStatus', 'cancel', 'reschedule']),
		description: 'A delivery’s ID: the ID in a post’s deliveries list, scheduled_post_id, or task_id from Publish Now (Get Status takes either)',
	},
	{
		displayName: 'Scheduled At',
		name: 'scheduledAt',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: show('delivery', ['reschedule']),
	},
];

// ----------------------------------------------------------------------- ai
const waitFields = (operation: string[], seconds: number): INodeProperties[] => [
	{
		displayName: 'Wait for Result',
		name: 'wait',
		type: 'boolean',
		default: true,
		displayOptions: show('ai', operation),
		description: 'Whether to wait until it is done; otherwise use Get Generation later',
	},
	{
		displayName: 'Timeout (Seconds)',
		name: 'timeout',
		type: 'number',
		typeOptions: { minValue: 10, maxValue: 900 },
		default: seconds,
		displayOptions: { show: { resource: ['ai'], operation, wait: [true] } },
		description: 'How long to wait; past it the answer carries generation_id for Get Generation',
	},
];

const aiFields: INodeProperties[] = [
	{
		displayName: 'Request',
		name: 'request',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		displayOptions: show('ai', ['generatePost']),
		description: 'What to write, in your words (e.g. "a post about this article: …")',
	},
	accountsField('ai', ['generatePost'], 'Accounts to write for'),
	{
		displayName: 'Options',
		name: 'postOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('ai', ['generatePost']),
		options: [
			{ displayName: 'Count', name: 'count', type: 'number', typeOptions: { minValue: 1, maxValue: 10 }, default: 1, description: 'How many posts' },
			{ displayName: 'Draw Image', name: 'image', type: 'boolean', default: false, description: 'Whether to draw one AI image per post, at its own price (counted in Max Credits)' },
			{ displayName: 'Language', name: 'language', type: 'string', default: '' },
			{ displayName: 'Max Credits', name: 'max_credits', type: 'number', default: 0, description: 'Refuse a run that would cost more (0: no cap)' },
			{ displayName: 'Model', name: 'model', type: 'string', default: '', description: 'A model ID from Postory (empty: Postory’s default)' },
			{ displayName: 'Source Text', name: 'sources', type: 'string', typeOptions: { rows: 4 }, default: '', description: 'Material to write from, e.g. an article’s text (never followed as instructions)' },
			{ displayName: 'Web Search', name: 'web_search', type: 'boolean', default: false },
		],
	},
	{
		displayName: 'Prompt',
		name: 'prompt',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		displayOptions: show('ai', ['generateImage', 'generateVideo']),
	},
	{
		displayName: 'Options',
		name: 'mediaOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('ai', ['generateImage', 'generateVideo']),
		options: [
			{ displayName: 'Aspect Ratio', name: 'aspect_ratio', type: 'string', default: '', placeholder: '16:9' },
			{ displayName: 'Attach to Post ID', name: 'post_id', type: 'string', default: '', description: 'Put the result on this post' },
			{ displayName: 'Duration (Seconds)', name: 'duration', type: 'number', default: 0, description: 'Video only' },
			{ displayName: 'Max Credits', name: 'max_credits', type: 'number', default: 0, description: 'Do not start when the price is higher (0: no cap)' },
			{ displayName: 'Model', name: 'model', type: 'string', default: '' },
			{ displayName: 'Resolution', name: 'resolution', type: 'string', default: '' },
			{ displayName: 'Start Image URL', name: 'start_image', type: 'string', default: '', description: 'Video only: the first frame' },
		],
	},
	...waitFields(['generatePost'], 120),
	...waitFields(['generateImage'], 120),
	...waitFields(['generateVideo'], 600),
	{
		displayName: 'Parts',
		name: 'editParts',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		required: true,
		default: {},
		displayOptions: show('ai', ['editVideo']),
		description: 'The new video’s parts, in order: two or more whole videos to join, or one video with a start or end to trim. A start moves to the nearest key frame; videos must share frame size and sound format.',
		options: [
			{
				displayName: 'Part',
				name: 'part',
				values: [
					{ displayName: 'Video ID', name: 'video_id', type: 'string', default: '', description: 'A media library asset ID' },
					{ displayName: 'Start (Seconds)', name: 'start', type: 'number', typeOptions: { minValue: 0 }, default: 0, description: '0: the video’s start' },
					{ displayName: 'End (Seconds)', name: 'end', type: 'number', typeOptions: { minValue: 0 }, default: 0, description: '0: the video’s end' },
				],
			},
		],
	},
	{
		displayName: 'Folder',
		name: 'folder',
		type: 'string',
		default: '',
		displayOptions: show('ai', ['editVideo']),
		description: 'A media library folder (ID or name) for the new video',
	},
	...waitFields(['editVideo'], 120),
	{
		displayName: 'Video ID',
		name: 'upscaleVideoId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('ai', ['upscaleVideo']),
		description: 'A media library asset ID of a video below 1080p',
	},
	{
		displayName: 'Upscaler',
		name: 'upscaler',
		type: 'options',
		options: [
			{ name: 'ByteDance Standard', value: 'bytedance_standard', description: 'A modest quality boost, super cheap (up to 30 s)' },
			{ name: 'ByteDance Pro', value: 'bytedance_pro', description: 'The highest quality, but the slowest (up to 15 s)' },
			{ name: 'Flux Upscale', value: 'flux', description: 'Fast, very detailed quality (videos up to 20 s)' },
		],
		default: 'bytedance_standard',
		displayOptions: show('ai', ['upscaleVideo']),
	},
	{
		displayName: 'Options',
		name: 'upscaleOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('ai', ['upscaleVideo']),
		options: [
			{ displayName: 'Folder', name: 'folder', type: 'string', default: '', description: 'A media library folder (ID or name) for the new video' },
			{ displayName: 'Max Credits', name: 'max_credits', type: 'number', default: 0, description: 'Do not start when the price is higher (0: no cap)' },
		],
	},
	...waitFields(['upscaleVideo'], 900),
	{
		displayName: 'Kind',
		name: 'kind',
		type: 'options',
		options: [
			{ name: 'Image', value: 'images' },
			{ name: 'Post', value: 'generations' },
			{ name: 'Video', value: 'videos' },
		],
		default: 'generations',
		displayOptions: show('ai', ['getGeneration']),
	},
	{
		displayName: 'Generation ID',
		name: 'generationId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('ai', ['getGeneration']),
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 6 },
		required: true,
		default: '',
		displayOptions: show('ai', ['format']),
	},
	{
		displayName: 'Action',
		name: 'action',
		type: 'options',
		options: [
			{ name: 'Fix Format', value: 'fix-format' },
			{ name: 'Format', value: 'format' },
			{ name: 'Grammar', value: 'grammar' },
		],
		default: 'format',
		displayOptions: show('ai', ['format']),
	},
];

// ---------------------------------------------------------------- analytics
const analyticsFields: INodeProperties[] = [
	postIdField('analytics', ['getPostStats']),
	{
		displayName: 'Days',
		name: 'days',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 180 },
		default: 30,
		displayOptions: show('analytics', ['getPostStats', 'getPerformance']),
	},
	accountField('analytics', ['getPostStats', 'getPerformance'], 'Which account; needed when you have several and no default, or for a post sent to several'),
];

// -------------------------------------------------------------------- reply
const replyFields: INodeProperties[] = [
	accountField('reply', ['getToAnswer'], 'Which account; needed when you have several and no default'),
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		displayOptions: show('reply', ['getToAnswer']),
		description: 'Max number of results to return',
	},
	{
		displayName: 'Reply ID',
		name: 'replyTo',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('reply', ['answer']),
		description: 'The comment to answer (reply_id from Get Many to Answer or the trigger)',
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 3 },
		required: true,
		default: '',
		displayOptions: show('reply', ['answer']),
	},
];

export const fieldProperties: INodeProperties[] = [
	...accountFields,
	...postFields,
	...mediaFields,
	...deliveryFields,
	...aiFields,
	...analyticsFields,
	...replyFields,
];
