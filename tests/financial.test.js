const request = require('supertest');
const app = require('../src/app');
const { User, FinancialRecord } = require('../src/models');
const bcrypt = require('bcryptjs');

require('./setup');

describe('Financial Records API', () => {
  let adminToken;
  let analystToken;
  let viewerToken;
  let user2Token;
  let adminUser;
  let viewerUser;

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    // Create users
    adminUser = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'Admin',
      status: 'Active'
    });

    const analyst = await User.create({
      username: 'analyst',
      email: 'analyst@example.com',
      password: hashedPassword,
      role: 'Analyst',
      status: 'Active'
    });

    viewerUser = await User.create({
      username: 'viewer',
      email: 'viewer@example.com',
      password: hashedPassword,
      role: 'Viewer',
      status: 'Active'
    });

    // Get tokens
    const adminRes = await request(app).post('/api/auth/login').send({ email: 'admin@example.com', password: 'Password123!' });
    adminToken = adminRes.body.data.token;

    const analystRes = await request(app).post('/api/auth/login').send({ email: 'analyst@example.com', password: 'Password123!' });
    analystToken = analystRes.body.data.token;

    const viewerRes = await request(app).post('/api/auth/login').send({ email: 'viewer@example.com', password: 'Password123!' });
    viewerToken = viewerRes.body.data.token;

    // Create another user for IDOR testing
    const user2 = await User.create({
      username: 'user2',
      email: 'user2@example.com',
      password: hashedPassword,
      role: 'Viewer',
      status: 'Active'
    });
    const user2Res = await request(app).post('/api/auth/login').send({ email: 'user2@example.com', password: 'Password123!' });
    user2Token = user2Res.body.data.token;
  });

  describe('CRUD Operations', () => {
    it('should allow admin to create a financial record', async () => {
      const res = await request(app)
        .post('/api/financial-records')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 1000,
          type: 'income',
          category: 'Salary',
          date: '2026-04-01',
          notes: 'Monthly Salary'
        });
      
      expect(res.status).toBe(201);
      expect(res.body.record.amount).toBe(1000);
    });

    it('should prevent viewer from creating a record', async () => {
      const res = await request(app)
        .post('/api/financial-records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          amount: 500,
          type: 'expense',
          category: 'Food',
          date: '2026-04-02'
        });
      
      expect(res.status).toBe(403);
    });

    it('should allow analyst to view records', async () => {
      const res = await request(app)
        .get('/api/financial-records')
        .set('Authorization', `Bearer ${analystToken}`);
      
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.records)).toBe(true);
    });

    it('should allow admin to update a record', async () => {
      const record = await FinancialRecord.findOne();
      const res = await request(app)
        .patch(`/api/financial-records/${record.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ amount: 1100 });
      
      expect(res.status).toBe(200);
      expect(res.body.record.amount).toBe(1100);
    });

    it('should prevent analyst from updating a record', async () => {
      const record = await FinancialRecord.findOne();
      const res = await request(app)
        .patch(`/api/financial-records/${record.id}`)
        .set('Authorization', `Bearer ${analystToken}`)
        .send({ amount: 1200 });
      
      expect(res.status).toBe(403);
    });

    it('should allow admin to delete a record', async () => {
      const record = await FinancialRecord.create({
        amount: 100,
        type: 'expense',
        category: 'Misc',
        date: '2026-04-03',
        userId: adminUser.id
      });
      
      const res = await request(app)
        .delete(`/api/financial-records/${record.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.status).toBe(200);
    });
  });

  describe('Filtering & Search', () => {
    it('should filter records by category', async () => {
      // Create a few records
      await FinancialRecord.bulkCreate([
        { amount: 100, type: 'expense', category: 'Food', date: '2026-04-01', userId: viewerUser.id },
        { amount: 200, type: 'expense', category: 'Rent', date: '2026-04-01', userId: viewerUser.id },
        { amount: 150, type: 'expense', category: 'Food', date: '2026-04-02', userId: viewerUser.id },
      ]);

      const res = await request(app)
        .get('/api/financial-records')
        .set('Authorization', `Bearer ${viewerToken}`)
        .query({ category: 'Food' });
      
      expect(res.status).toBe(200);
      expect(res.body.records.every(r => r.category === 'Food')).toBe(true);
      expect(res.body.records.length).toBeGreaterThan(0);
    });
  });

  describe('Data Ownership (IDOR Protection)', () => {
    it('should prevent a user from accessing another users record', async () => {
      // Create a record owned by admin
      const adminRecord = await FinancialRecord.create({
        amount: 5000,
        type: 'income',
        category: 'Salary',
        date: '2026-04-01',
        userId: adminUser.id
      });

      const res = await request(app)
        .get(`/api/financial-records/${adminRecord.id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      
      expect(res.status).toBe(403);
    });

    it('should prevent a user from updating another users record', async () => {
      const adminRecord = await FinancialRecord.create({
        amount: 5000,
        type: 'income',
        category: 'Salary',
        date: '2026-04-01',
        userId: adminUser.id
      });

      const res = await request(app)
        .patch(`/api/financial-records/${adminRecord.id}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ amount: 6000 });
      
      expect(res.status).toBe(403);
    });

    it('should prevent a user from deleting another users record', async () => {
      const adminRecord = await FinancialRecord.create({
        amount: 5000,
        type: 'income',
        category: 'Salary',
        date: '2026-04-01',
        userId: adminUser.id
      });

      const res = await request(app)
        .delete(`/api/financial-records/${adminRecord.id}`)
        .set('Authorization', `Bearer ${user2Token}`);
      
      expect(res.status).toBe(403);
    });
  });

  describe('Dashboard Summary', () => {
    it('should return correct summary data', async () => {
      // Clear and setup specific data
      await FinancialRecord.destroy({ where: { userId: viewerUser.id } });
      await FinancialRecord.bulkCreate([
        { amount: 5000, type: 'income', category: 'Salary', date: '2026-04-01', userId: viewerUser.id },
        { amount: 2000, type: 'income', category: 'Freelance', date: '2026-04-02', userId: viewerUser.id },
        { amount: 1000, type: 'expense', category: 'Rent', date: '2026-04-03', userId: viewerUser.id },
        { amount: 500, type: 'expense', category: 'Food', date: '2026-04-04', userId: viewerUser.id },
      ]);

      const res = await request(app)
        .get('/api/financial-records/summary')
        .set('Authorization', `Bearer ${viewerToken}`);
      
      expect(res.status).toBe(200);
      expect(res.body.totalIncome).toBe(7000);
      expect(res.body.totalExpenses).toBe(1500);
      expect(res.body.netBalance).toBe(5500);
      expect(res.body.categoryTotals).toHaveProperty('Salary', 5000);
      expect(res.body.categoryTotals).toHaveProperty('Rent', -1000); // Because categoryTotals subtracts expenses
    });
  });
});