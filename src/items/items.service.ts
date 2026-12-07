import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateItemDto } from './dto/create-item.dto';
import { MoveItemDto } from './dto/move-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class ItemsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(orgId: string) {
    return this.prisma.item.findMany({
      where: { orgId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.item.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException('Item not found');
    }
    return item;
  }

  create(orgId: string, dto: CreateItemDto) {
    return this.prisma.item.create({
      data: {
        name: dto.name,
        description: dto.description,
        priceMinor: dto.priceMinor,
        orgId,
        menuId: dto.menuId,
      },
    });
  }

  async update(id: string, dto: UpdateItemDto) {
    await this.findOne(id);
    return this.prisma.item.update({
      where: { id },
      data: dto,
    });
  }

  async move(id: string, dto: MoveItemDto) {
    await this.findOne(id);
    return this.prisma.item.update({
      where: { id },
      data: { menuId: dto.menuId },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.item.delete({ where: { id } });
  }
}
