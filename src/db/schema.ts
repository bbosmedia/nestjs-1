import { pgTable, text, timestamp, boolean, uuid, pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"])

export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    isVerified: boolean("is_verified").default(false).notNull(),
    role: userRoleEnum("role").default("user").notNull(),
    verificationToken: text("verification_token").unique(),
    verificationTokenExpiresAt: timestamp("verification_token_expires_at"),
    resetToken: text("reset_token").unique(),
    resetTokenExpiresAt: timestamp("reset_token_expires_at"),
    refreshTokenHash: text("refresh_token_hash").unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const taskStatuses = pgEnum("task_status", ["todo", "in_progress", "done"]);

export const tasks = pgTable("tasks", {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    userId: uuid("user_id").notNull().references(() => users.id, {onDelete: "cascade"}),
    status: taskStatuses("status").default("todo").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

export type UserRole = typeof userRoleEnum.enumValues;
export type TaskStatus = typeof taskStatuses.enumValues;