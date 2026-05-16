import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { User } from 'src/db/schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags("Tasks")
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @ApiOperation({ summary: "Get All User Tasks" })
    @Get()
    async findAll(@CurrentUser() user: User) {
        return this.tasksService.findAllForUser(user.id);
    }

    @Get(":id")
    @ApiOperation({ summary: "Get Task By Id" })
    async findById(@CurrentUser() user: User, @Param("id") id: string) {
        return this.tasksService.findOne(id, user.id);
    }

    @Post()
    @ApiOperation({ summary: "Create Task" })
    async create(@CurrentUser() user: User, @Body() dto: CreateTaskDto) {
        return this.tasksService.create(user.id, dto);
    }

    @Patch(":id")
    @ApiOperation({ summary: "Update Task By Id" })
    async update(@CurrentUser() user: User, @Param("id") id: string, @Body() dto: UpdateTaskDto) {
        return this.tasksService.update(id, user.id, dto);
    }

    @Delete(":id")
    @ApiOperation({ summary: "Delete Task By Id" })
    async delete(@CurrentUser() user: User, @Param("id") id: string) {
        return this.tasksService.delete(id, user.id);
    }

    @Get("all")
    @Roles('admin')
    @ApiOperation({ summary: "Get All Tasks" })
    async allTasks() {
        return this.tasksService.getAllTasks();
    }
}
