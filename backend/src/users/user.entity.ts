import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: 'Guest' })
  fullName: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  username: string;

  @Column({ default: true })
  isGuest: boolean;

  @Column({ default: 'light' })
  theme: 'light' | 'dark';

  @Column({ default: 'blue' })
  colorMode: string;

  @Column({ default: '#7C3AED' })
  avatarColor: string;

  @CreateDateColumn()
  createdAt: Date;
}
