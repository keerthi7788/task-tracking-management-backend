import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/services/prisma';

const resetDb = async () => {
  await prisma.$transaction([
    prisma.revokedToken.deleteMany(),
    prisma.attachment.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.task.deleteMany(),
    prisma.projectMember.deleteMany(),
    prisma.project.deleteMany(),
    prisma.user.deleteMany(),
  ]);
};

beforeAll(async () => {
  await resetDb();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Task Tracking API journey', () => {
  let tokenA: string;
  let tokenB: string;
  let userAId: string;
  let userBId: string;
  let projectId: string;
  let taskId: string;
  let commentId: string;

  it('registers user A and B', async () => {
    const resA = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'Password123' })
      .expect(201);
    tokenA = resA.body.token;
    userAId = resA.body.user.id;
    expect(resA.body.user.email).toBe('alice@example.com');

    const resB = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'Password123' })
      .expect(201);
    tokenB = resB.body.token;
    userBId = resB.body.user.id;
  });

  it('rejects duplicate registration', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'Password123' })
      .expect(409);
  });

  it('logs in user A', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alice@example.com', password: 'Password123' })
      .expect(200);
    tokenA = res.body.token;
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects invalid credentials', async () => {
    await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alice@example.com', password: 'WrongPassword' })
      .expect(401);
  });

  it('creates a project', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Test Project', description: 'Project description' })
      .expect(201);
    projectId = res.body.id;
    expect(res.body.name).toBe('Test Project');
  });

  it('adds user B as a member', async () => {
    const res = await request(app)
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ userId: userBId, role: 'MEMBER' })
      .expect(201);
    expect(res.body.userId).toBe(userBId);
  });

  it('creates a task', async () => {
    const res = await request(app)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Test Task', description: 'Task description', dueDate: new Date().toISOString() })
      .expect(201);
    taskId = res.body.id;
    expect(res.body.title).toBe('Test Task');
  });

  it('assigns task to user B', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}/assignee`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ assigneeId: userBId })
      .expect(200);
    expect(res.body.assignee.id).toBe(userBId);
  });

  it('user B views assigned tasks', async () => {
    const res = await request(app)
      .get('/api/v1/me/tasks')
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });

  it('filters tasks by status', async () => {
    const res = await request(app)
      .get(`/api/v1/projects/${projectId}/tasks?status=OPEN`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('searches tasks by title', async () => {
    const res = await request(app)
      .get(`/api/v1/projects/${projectId}/tasks?search=Test`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('updates task status to completed', async () => {
    const res = await request(app)
      .patch(`/api/v1/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'COMPLETED' })
      .expect(200);
    expect(res.body.status).toBe('COMPLETED');
  });

  it('adds a comment', async () => {
    const res = await request(app)
      .post(`/api/v1/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ content: 'Great work' })
      .expect(201);
    commentId = res.body.id;
    expect(res.body.content).toBe('Great work');
  });

  it('lists comments', async () => {
    const res = await request(app)
      .get(`/api/v1/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    expect(res.body).toHaveLength(1);
  });

  it('rejects access from a non-member', async () => {
    const resC = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Charlie', email: 'charlie@example.com', password: 'Password123' })
      .expect(201);
    const tokenC = resC.body.token;
    await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenC}`)
      .expect(403);
    await request(app)
      .get(`/api/v1/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenC}`)
      .expect(403);
  });

  it('logs out and rejects the revoked token', async () => {
    const tokenToRevoke = tokenB;
    await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${tokenToRevoke}`)
      .expect(200);
    await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${tokenToRevoke}`)
      .expect(401);
  });
});
