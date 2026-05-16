import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { db } from 'src/db';
import { tasks, type User } from 'src/db/schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {

    async findAllForUser(userId: string) {
        return db.select().from(tasks).where(eq(tasks.userId, userId))
    }

    async create(userId: string, dto: CreateTaskDto) {
        const [task] = await db.insert(tasks).values({
            ...dto,
            userId
        }).returning()
        return task
    }

    async findOne(id: string, userId: string) {
        const task = await db.query.tasks.findFirst({
            where: and(eq(tasks.id, id), eq(tasks.userId, userId))
        })

        if (!task) {
            throw new NotFoundException("Task not found")

        }
        return task
    }

    async update(id: string, userId: string, dto: UpdateTaskDto) {
        const [updatedTask] = await db.update(tasks).set({ ...dto, updatedAt: new Date() }).where(and(eq(tasks.id, id), eq(tasks.userId, userId))).returning()
        if (!updatedTask) {
            throw new NotFoundException("Task not found")
        }
        return updatedTask
    }

    async delete(id: string, userId: string) {
        const [task] = await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, userId))).returning()
        if (!task) {
            throw new NotFoundException("Task not found")
        }
        return { message: "Task deleted successfully" }
    }

    async getAllTasks() {
        console.log("STarted")
        return db.select().from(tasks)
    }

}
