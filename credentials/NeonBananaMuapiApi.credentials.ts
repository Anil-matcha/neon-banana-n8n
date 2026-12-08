import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class NeonBananaMuapiApi implements ICredentialType {
  name = 'neonBananaMuapiApi';
  displayName = 'Neon Banana Muapi API';
  documentationUrl = 'https://muapi.ai/docs/api-reference';
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Muapi API key. Create one at https://muapi.ai/access-keys.',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        'x-api-key': '={{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: 'https://api.muapi.ai',
      url: '/api/v1/account/balance',
      method: 'GET',
    },
  };
}
