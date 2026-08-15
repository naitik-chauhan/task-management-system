import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { CreateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment) private commentsRepo: Repository<Comment>,
  ) {}

  findAllForTask(taskId: string) {
    return this.commentsRepo.find({
      where: { taskId },
      relations: ['author'],
      order: { createdAt: 'ASC' },
    });
  }

  create(taskId: string, authorId: string, dto: CreateCommentDto) {
    const comment = this.commentsRepo.create({
      ...dto,
      taskId,
      authorId,
    });
    return this.commentsRepo.save(comment);
  }
}
