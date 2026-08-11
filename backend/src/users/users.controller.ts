import { Body, Controller, Patch, Req, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users/me')
export class UsersController {
  constructor(@InjectRepository(User) private usersRepo: Repository<User>) {}

  @Patch()
  async updateMe(@Req() req: any, @Body() dto: UpdateUserDto) {
    const user = await this.usersRepo.findOne({ where: { id: req.user.sub } });
    Object.assign(user, dto);
    return this.usersRepo.save(user);
  }
}
