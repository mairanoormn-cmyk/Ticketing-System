import { Controller, Post, Get, Patch, UseGuards, Req, Res, HttpCode, HttpStatus, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UsersService } from '../users/users.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { PrismaService } from '../prisma/prisma.service';
import { SessionAuthGuard } from '../common/guards/session-auth.guard';
import { Role } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly usersService: UsersService,
    private readonly analyticsService: AnalyticsService,
    private readonly prisma: PrismaService,
  ) {}

  @UseGuards(AuthGuard('local'))
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Req() req: Request, @Body() loginDto: LoginDto) {
    return new Promise((resolve, reject) => {
      req.logIn(req.user, (err) => {
        if (err) {
          return reject(err);
        }
        resolve(req.user);
      });
    });
  }

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(@Body() signupDto: SignupDto) {
    // Self-registration is restricted strictly to IT_STAFF role
    const userDto = {
      ...signupDto,
      role: Role.IT_STAFF,
    };
    return this.usersService.createUser(userDto);
  }

  @UseGuards(SessionAuthGuard)
  @Get('profile')
  async getProfile(@Req() req: Request) {
    const user = req.user as any;

    let performance = {
      complaintsHandled: 0,
      complaintsResolved: 0,
      complaintsDelayed: 0,
    };

    if (user.role === Role.IT_STAFF) {
      performance = await this.analyticsService.getPerformanceForStaff(user.id);
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt,
      performance,
    };
  }

  @UseGuards(SessionAuthGuard)
  @Patch('profile')
  async updateProfile(@Req() req: Request, @Body() updateProfileDto: UpdateProfileDto) {
    const user = req.user as any;

    const data: any = {};
    if (updateProfileDto.fullName !== undefined) {
      data.fullName = updateProfileDto.fullName;
    }
    if (updateProfileDto.phone !== undefined) {
      data.phone = updateProfileDto.phone;
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data,
    });

    const { password, ...safeUser } = updatedUser;

    // Dynamically update the current request session user object
    Object.assign(req.user, safeUser);

    return safeUser;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res() res: Response) {
    req.logout((err) => {
      if (err) {
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Logout failed' });
      }

      req.session.destroy((err2) => {
        if (err2) {
          return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Session destruction failed' });
        }

        res.clearCookie('complaint_sid');
        return res.json({ message: 'Logged out successfully' });
      });
    });
  }
}
