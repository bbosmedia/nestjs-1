import { Reflector } from "@nestjs/core";
import { ROLES_KEY, type UserRole } from "src/common/decorators/roles.decorator";
import { User } from "src/db/schema";
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest<Request & { user: User }>();
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException("User not found");
        }

        const hasRole = requiredRoles.some((role) => user.role === role);

        if (!hasRole) {
            throw new ForbiddenException("You do not have permission to access this resource");
        }

        return true;
    }
}