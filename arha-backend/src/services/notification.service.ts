import { env } from '../config/env';
import { retry } from '../lib/retry';
import { logger } from '../lib/logger';

const sendSmsProvider = async (phone: string, message: string) => {
  // TODO: Integrate real Twilio credentials here
  // const client = new Twilio(accountSid, authToken);
  // await client.messages.create({
  //   from: process.env.TWILIO_PHONE_NUMBER,
  //   to: phone,
  //   body: message,
  // });
  
  console.log(`[PROD SMS] ${phone}: ${message}`);
  return true;
};

export const notifyUser = async (phone: string, message: string): Promise<boolean> => {
  const normalizedPhone = phone.trim();

  if (!normalizedPhone) {
    return false;
  }

  if (env.NODE_ENV === 'development') {
    console.log(`[DEV SMS] ${normalizedPhone}: ${message}`);
    return true;
  }

  if (env.NODE_ENV === 'production') {
    try {
      // Retry 3 times with exponential backoff for SMS sending
      return await retry(
        () => sendSmsProvider(normalizedPhone, message),
        {
          maxAttempts: 3,
          delayMs: 1000,
          backoffMultiplier: 2,
          timeoutMs: 10000,
          onRetry: (attempt, error) => {
            logger.warn(
              { phone: normalizedPhone, attempt, error: error.message },
              'SMS send retry'
            );
          },
        }
      );
    } catch (error) {
      logger.error(
        { phone: normalizedPhone, error },
        'SMS send failed after retries'
      );
      // Don't fail the appointment just because SMS failed
      return false;
    }
  }

  return false;
};

export { sendSmsProvider };