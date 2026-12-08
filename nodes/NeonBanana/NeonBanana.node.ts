import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';
import { submitAndWait } from '../../utils/MuapiClient';

const ASPECT_RATIOS = [
  { name: '1:1', value: '1:1' },
  { name: '3:4', value: '3:4' },
  { name: '4:3', value: '4:3' },
  { name: '9:16', value: '9:16' },
  { name: '16:9', value: '16:9' },
  { name: '3:2', value: '3:2' },
  { name: '2:3', value: '2:3' },
  { name: '5:4', value: '5:4' },
  { name: '4:5', value: '4:5' },
  { name: '21:9', value: '21:9' },
];

export class NeonBanana implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Neon Banana on Muapi',
    name: 'neonBanana',
    icon: 'fa:image',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Generate or edit images with Muapi’s live Nano Banana Pro routes',
    defaults: { name: 'Neon Banana on Muapi' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'neonBananaMuapiApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Generate Image', value: 'generate' },
          { name: 'Edit Image', value: 'edit' },
        ],
        default: 'generate',
      },
      {
        displayName: 'Prompt',
        name: 'prompt',
        type: 'string',
        typeOptions: { rows: 4 },
        default: '',
        required: true,
        description: 'Describe the image or the requested edit.',
      },
      {
        displayName: 'Image URLs',
        name: 'imageUrls',
        type: 'string',
        default: '',
        displayOptions: { show: { operation: ['edit'] } },
        required: true,
        description: 'Comma-separated public image URLs (1–8). Upload local files to Muapi first.',
      },
      {
        displayName: 'Aspect Ratio',
        name: 'aspectRatio',
        type: 'options',
        options: ASPECT_RATIOS,
        default: '1:1',
      },
      {
        displayName: 'Resolution',
        name: 'resolution',
        type: 'options',
        options: [
          { name: '1K', value: '1k' },
          { name: '2K', value: '2k' },
          { name: '4K', value: '4k' },
        ],
        default: '1k',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const output: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('neonBananaMuapiApi');
    const apiKey = String(credentials.apiKey ?? '');

    for (let itemIndex = 0; itemIndex < items.length; itemIndex += 1) {
      try {
        const operation = this.getNodeParameter('operation', itemIndex) as string;
        const prompt = this.getNodeParameter('prompt', itemIndex) as string;
        const aspectRatio = this.getNodeParameter('aspectRatio', itemIndex) as string;
        const resolution = this.getNodeParameter('resolution', itemIndex) as string;
        let endpoint = 'nano-banana-pro';
        const payload: Record<string, unknown> = { prompt, aspect_ratio: aspectRatio, resolution };

        if (operation === 'edit') {
          const imageUrls = (this.getNodeParameter('imageUrls', itemIndex) as string)
            .split(',')
            .map((url) => url.trim())
            .filter(Boolean);
          if (imageUrls.length < 1 || imageUrls.length > 8) {
            throw new Error('Edit requires between 1 and 8 public image URLs.');
          }
          endpoint = 'nano-banana-pro-edit';
          payload.images_list = imageUrls;
        }

        const result = await submitAndWait(this, apiKey, endpoint, payload);
        output.push({ json: { operation, endpoint, ...result }, pairedItem: { item: itemIndex } });
      } catch (error) {
        if (this.continueOnFail()) {
          output.push({ json: { error: (error as Error).message }, pairedItem: { item: itemIndex } });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error as Error, { itemIndex });
      }
    }

    return [output];
  }
}
