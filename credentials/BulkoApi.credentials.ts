import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class BulkoApi implements ICredentialType {
	name = 'bulkoApi';

	displayName = 'Bulko API';

	icon: Icon = { light: 'file:../icons/bulko.svg', dark: 'file:../icons/bulko.dark.svg' };

	documentationUrl =
		'https://bulko.io/en/integrations/?utm_source=n8n&utm_medium=community_node&utm_campaign=bulko_api';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'A Bulko API key beginning with bulko_live_. Create one in your Bulko dashboard.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://bulko.io/api/v1',
			url: '/account/balance',
			method: 'GET',
		},
	};
}
