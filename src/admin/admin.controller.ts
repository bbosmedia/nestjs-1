import { Controller, Delete, Get, Param } from '@nestjs/common';
import { UserService } from 'src/users/user.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { TasksService } from 'src/tasks/tasks.service';

@ApiTags("Admin")
@ApiBearerAuth()
@Roles("admin")
@Controller('admin')
export class AdminController {

    constructor(private readonly userService: UserService, private readonly tasksService: TasksService) { }


    @Get("users")
    async getAllUsers() {
        return this.userService.findAll();
    }

    @Get("users/:id")
    async getUserById(@Param("id") id: string) {
        return this.userService.findById(id);
    }

    @Delete("users/:id")
    async deleteUser(@Param("id") id: string) {
        return this.userService.delete(id);
    }

    @Get("tasks")
    async getAllTasks() {
        return this.tasksService.getAllTasks();
    }

}
