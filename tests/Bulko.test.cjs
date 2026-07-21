const assert = require('node:assert/strict');
const test = require('node:test');

const { Bulko } = require('../dist/nodes/Bulko/Bulko.node.js');

function createContext(parameters, response = { success: true }) {
	let capturedRequest;
	const context = {
		getInputData: () => [{ json: {} }],
		getNodeParameter: (name, _index, fallback) =>
			Object.prototype.hasOwnProperty.call(parameters, name) ? parameters[name] : fallback,
		getNode: () => ({ name: 'Bulko test', type: 'n8n-nodes-bulko.bulko', typeVersion: 1 }),
		continueOnFail: () => false,
		helpers: {
			httpRequestWithAuthentication: async (_credentialName, request) => {
				capturedRequest = request;
				return response;
			},
		},
	};

	return { context, getRequest: () => capturedRequest };
}

test('gets the account balance through the authenticated Bulko endpoint', async () => {
	const fixture = createContext({ resource: 'account', operation: 'getBalance' });
	const result = await new Bulko().execute.call(fixture.context);

	assert.equal(fixture.getRequest().method, 'GET');
	assert.equal(fixture.getRequest().url, '/account/balance');
	assert.deepEqual(result, [[{ json: { success: true }, pairedItem: 0 }]]);
});

test('passes reply filters as query parameters', async () => {
	const fixture = createContext({
		resource: 'reply',
		operation: 'getMany',
		replyStatus: 'positive',
		limit: 25,
		offset: 50,
	});
	await new Bulko().execute.call(fixture.context);

	assert.deepEqual(fixture.getRequest().qs, { status: 'positive', limit: 25, offset: 50 });
});

test('normalizes subscriber email separators before import', async () => {
	const fixture = createContext({
		resource: 'subscriber',
		operation: 'import',
		emails: 'alex@example.com, sam@example.com\nlee@example.com;',
		listDestination: 'name',
		listName: 'Workflow test',
	});
	await new Bulko().execute.call(fixture.context);

	assert.equal(fixture.getRequest().method, 'POST');
	assert.equal(fixture.getRequest().url, '/subscribers/import');
	assert.deepEqual(fixture.getRequest().body, {
		emails: ['alex@example.com', 'sam@example.com', 'lee@example.com'],
		list_name: 'Workflow test',
	});
});

test('refuses to launch a campaign without explicit permission confirmation', async () => {
	const fixture = createContext({
		resource: 'campaign',
		operation: 'launch',
		confirmPermission: false,
	});

	await assert.rejects(
		() => new Bulko().execute.call(fixture.context),
		/Confirm that the recipients may lawfully receive this campaign/,
	);
	assert.equal(fixture.getRequest(), undefined);
});

test('builds the campaign statistics endpoint from the campaign ID', async () => {
	const fixture = createContext({ resource: 'campaign', operation: 'getStats', campaignId: 42 });
	await new Bulko().execute.call(fixture.context);

	assert.equal(fixture.getRequest().url, '/campaigns/42/stats');
});
