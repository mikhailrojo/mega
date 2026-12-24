import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const TELEGRAM_API_URL = 'https://api.telegram.org';
const TELEGRAM_TIMEOUT_MS = 10_000;
const TELEGRAM_NOT_CONFIGURED = 'TELEGRAM_NOT_CONFIGURED';
const TELEGRAM_SEND_FAILED = 'TELEGRAM_SEND_FAILED';

@Injectable()
export class TelegramClient {
  private readonly logger = new Logger(TelegramClient.name);

  constructor(private readonly configService: ConfigService) {}

  async setMessage(text: string): Promise<boolean> {
    const botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    const chatId = this.configService.get<string>('TELEGRAM_CHAT_ID');
    if (!botToken || !chatId) {
      this.logger.warn(TELEGRAM_NOT_CONFIGURED);
      return false;
    }
    try {
      const response = await fetch(`${TELEGRAM_API_URL}/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text }),
        signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
      });
      if (!response.ok) {
        this.logger.error(TELEGRAM_SEND_FAILED, { status: response.status });
      }
      return response.ok;
    } catch (error) {
      this.logger.error(TELEGRAM_SEND_FAILED, { error: String(error) });
      return false;
    }
  }
}
