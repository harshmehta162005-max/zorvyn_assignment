const request = require('supertest');
const app = require('../src/app');
const { User } = require('../src/models');
const sequelize = require('../src/config/database');
const bcrypt = require('bcryptjs');

require('./setup');

describe('User API', () => {
  let adminToken;
  let viewerToken;

  beforeAll(async () => {
    // Sync database
    await sequelize.sync({ force: true });

    // Create an admin user
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'Admin',
      status: 'Active'
    });

    // Create a viewer user
    await User.create({
      username: 'viewer',
      email: 'viewer@example.com',
      password: hashedPassword,
      role: 'Viewer',
      status: 'Active'
    });

    // Login to get tokens
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'Password123!' });
    adminToken = adminRes.body.data.token;

    const viewerRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'viewer@example.com', password: 'Password123!' });
    viewerToken = viewerRes.body.data.token;
  });



  describe('Authentication', () => {
    it('should login successfully with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'Password123!' });
      
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
    });

    it('should fail login with invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'WrongPassword' });
      
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('User Management', () => {
    it('should allow admin to create a new user', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'Password123!',
          role: 'Analyst',
          status: 'Active'
        });
      
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.username).toBe('newuser');
    });

    it('should prevent viewer from creating a user', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          username: 'failuser',
          email: 'failuser@example.com',
          password: 'Password123!',
          role: 'Analyst',
          status: 'Active'
        });
      
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow admin to update user status', async () => {
      const user = await User.findOne({ where: { username: 'newuser' } });
      const res = await request(app)
        .patch(`/api/users/${user.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Inactive' });
      
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Inactive');
    });

    it('should prevent inactive users from logging in', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'newuser@example.com', password: 'Password123!' });
      
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/inactive/i);
    });
  });
});