import { Reflector } from '@nestjs/core';
import type { Role } from '../../generated/prisma/client.js';

// Restricts a route to the given roles. Use together with RolesGuard:
// @UseGuards(AuthGuard, RolesGuard) @Roles(['SUPPORT'])
export const Roles = Reflector.createDecorator<Role[]>();
