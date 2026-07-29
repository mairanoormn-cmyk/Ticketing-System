import { Controller, Post, UseGuards, Req, Res, HttpCode, HttpStatus, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  @UseGuards(AuthGuard('local'))
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Req() req: Request, @Body() loginDto: LoginDto) {
    // Passport local strategy AuthGuard automatically runs validation,
    // calls req.logIn(user), and updates the request session cookie.
    return req.user;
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
