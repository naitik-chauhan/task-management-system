import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(@InjectRepository(Task) private tasksRepo: Repository<Task>) {}

  async findAll(projectId?: string) {
    const tasks = await this.tasksRepo.find({
      where: projectId ? { projectId } : {},
      relations: ['assignee'],
      order: { position: 'ASC', createdAt: 'DESC' },
    });
    return tasks.map(this.serialize);
  }

  async findOne(id: string) {
    const task = await this.tasksRepo.findOne({
      where: { id },
      relations: ['assignee'],
    });
    if (!task) throw new NotFoundException('Task not found');
    return this.serialize(task);
  }

  async create(dto: CreateTaskDto) {
    const task = this.tasksRepo.create({
      ...dto,
      labels: JSON.stringify(dto.labels || []),
    });
    const saved = await this.tasksRepo.save(task);
    return this.findOne(saved.id);
  }

  async update(id: string, dto: UpdateTaskDto) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    Object.assign(task, {
      ...dto,
      labels:
        dto.labels !== undefined ? JSON.stringify(dto.labels) : task.labels,
    });
    await this.tasksRepo.save(task);
    return this.findOne(id);
  }

  async remove(id: string) {
    const result = await this.tasksRepo.delete(id);
    if (result.affected === 0) throw new NotFoundException('Task not found');
    return { success: true };
  }

  private serialize = (task: Task) => ({
    ...task,
    labels: JSON.parse(task.labels || '[]'),
  });
}
