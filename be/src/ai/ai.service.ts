import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SuggestPriorityDto } from './dto/suggest-priority.dto.js';
import { parseAiPriority } from './ai.utils.js';

@Injectable()
export class AiService {
  constructor(private readonly config: ConfigService) {}

  async suggestPriority(dto: SuggestPriorityDto) {
    const apiKey = this.config.get<string>('AI_API_KEY');
    const apiUrl = this.config.get<string>('AI_API_URL');
    const model = this.config.get<string>('AI_MODEL');
    if (!apiKey || !apiUrl || !model) {
      throw new ServiceUnavailableException(
        'AI_API_KEY, AI_API_URL, dan AI_MODEL belum diisi di .env backend',
      );
    }

    const prompt =
      `Judul: ${dto.title}\nDeskripsi: ${dto.description ?? '-'}\n\n` +
      'Tentukan prioritas task ini (low, medium, atau high). ' +
      'Balas hanya dengan JSON: {"priority": "...", "reason": "alasan singkat dalam bahasa Indonesia"}';

    let response: Response;
    try {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content: 'Kamu asisten yang menentukan prioritas task. Jawab dalam JSON.',
            },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
        }),
      });
    } catch {
      throw new BadGatewayException('Layanan AI tidak bisa dihubungi');
    }

    if (!response.ok) {
      throw new BadGatewayException(`Layanan AI menolak permintaan (${response.status})`);
    }

    try {
      return parseAiPriority(await response.json());
    } catch (e) {
      throw new BadGatewayException((e as Error).message);
    }
  }
}
