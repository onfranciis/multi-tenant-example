import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(orgId: string) {
    return this.prisma.menu.findMany({
      where: { orgId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const menu = await this.prisma.menu.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!menu) {
      throw new NotFoundException('Menu not found');
    }
    return menu;
  }
}
