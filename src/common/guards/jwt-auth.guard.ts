import { Injectable, HttpException, ExecutionContext } from '@nestjs/common';
import { StatusCode } from '../enums/status-code.enum';
import { AuthGuard } from '@nestjs/passport';

interface AuthenticatedUser {
  role?: string;
  planStatus?: string;
  planExpiresAt?: string | number | Date | null;
}

interface AuthenticatedRequest {
  user?: AuthenticatedUser;
  path: string;
  method: string;
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const parentCanActivate = await super.canActivate(context);
    if (!parentCanActivate) {
      return false;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;
    const path = request.path;
    const method = request.method;

    if (user) {
      if (user.role && user.role.toUpperCase() === 'MAIN_ADMIN') {
        return true;
      }

      // Clean path to remove leading/trailing slashes and global prefix
      const cleanPath = path.replace(/^\/api\/v1/, '').replace(/\/$/, '');

      // Check if the user's plan is expired
      const isExpired =
        user.planStatus === 'EXPIRED' ||
        !!(
          user.planExpiresAt &&
          !isNaN(new Date(user.planExpiresAt).getTime()) &&
          new Date() > new Date(user.planExpiresAt)
        );

      if (isExpired) {
        // Expired users are in read-only mode: ALLOW GET, but BLOCK POST, PUT, PATCH, DELETE
        const isGet = method === 'GET';
        const isAllowedPostRoute =
          cleanPath === '/auth/logout' ||
          cleanPath === '/subscription/checkout' ||
          cleanPath === '/subscription/verify';

        if (!isGet && !isAllowedPostRoute) {
          throw new HttpException(
            {
              success: false,
              message:
                'Your subscription plan has expired. Please upgrade or renew your plan to modify data.',
            },
            StatusCode.FORBIDDEN,
          );
        }
      }

      // Non-MAIN_ADMIN users are BLOCKED from accessing admin-only routes:
      const isAdminOnlyRoute =
        cleanPath.startsWith('/admin/users') ||
        cleanPath.startsWith('/admin/plans') ||
        cleanPath.startsWith('/admin/dashboard') ||
        cleanPath.startsWith('/admin/dashboard-stats');

      if (isAdminOnlyRoute) {
        throw new HttpException(
          'Access denied. You do not have permission to access the Admin Panel.',
          StatusCode.FORBIDDEN,
        );
      }
    }

    return true;
  }

  handleRequest<TUser = AuthenticatedUser>(err: unknown, user: TUser): TUser {
    if (err || !user) {
      if (err instanceof Error) {
        throw err;
      }
      throw new HttpException(
        'Unauthorized access. Please login.',
        StatusCode.UNAUTHORIZED,
      );
    }
    return user;
  }
}
