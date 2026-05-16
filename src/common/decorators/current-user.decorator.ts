import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { User } from "src/db/schema";

export type RequestWithUser = Request & {
    user: User;
}

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
})