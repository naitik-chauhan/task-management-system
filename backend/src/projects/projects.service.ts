import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private projectsRepo: Repository<Project>,
  ) {}

  findAll() {
    return this.projectsRepo.find({
      relations: ['lead'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const project = await this.projectsRepo.findOne({
      where: { id },
      relations: ['lead', 'tasks'],
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  create(dto: CreateProjectDto) {
    const project = this.projectsRepo.create(dto);
    return this.projectsRepo.save(project);
  }

  async update(id: string, dto: UpdateProjectDto) {
    const project = await this.projectsRepo.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');
    Object.assign(project, dto);
    return this.projectsRepo.save(project);
  }

  async remove(id: string) {
    const result = await this.projectsRepo.delete(id);
    if (result.affected === 0)
      throw new NotFoundException('Project not found');
    return { success: true };
  }
}
