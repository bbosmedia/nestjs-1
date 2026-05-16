import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { UserService } from 'src/users/user.service';
import { TasksService } from 'src/tasks/tasks.service';


@Module({
  providers: [UserService, TasksService],
  controllers: [AdminController],
})
export class AdminModule { }
