import { Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  serializeUser(user: any, done: Function): any {
    done(null, { id: user.id });
  }

  async deserializeUser(payload: any, done: Function): Promise<any> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: payload.id },
      });
      if (user) {
        const { password, ...result } = user;
        done(null, result);
      } else {
        done(null, null);
      }
    } catch (err) {
      done(err, null);
    }
  }
}
