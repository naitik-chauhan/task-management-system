import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subtask } from './subtask.entity';
import { CreateSubtaskDto, UpdateSubtaskDto } from './dto/subtask.dto';

@Injectable()
export class SubtasksService {
  constructor(
    @InjectRepository(Subtask) private subtasksRepo: Repository<Subtask>,
  ) {}

  findAllForTask(taskId: string) {
    return this.subtasksRepo.find({
      where: { taskId },
      relations: ['assignee'],
      order: { createdAt: 'ASC' },
    });
  }

  create(taskId: string, dto: CreateSubtaskDto) {
    const subtask = this.subtasksRepo.create({ ...dto, taskId });
    return this.subtasksRepo.save(subtask);
  }

  async update(id: string, dto: UpdateSubtaskDto) {
    const subtask = await this.subtasksRepo.findOne({ where: { id } });
    if (!subtask) throw new NotFoundException('Subtask not found');
    Object.assign(subtask, dto);
    return this.subtasksRepo.save(subtask);
  }

  async remove(id: string) {
    const result = await this.subtasksRepo.delete(id);
    if (result.affected === 0)
      throw new NotFoundException('Subtask not found');
    return { success: true };
  }
}
