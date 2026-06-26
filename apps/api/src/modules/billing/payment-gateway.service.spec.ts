import { PaymentGatewayService } from './payment-gateway.service';
import type { CardDto } from '@overthinking/schemas';

describe('PaymentGatewayService (mock)', () => {
  const gateway = new PaymentGatewayService();

  const baseInput = (number: string) => ({
    card: {
      holderName: 'JOAO SILVA',
      number,
      expMonth: 12,
      expYear: 2030,
      cvv: '123',
    } as CardDto,
    amountCents: 990,
    currency: 'BRL',
    trial: true,
    customer: { name: 'João', email: 'a@b.com', cpf: '11144477735' },
  });

  it('approves a regular card and returns token + safe metadata', async () => {
    const res = await gateway.createSubscription(baseInput('4242424242424242'));
    expect(res.success).toBe(true);
    expect(res.providerSubscriptionId).toMatch(/^mock_sub_/);
    expect(res.providerToken).toMatch(/^mock_tok_/);
    expect(res.last4).toBe('4242');
    expect(res.brand).toBe('visa');
  });

  it('declines the test card ending in 0002', async () => {
    const res = await gateway.createSubscription(baseInput('4000000000000002'));
    expect(res.success).toBe(false);
    expect(res.declineReason).toBeDefined();
    expect(res.providerToken).toBeUndefined();
  });
});
