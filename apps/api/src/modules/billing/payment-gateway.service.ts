import { Injectable, Logger } from '@nestjs/common';
import type { CardDto } from '@overthinking/schemas';

export interface CreateSubscriptionInput {
  card: CardDto;
  amountCents: number;
  currency: string;
  /** When true, the gateway only authorizes/tokenizes the card (trial), no charge. */
  trial: boolean;
  customer: { name: string; email: string; cpf: string };
}

export interface GatewayResult {
  success: boolean;
  providerSubscriptionId?: string;
  providerToken?: string;
  brand?: string;
  last4?: string;
  declineReason?: string;
}

/**
 * Payment gateway abstraction. This is a MOCK implementation used while no real
 * gateway is wired. It never persists the PAN/CVV — it returns only a token and
 * the card metadata that is safe to store (brand + last4).
 *
 * Swapping in a real provider (Pagar.me / Mercado Pago / Stripe BR) means
 * replacing the body of `createSubscription` with a real API call; the contract
 * stays the same.
 *
 * Deterministic simulation for testing the two scenarios:
 *   - card number ending in `0002` (e.g. 4000 0000 0000 0002) => DECLINED
 *   - any other Luhn-valid number => APPROVED
 */
@Injectable()
export class PaymentGatewayService {
  private readonly logger = new Logger(PaymentGatewayService.name);

  createSubscription(input: CreateSubscriptionInput): Promise<GatewayResult> {
    const number = input.card.number.replace(/\D/g, '');
    const last4 = number.slice(-4);
    const brand = this.detectBrand(number);

    if (number.endsWith('0002')) {
      this.logger.warn(`[mock-gateway] Payment declined for test card ****${last4}`);
      return Promise.resolve({
        success: false,
        declineReason: 'Cartão recusado pela operadora.',
      });
    }

    this.logger.log(
      `[mock-gateway] Subscription ${input.trial ? 'authorized (trial)' : 'charged'} for ****${last4}`,
    );
    return Promise.resolve({
      success: true,
      providerSubscriptionId: `mock_sub_${cryptoRandom()}`,
      providerToken: `mock_tok_${cryptoRandom()}`,
      brand,
      last4,
    });
  }

  private detectBrand(number: string): string {
    if (/^4/.test(number)) return 'visa';
    if (/^5[1-5]/.test(number)) return 'mastercard';
    if (/^3[47]/.test(number)) return 'amex';
    if (/^6/.test(number)) return 'elo';
    return 'unknown';
  }
}

function cryptoRandom(): string {
  return Math.random().toString(36).slice(2, 12);
}
