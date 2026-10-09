import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { ReferralService } from './referral.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ValidateReferralDto } from './dto/validate-referral.dto';
import { ApplyReferralDto } from './dto/apply-referral.dto';
import { StatusCode } from '../../common/enums/status-code.enum';

@Controller('referrals')
export class ReferralController {
  constructor(private readonly referralService: ReferralService) {}

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  @HttpCode(StatusCode.CREATED)
  async generateCode(@CurrentUser() user: any) {
    const data = await this.referralService.generateCode(user.sub);
    return {
      message: data.is_new
        ? 'Referral code generated successfully!'
        : 'Referral code retrieved.',
      data,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getReferralMe(@CurrentUser() user: any) {
    const data = await this.referralService.getReferralMe(user.sub);
    return {
      message: 'Referral profile fetched successfully.',
      data,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('validate')
  @HttpCode(StatusCode.OK)
  async validateReferral(
    @CurrentUser() user: any,
    @Body() dto: ValidateReferralDto,
  ) {
    const data = await this.referralService.validateReferralCode(
      user.sub,
      dto.code,
    );
    return {
      message: data.message,
      data,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('apply')
  @HttpCode(StatusCode.OK)
  async applyReferral(@CurrentUser() user: any, @Body() dto: ApplyReferralDto) {
    const data = await this.referralService.applyReferralCode(
      user.sub,
      dto.code,
      dto.plan_id,
    );
    return {
      message: data.message,
      data,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('credits/balance')
  async getCreditsBalance(@CurrentUser() user: any) {
    const data = await this.referralService.getCreditBalance(user.sub);
    return {
      message: 'Credit balance fetched successfully.',
      data,
    };
  }
}

@Controller('credits')
export class CreditsController {
  constructor(private readonly referralService: ReferralService) {}

  @UseGuards(JwtAuthGuard)
  @Get('balance')
  async getBalance(@CurrentUser() user: any) {
    const data = await this.referralService.getCreditBalance(user.sub);
    return {
      message: 'Credit balance fetched successfully.',
      data,
    };
  }
}
