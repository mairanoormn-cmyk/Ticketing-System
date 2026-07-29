import { CallHandler, ExecutionContext, Injectable, NestInterceptor, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class AuditTrailInterceptor implements NestInterceptor {
  private readonly logger = new Logger('AuditTrail');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, user } = request;

    return next.handle().pipe(
      tap(() => {
        if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
          const userId = user?.id || 'Anonymous';
          const userEmail = user?.email || 'Anonymous';
          this.logger.log(`AUDIT: User ${userId} (${userEmail}) performed ${method} on ${url}`);
        }
      }),
    );
  }
}
