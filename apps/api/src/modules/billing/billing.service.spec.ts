import { ConflictException, HttpException } from '@nestjs/common';
import { BillingService } from './billing.service';
import type { CheckoutDto } from '@overthinking/schemas';

const validDto: CheckoutDto = {
  name: 'João Silva',
  email: 'joao@example.com',
  password: 'supersecret',
  cpf: '11144477735',
  plan: 'premium',
  card: {
    holderName: 'JOAO SILVA',
    number: '4242424242424242',
    expMonth: 12,
    expYear: 2030,
    cvv: '123',
  },
};

function buildService(overrides: {
  existingUser?: unknown;
  gatewaySuccess: boolean;
}) {
  const createdUser = { id: 'u1', email: validDto.email };

  const tx = {
    user: { create: jest.fn().mockResolvedValue(createdUser) },
    subscription: { create: jest.fn().mockResolvedValue({ id: 'sub1' }) },
    paymentMethod: { create: jest.fn().mockResolvedValue({ id: 'pm1' }) },
  };

  const prisma = {
    user: { findUnique: jest.fn().mockResolvedValue(overrides.existingUser ?? null) },
    $transaction: jest.fn(async (cb: (t: typeof tx) => unknown) => cb(tx)),
  };

  const gateway = {
    createSubscription: jest.fn().mockResolvedValue(
      overrides.gatewaySuccess
        ? { success: true, providerSubscriptionId: 's', providerToken: 't', brand: 'visa', last4: '4242' }
        : { success: false, declineReason: 'Cartão recusado pela operadora.' },
    ),
  };

  const auth = {
    createSession: jest.fn().mockResolvedValue({ accessToken: 'a', refreshToken: 'r', user: createdUser }),
  };

  const service = new BillingService(prisma as never, auth as never, gateway as never);
  return { service, prisma, gateway, auth, tx };
}

describe('BillingService.checkout', () => {
  it('creates user + subscription + payment method and returns a session on approval', async () => {
    const { service, tx, auth } = buildService({ gatewaySuccess: true });

    const res = await service.checkout(validDto);

    expect(tx.user.create).toHaveBeenCalledTimes(1);
    expect(tx.subscription.create).toHaveBeenCalledTimes(1);
    expect(tx.paymentMethod.create).toHaveBeenCalledTimes(1);
    // never persist raw PAN / CVV
    const pmData = tx.paymentMethod.create.mock.calls[0][0].data;
    expect(pmData.last4).toBe('4242');
    expect(JSON.stringify(pmData)).not.toContain('4242424242424242');
    expect(JSON.stringify(pmData)).not.toContain('123');
    expect(auth.createSession).toHaveBeenCalled();
    expect(res.accessToken).toBe('a');
  });

  it('throws 402 and persists nothing when payment is declined', async () => {
    const { service, prisma, tx } = buildService({ gatewaySuccess: false });

    await expect(service.checkout(validDto)).rejects.toBeInstanceOf(HttpException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(tx.user.create).not.toHaveBeenCalled();
  });

  it('rejects a duplicate email before touching the gateway', async () => {
    const { service, gateway } = buildService({
      gatewaySuccess: true,
      existingUser: { id: 'old' },
    });

    await expect(service.checkout(validDto)).rejects.toBeInstanceOf(ConflictException);
    expect(gateway.createSubscription).not.toHaveBeenCalled();
  });
});
