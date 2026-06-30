import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import * as bcryptjs from 'bcryptjs';
import type { CheckoutDto } from '@overthinking/schemas';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService, AuthResponse } from '../auth/auth.service';
import { PaymentGatewayService } from './payment-gateway.service';

const PREMIUM_PRICE_CENTS = 990; // R$9,90 / month
const TRIAL_DAYS = 7;

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
    private readonly gateway: PaymentGatewayService,
  ) {}

  /**
   * Single contracting transaction: validates the email, runs the payment,
   * and (only on approval) creates the user, subscription and payment method
   * atomically, returning an auth session so the client logs straight in.
   */
  async checkout(dto: CheckoutDto): Promise<AuthResponse> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const result = await this.gateway.createSubscription({
      card: dto.card,
      amountCents: PREMIUM_PRICE_CENTS,
      currency: 'BRL',
      trial: true,
      customer: { name: dto.name, email: dto.email, cpf: dto.cpf },
    });

    if (!result.success) {
      throw new HttpException(
        result.declineReason ?? 'Pagamento recusado.',
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    const passwordHash = await bcryptjs.hash(dto.password, 10);
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash,
          cpf: dto.cpf,
          plan: 'premium',
        },
      });

      const subscription = await tx.subscription.create({
        data: {
          userId: created.id,
          plan: 'premium',
          status: 'trialing',
          trialEndsAt,
          currentPeriodStart: now,
          currentPeriodEnd: trialEndsAt,
          amountCents: PREMIUM_PRICE_CENTS,
          currency: 'BRL',
          provider: 'mock',
          providerSubscriptionId: result.providerSubscriptionId,
        },
      });

      await tx.paymentMethod.create({
        data: {
          userId: created.id,
          subscriptionId: subscription.id,
          brand: result.brand,
          last4: result.last4 ?? '0000',
          holderName: dto.card.holderName,
          expMonth: dto.card.expMonth,
          expYear: dto.card.expYear,
          providerToken: result.providerToken,
        },
      });

      return created;
    });

    return this.authService.createSession(user);
  }
}
