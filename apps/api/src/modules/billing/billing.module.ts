import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { PaymentGatewayService } from './payment-gateway.service';

@Module({
  imports: [AuthModule],
  controllers: [BillingController],
  providers: [BillingService, PaymentGatewayService],
})
export class BillingModule {}
