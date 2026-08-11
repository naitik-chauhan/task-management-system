import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/user.entity';
import { GuestLoginDto } from './dto/guest-login.dto';

const AVATAR_COLORS = [
  '#7C3AED',
  '#F59E0B',
  '#EC4899',
  '#F43F5E',
  '#10B981',
  '#0EA5E9',
];

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async guestLogin(dto: GuestLoginDto) {
    const user = this.usersRepo.create({
      fullName: dto.name?.trim() || 'Guest',
      username: `guest_${Math.random().toString(36).slice(2, 8)}`,
      isGuest: true,
      theme: 'light',
      colorMode: 'blue',
      avatarColor:
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    });
    const saved = await this.usersRepo.save(user);
    return this.buildAuthResponse(saved);
  }

  async me(userId: string) {
    return this.usersRepo.findOne({ where: { id: userId } });
  }

  private buildAuthResponse(user: User) {
    const token = this.jwtService.sign({
      sub: user.id,
      isGuest: user.isGuest,
    });
    return { accessToken: token, user };
  }
}
