import request from 'supertest';
import app from '../app';
import prisma from '../lib/prisma';

describe('Auth Integration Tests', () => {
  beforeAll(async () => {
    // Clean up test users
    await prisma.user.deleteMany({
      where: {
        email: 'testuser@debtfree.app',
      },
    });
  });

  afterAll(async () => {
    // Clean up test users
    await prisma.user.deleteMany({
      where: {
        email: 'testuser@debtfree.app',
      },
    });
    await prisma.$disconnect();
  });

  it('should successfully register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'testuser@debtfree.app',
        password: 'Password@1234',
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('user');
    expect(response.body.user.email).toBe('testuser@debtfree.app');
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('refreshToken');
  });

  it('should fail to register a user with duplicate email', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User 2',
        email: 'testuser@debtfree.app',
        password: 'Password@1234',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  it('should successfully login user with correct credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@debtfree.app',
        password: 'Password@1234',
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('accessToken');
    expect(response.body).toHaveProperty('refreshToken');
  });

  it('should fail to login user with invalid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@debtfree.app',
        password: 'WrongPassword@123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });
});
