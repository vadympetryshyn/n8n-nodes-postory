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
		{ name: 'Element', value: 'element' },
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
		displayOptions: { show: { resource: ['element'] } },
		options: [
			{ name: 'Create', value: 'create', description: 'Save an element: a text, library files or both, called by @slug in prompts', action: 'Create an element' },
			{ name: 'Delete', value: 'delete', description: 'Delete an element for good; its files stay in the media library', action: 'Delete an element' },
			{ name: 'Get', value: 'get', description: 'Get an element by its ID or slug', action: 'Get an element' },
			{ name: 'Get Many', value: 'getAll', description: 'List your elements: characters, products, places, brands, voices and texts', action: 'Get many elements' },
			{ name: 'Update', value: 'update', description: 'Change an element; only what you set changes', action: 'Update an element' },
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
			{ name: 'Change Video', value: 'changeVideo', description: 'Change something inside a video, its motion and sound kept (paid, priced before it starts)', action: 'Change a video' },
			{ name: 'Edit Video', value: 'editVideo', description: 'Join, trim, cut or replace part of library videos into one new video, or put music or a voice-over on it (free, the picture never re-encoded)', action: 'Edit a video' },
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
	displayName: 'Options',
	name: 'accountOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show(resource, operation),
	options: [
		{
			displayName: 'Account Name or ID',
			name: 'connectionId',
			type: 'options',
			typeOptions: { loadOptionsMethod: 'getAccountsOrDefault' },
			default: '',
			description: `${description}. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.`,
		},
	],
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
			{ displayName: 'Document URLs', name: 'documents', type: 'string', default: '', description: 'Https links to PDF (30 pages at most), DOCX, TXT or Markdown files to write from, comma-separated (5 at most)' },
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
			{ displayName: 'Continue Video ID', name: 'continue_video', type: 'string', default: '', description: 'Video only: a media library asset ID of a video this clip continues from its end, one video in parts (then join them with Edit Video). It keeps that video\'s model, shape and resolution unless set; the prompt says only what happens next. Never with a start image.' },
			{ displayName: 'Duration (Seconds)', name: 'duration', type: 'number', default: 0, description: 'Video only' },
			{ displayName: 'Max Credits', name: 'max_credits', type: 'number', default: 0, description: 'Do not start when the price is higher (0: no cap)' },
			{ displayName: 'Model', name: 'model', type: 'string', default: '' },
			{ displayName: 'Reference Audio IDs', name: 'reference_audio', type: 'string', default: '', description: 'Video only, on a model that takes reference audio: MP3 or WAV media library asset IDs, comma-separated, as many and as long as the model takes (2 s at least): a voice the person speaks in (say so in the prompt), or music it moves to. Never with a start image.' },
			{ displayName: 'Reference Image IDs', name: 'reference_images', type: 'string', default: '', description: 'Video only, on a model that takes reference photos: media library image IDs, comma-separated, as many as the model takes: a character, product or logo put into the clip. Never with a start image.' },
			{ displayName: 'Reference Video IDs', name: 'reference_videos', type: 'string', default: '', description: 'Video only, on a model that takes reference videos: media library video IDs, comma-separated, as many and as long together as the model takes: motion, camera or style to follow. Never with a start image.' },
			{ displayName: 'Resolution', name: 'resolution', type: 'string', default: '' },
			{ displayName: 'Sound', name: 'sound', type: 'boolean', default: true, description: 'Whether the video has sound (video only)' },
			{ displayName: 'Start Image URL', name: 'start_image', type: 'string', default: '', description: 'Video only: the first frame' },
			{ displayName: 'Variants', name: 'variants', type: 'number', default: 1, typeOptions: { minValue: 1, maxValue: 4 }, description: 'Takes to compare (1-4), each priced as one; the answer lists every take in variant_ids' },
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
		displayName: 'Options',
		name: 'editOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('ai', ['editVideo']),
		options: [
			{
				displayName: 'Audio At (Seconds)',
				name: 'editAudioAt',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'The new video’s second the audio starts at',
			},
			{
				displayName: 'Audio From (Seconds)',
				name: 'editAudioStart',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'The audio’s second it plays from',
			},
			{
				displayName: 'Audio ID',
				name: 'editAudioId',
				type: 'string',
				default: '',
				description: 'An audio file (media library asset ID) laid over the new video: music or a voice-over. With it, one whole video is enough.',
			},
			{
				displayName: 'Audio Mode',
				name: 'editAudioMode',
				type: 'options',
				default: 'replace',
				options: [
					{ name: 'Replace the Sound', value: 'replace' },
					{ name: 'Under the Sound (Music)', value: 'under' },
					{ name: 'Over the Sound (Voice-Over)', value: 'over' },
				],
				description: 'How the audio goes on: as the only sound, quiet under the clips’ own sound, or over it with the clips’ sound turned down',
			},
			{ displayName: 'Folder', name: 'folder', type: 'string', default: '', description: 'A media library folder (ID or name) for the new video' },
		],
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
			{ name: 'Flux Upscale', value: 'flux', description: 'The best quality, fast: faces and text come out sharpest (videos up to 20 s)' },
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
		displayName: 'Video ID',
		name: 'changeVideoId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('ai', ['changeVideo']),
		description: 'A media library asset ID of the video to change',
	},
	{
		displayName: 'What to Change',
		name: 'changePrompt',
		type: 'string',
		typeOptions: { rows: 3 },
		required: true,
		default: '',
		displayOptions: show('ai', ['changeVideo']),
		description: 'Swap, add, remove or restyle something; the rest of the clip stays',
	},
	{
		displayName: 'Options',
		name: 'changeOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show('ai', ['changeVideo']),
		options: [
			{
				displayName: 'Model',
				name: 'changer',
				type: 'options',
				options: [
					{ name: 'FLUX Video Edit', value: 'flux', description: 'Words only, cheap (videos up to 15 s)' },
					{ name: 'Kling 4 Flash Edit', value: 'kling', description: 'Swap in a person or thing from photos (videos 3-20 s)' },
				],
				default: 'flux',
				description: 'Omitted: Kling with photos, else FLUX',
			},
			{ displayName: 'Photo IDs', name: 'reference_images', type: 'string', default: '', description: 'Up to 4 media library image IDs, comma-separated: a person or thing to put in (Kling)' },
			{ displayName: 'Folder', name: 'folder', type: 'string', default: '', description: 'A media library folder (ID or name) for the new video' },
			{ displayName: 'Max Credits', name: 'max_credits', type: 'number', default: 0, description: 'Do not start when the price is higher (0: no cap)' },
		],
	},
	...waitFields(['changeVideo'], 900),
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

