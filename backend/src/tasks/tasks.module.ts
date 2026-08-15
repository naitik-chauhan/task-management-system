import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { Subtask } from './subtask.entity';
import { Comment } from './comment.entity';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { SubtasksService } from './subtasks.service';
import { CommentsService } from './comments.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, Subtask, Comment]),
    AuthModule,
  ],
  controllers: [TasksController],
  providers: [TasksService, SubtasksService, CommentsService],
})
export class TasksModule {}
