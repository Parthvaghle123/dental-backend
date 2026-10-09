import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller(['subscription', 'subscriptions'])
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) { }

  @Get('plans')
  async getPlans() {
    return this.subscriptionService.getPlans();
  }

  @UseGuards(JwtAuthGuard)
  @Get('current')
  async getCurrentSubscription(@CurrentUser() user: any) {
    const organizationId = user.org_id;
    return this.subscriptionService.getCurrentSubscription(
      organizationId,
      user.sub,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  async checkout(
    @Body()
    body: {
      plan_id: string;
      referral_code?: string;
      use_credits?: boolean;
    },
    @CurrentUser() user: any,
  ) {
    const organizationId = user.org_id;
    const userId = user.sub;
    return this.subscriptionService.checkout({
      organizationId,
      userId,
      planId: body.plan_id,
      referralCode: body.referral_code,
      useCredits: body.use_credits,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post('verify')
  async verifyPayment(@Body() body: any) {
    return this.subscriptionService.verifyPayment(body);
  }
}
