import 'dotenv/config';
import { execSync } from 'node:child_process';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Restaurant API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    execSync('npx prisma db seed', { stdio: 'ignore' });
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  async function login() {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'owner@lagoon.test', password: 'password123' })
      .expect(200);
    return res.body.accessToken as string;
  }

  it('logs in and lists the org items', async () => {
    const token = await login();

    const res = await request(app.getHttpServer())
      .get('/items')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const org = await prisma.org.findFirstOrThrow({
      where: { name: 'Lagoon Bistro' },
    });

    expect(res.body).toHaveLength(5);
    const orgIds = res.body.map((item: { orgId: string }) => item.orgId);
    expect(new Set(orgIds)).toEqual(new Set([org.id]));
    expect(res.body.map((item: { name: string }) => item.name)).toContain(
      'Grilled Sea Bass',
    );
  });

  it('creates an item and fetches it by id', async () => {
    const token = await login();

    const menus = await request(app.getHttpServer())
      .get('/menus')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const menuId = menus.body[0].id;

    const created = await request(app.getHttpServer())
      .post('/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Seared Scallops',
        description: 'Pea puree, crispy pancetta',
        priceMinor: 1650,
        menuId,
      })
      .expect(201);

    expect(created.body).toMatchObject({
      name: 'Seared Scallops',
      priceMinor: 1650,
      isAvailable: true,
      menuId,
    });

    const fetched = await request(app.getHttpServer())
      .get(`/items/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(fetched.body.id).toBe(created.body.id);
    expect(fetched.body.name).toBe('Seared Scallops');
  });
});
