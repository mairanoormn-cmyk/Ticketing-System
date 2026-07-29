import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    // Deactivated staff/admin are blocked from logging in
    if (!user.isActive) {
      return null;
    }

    // Check permitted roles (restricted to ADMIN or IT_STAFF)
    if (user.role !== 'ADMIN' && user.role !== 'IT_STAFF') {
      return null;
    }

    const isMatch = await bcrypt.compare(pass, user.password);
    if (isMatch) {
      const { password, ...result } = user;
      return result;
    }

    return null;
  }
}
