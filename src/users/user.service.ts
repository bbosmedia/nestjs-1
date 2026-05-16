import { Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { db } from "src/db";
import { NewUser, users } from "src/db/schema";


@Injectable()
export class UserService {
    async findByEmail(email: string) {
        return await db.query.users.findFirst({ where: eq(users.email, email) });
    }

    async findById(id: string) {
        return await db.query.users.findFirst({ where: eq(users.id, id) });
    }

    async create(data: NewUser) {
        const [user] = await db.insert(users).values(data).returning();
        return user;
    }

    async update(id: string, data: Partial<typeof users.$inferInsert>) {
        const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
        return user;
    }


    async findAll() {
        return await db.query.users.findMany();
    }


    async delete(id: string) {
        await db.delete(users).where(eq(users.id, id));
    }

    async findByVerificationToken(token: string) {
        return await db.query.users.findFirst({ where: eq(users.verificationToken, token) });
    }

    async findByResetToken(token: string) {
        return await db.query.users.findFirst({ where: eq(users.resetToken, token) });
    }
}