import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const campaignFields = {
	name: '',
	subject: '',
	body: '',
};

function parseEmails(value: string): string[] {
	return value
		.split(/[\n,;]+/)
		.map((email) => email.trim())
		.filter(Boolean);
}

export class Bulko implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Bulko',
		name: 'bulko',
		icon: { light: 'file:../../icons/bulko.svg', dark: 'file:../../icons/bulko.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Automate email campaigns and account operations with Bulko',
		defaults: { name: 'Bulko' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'bulkoApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Campaign', value: 'campaign' },
					{ name: 'Reply', value: 'reply' },
					{ name: 'SMTP Access', value: 'smtpAccess' },
					{ name: 'Subscriber', value: 'subscriber' },
				],
				default: 'campaign',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['campaign'] } },
				options: [
					{ name: 'Get Statistics', value: 'getStats', action: 'Get campaign statistics' },
					{ name: 'Launch', value: 'launch', action: 'Launch a campaign' },
				],
				default: 'getStats',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['subscriber'] } },
				options: [{ name: 'Import', value: 'import', action: 'Import subscribers' }],
				default: 'import',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['reply'] } },
				options: [{ name: 'Get Many', value: 'getMany', action: 'Get many replies' }],
				default: 'getMany',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				options: [{ name: 'Get Balance', value: 'getBalance', action: 'Get account balance' }],
				default: 'getBalance',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['smtpAccess'] } },
				options: [{ name: 'Get Many', value: 'getMany', action: 'Get SMTP accesses' }],
				default: 'getMany',
			},
			{
				displayName: 'Campaign ID',
				name: 'campaignId',
				type: 'number',
				typeOptions: { minValue: 1, numberStepSize: 1 },
				required: true,
				default: 1,
				displayOptions: { show: { resource: ['campaign'], operation: ['getStats'] } },
			},
			{
				displayName: 'Campaign Name',
				name: 'campaignName',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['campaign'], operation: ['launch'] } },
			},
			{
				displayName: 'Subject',
				name: 'subject',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['campaign'], operation: ['launch'] } },
			},
			{
				displayName: 'Email Body (HTML)',
				name: 'body',
				type: 'string',
				typeOptions: { rows: 8 },
				required: true,
				default: '',
				displayOptions: { show: { resource: ['campaign'], operation: ['launch'] } },
			},
			{
				displayName: 'Audience',
				name: 'audienceType',
				type: 'options',
				options: [
					{ name: 'Email Addresses', value: 'recipients' },
					{ name: 'Subscriber List', value: 'subscriberList' },
				],
				default: 'recipients',
				displayOptions: { show: { resource: ['campaign'], operation: ['launch'] } },
			},
			{
				displayName: 'Recipients',
				name: 'recipients',
				type: 'string',
				typeOptions: { rows: 5 },
				required: true,
				default: '',
				placeholder: 'alex@example.com\nsam@example.com',
				description: 'One address per line, or separate addresses with commas or semicolons',
				displayOptions: {
					show: { resource: ['campaign'], operation: ['launch'], audienceType: ['recipients'] },
				},
			},
			{
				displayName: 'Subscriber List ID',
				name: 'subscriberListId',
				type: 'number',
				typeOptions: { minValue: 1, numberStepSize: 1 },
				required: true,
				default: 1,
				displayOptions: {
					show: { resource: ['campaign'], operation: ['launch'], audienceType: ['subscriberList'] },
				},
			},
			{
				displayName: 'Additional Options',
				name: 'campaignOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { resource: ['campaign'], operation: ['launch'] } },
				options: [
					{
						displayName: 'Enable Tracking',
						name: 'enableTracking',
						type: 'boolean',
						default: true,
						description: 'Whether to track opens and clicks',
					},
					{
						displayName: 'Language',
						name: 'language',
						type: 'options',
						options: [
							{ name: 'English', value: 'en' },
							{ name: 'Russian', value: 'ru' },
						],
						default: 'en',
					},
					{
						displayName: 'Reply-To',
						name: 'replyTo',
						type: 'string',
						placeholder: 'replies@example.com',
						default: '',
					},
				],
			},
			{
				displayName: 'Confirm Permission to Email',
				name: 'confirmPermission',
				type: 'boolean',
				required: true,
				default: false,
				description: 'Whether the user confirms these recipients can lawfully receive this email and the campaign follows the Bulko Acceptable Use Policy',
				displayOptions: { show: { resource: ['campaign'], operation: ['launch'] } },
			},
			{
				displayName: 'Destination',
				name: 'listDestination',
				type: 'options',
				options: [
					{ name: 'Create or Reuse by Name', value: 'name' },
					{ name: 'Existing List ID', value: 'id' },
				],
				default: 'name',
				displayOptions: { show: { resource: ['subscriber'], operation: ['import'] } },
			},
			{
				displayName: 'List Name',
				name: 'listName',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: { resource: ['subscriber'], operation: ['import'], listDestination: ['name'] },
				},
			},
			{
				displayName: 'Subscriber List ID',
				name: 'subscriberListId',
				type: 'number',
				typeOptions: { minValue: 1, numberStepSize: 1 },
				required: true,
				default: 1,
				displayOptions: {
					show: { resource: ['subscriber'], operation: ['import'], listDestination: ['id'] },
				},
			},
			{
				displayName: 'Email Addresses',
				name: 'emails',
				type: 'string',
				typeOptions: { rows: 8 },
				required: true,
				default: '',
				placeholder: 'alex@example.com\nsam@example.com',
				description: 'Up to 10,000 addresses; one per line or separated by commas or semicolons',
				displayOptions: { show: { resource: ['subscriber'], operation: ['import'] } },
			},
			{
				displayName: 'Status',
				name: 'replyStatus',
				type: 'options',
				options: [
					{ name: 'All', value: '' },
					{ name: 'Bounce', value: 'bounce' },
					{ name: 'Manual Review', value: 'manual_review' },
					{ name: 'Negative', value: 'negative' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Positive', value: 'positive' },
					{ name: 'Unmatched', value: 'unmatched' },
				],
				default: '',
				displayOptions: { show: { resource: ['reply'], operation: ['getMany'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100, numberStepSize: 1 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: { show: { resource: ['reply'], operation: ['getMany'] } },
			},
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				typeOptions: { minValue: 0, numberStepSize: 1 },
				default: 0,
				displayOptions: { show: { resource: ['reply'], operation: ['getMany'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const resource = this.getNodeParameter('resource', itemIndex) as string;
				const operation = this.getNodeParameter('operation', itemIndex) as string;
				const options: IHttpRequestOptions = {
					baseURL: 'https://bulko.io/api/v1',
					url: '',
					method: 'GET',
					json: true,
				};

				if (resource === 'campaign' && operation === 'getStats') {
					options.url = `/campaigns/${this.getNodeParameter('campaignId', itemIndex) as number}/stats`;
				} else if (resource === 'campaign' && operation === 'launch') {
					if (!(this.getNodeParameter('confirmPermission', itemIndex) as boolean)) {
						throw new NodeOperationError(
							this.getNode(),
							'Confirm that the recipients may lawfully receive this campaign before launching it.',
							{ itemIndex },
						);
					}

					const requestBody: IDataObject = {
						...campaignFields,
						name: this.getNodeParameter('campaignName', itemIndex) as string,
						subject: this.getNodeParameter('subject', itemIndex) as string,
						body: this.getNodeParameter('body', itemIndex) as string,
					};
					const audienceType = this.getNodeParameter('audienceType', itemIndex) as string;
					if (audienceType === 'recipients') {
						const recipients = parseEmails(this.getNodeParameter('recipients', itemIndex) as string);
						if (recipients.length === 0) {
							throw new NodeOperationError(this.getNode(), 'Add at least one recipient.', { itemIndex });
						}
						requestBody.recipients = recipients;
					} else {
						requestBody.subscriber_list_id = this.getNodeParameter(
							'subscriberListId',
							itemIndex,
						) as number;
					}

					const campaignOptions = this.getNodeParameter('campaignOptions', itemIndex, {}) as IDataObject;
					if (campaignOptions.replyTo) requestBody.reply_to = campaignOptions.replyTo;
					if (campaignOptions.language) requestBody.language = campaignOptions.language;
					if (campaignOptions.enableTracking !== undefined) {
						requestBody.enable_tracking = campaignOptions.enableTracking;
					}
					options.method = 'POST';
					options.url = '/campaigns/launch';
					options.body = requestBody;
				} else if (resource === 'subscriber' && operation === 'import') {
					const emails = parseEmails(this.getNodeParameter('emails', itemIndex) as string);
					if (emails.length === 0) {
						throw new NodeOperationError(this.getNode(), 'Add at least one email address.', {
							itemIndex,
						});
					}
					const requestBody: IDataObject = { emails };
					if ((this.getNodeParameter('listDestination', itemIndex) as string) === 'name') {
						requestBody.list_name = this.getNodeParameter('listName', itemIndex) as string;
					} else {
						requestBody.subscriber_list_id = this.getNodeParameter(
							'subscriberListId',
							itemIndex,
						) as number;
					}
					options.method = 'POST';
					options.url = '/subscribers/import';
					options.body = requestBody;
				} else if (resource === 'reply' && operation === 'getMany') {
					const status = this.getNodeParameter('replyStatus', itemIndex) as string;
					options.url = '/replies';
					options.qs = {
						limit: this.getNodeParameter('limit', itemIndex) as number,
						offset: this.getNodeParameter('offset', itemIndex) as number,
					};
					if (status) options.qs.status = status;
				} else if (resource === 'account' && operation === 'getBalance') {
					options.url = '/account/balance';
				} else if (resource === 'smtpAccess' && operation === 'getMany') {
					options.url = '/smtp/accesses';
				} else {
					throw new NodeOperationError(this.getNode(), 'Unsupported Bulko operation.', { itemIndex });
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'bulkoApi',
					options,
				)) as IDataObject;
				output.push({ json: response, pairedItem: itemIndex });
			} catch (error) {
				if (this.continueOnFail()) {
					output.push({ json: items[itemIndex].json, error, pairedItem: itemIndex });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex });
			}
		}

		return [output];
	}
}