// ------------------------------------------------------------------ element
const elementOptions = (create: boolean): INodeProperties => ({
	displayName: 'Options',
	name: create ? 'createElementOptions' : 'updateElementOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: show('element', [create ? 'create' : 'update']),
	options: [
		{
			displayName: 'Asset IDs',
			name: 'asset_ids',
			type: 'string',
			default: '',
			description: 'Comma-separated media library IDs: up to 4 images or videos, or one MP3 or WAV audio of 2-15 s for a voice. On Update they replace the element’s files; empty removes them.',
		},
		{
			displayName: 'Category',
			name: 'category',
			type: 'options',
			options: [
				{ name: 'Brand', value: 'brand' },
				{ name: 'Character', value: 'character' },
				{ name: 'Location', value: 'location' },
				{ name: 'Other', value: 'other' },
				{ name: 'Prop', value: 'prop' },
				{ name: 'Voice', value: 'voice' },
			],
			default: 'other',
			description: 'What it is. Required with files; videos only in Brand or Other, audio only in Voice.',
		},
		{
			displayName: 'Slug',
			name: 'slug',
			type: 'string',
			default: '',
			description: 'The @slug that calls it in a prompt. Empty: made from the name.',
		},
		{
			displayName: 'Text',
			name: 'text',
			type: 'string',
			typeOptions: { rows: 4 },
			default: '',
			description: 'Words kept with it: a description, hashtags, a signature. On Update, empty clears it.',
		},
	],
});

const elementFields: INodeProperties[] = [
	...returnAll('element', ['getAll']),
	{
		displayName: 'Element ID or Slug',
		name: 'elementId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('element', ['get', 'update', 'delete']),
		description: 'The element’s ID or its slug (from Get Many)',
	},
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: show('element', ['create']),
	},
	{
		displayName: 'New Name',
		name: 'newName',
		type: 'string',
		default: '',
		displayOptions: show('element', ['update']),
		description: 'Leave empty to keep the name',
	},
	elementOptions(true),
	elementOptions(false),
];

// -------------------------------------------------------------------- reply
const replyFields: INodeProperties[] = [
	...returnAll('reply', ['getToAnswer']),
	accountField('reply', ['getToAnswer'], 'Which account; needed when you have several and no default'),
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

/**
 * Saved workflows from before 1.0.20 hold these fields at the top level; they moved into Options. Hidden, so n8n
 * keeps their saved values and the node still reads them (accountOf, editVideo).
 */
const legacyFields: INodeProperties[] = [
	'connectionId', 'folder', 'editAudioId', 'editAudioMode', 'editAudioAt', 'editAudioStart',
].map((name) => ({ displayName: name, name, type: 'hidden', default: '' }));

export const fieldProperties: INodeProperties[] = [
	...legacyFields,
	...accountFields,
	...postFields,
	...mediaFields,
	...deliveryFields,
	...elementFields,
	...aiFields,
	...analyticsFields,
	...replyFields,
];
