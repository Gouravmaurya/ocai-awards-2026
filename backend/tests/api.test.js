const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_ocai_2026';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const User = require('../src/models/User');
const AwardCategory = require('../src/models/AwardCategory');
const Nomination = require('../src/models/Nomination');

let mongoServer;
let userToken;
let secondUserToken;
let adminToken;
let activeAwards = [];
let inactiveAward;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 180000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    Nomination.deleteMany({}),
    AwardCategory.deleteMany({}),
    User.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@ocaiawards.com',
    password: 'AdminPassword123',
    role: 'admin',
  });

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@ocaiawards.com', password: 'AdminPassword123' });
  adminToken = adminLogin.body.data.token;

  const reg1 = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test Nominee',
      email: 'user1@example.com',
      password: 'Password123',
      mobile: '9876543210',
    });
  userToken = reg1.body.data.token;

  const reg2 = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Second User',
      email: 'user2@example.com',
      password: 'Password123',
      mobile: '9876543211',
    });
  secondUserToken = reg2.body.data.token;

  activeAwards = await AwardCategory.create([
    {
      title: 'Tech Innovator',
      description: 'Innovation in software and engineering.',
      eligibilityCriteria: '18+ years with deployed project.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Young Changemaker',
      description: 'Youth community leadership.',
      eligibilityCriteria: '8-17 years with guardian consent.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Creative Arts',
      description: 'Excellence in design and storytelling.',
      eligibilityCriteria: 'Open to all ages.',
      isActive: true,
      createdBy: admin._id,
    },
  ]);

  inactiveAward = await AwardCategory.create({
    title: 'Archived Honor',
    description: 'Closed category.',
    eligibilityCriteria: 'N/A',
    isActive: false,
    createdBy: admin._id,
  });
});

describe('Auth & RBAC', () => {
  test('registers a user and rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'New User',
      email: 'new@example.com',
      password: 'Password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('user');

    const dup = await request(app).post('/api/auth/register').send({
      name: 'New User',
      email: 'new@example.com',
      password: 'Password123',
    });
    expect(dup.status).toBe(409);
  });

  test('blocks non-admin from admin endpoints', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });
});

describe('Awards Listing & Search', () => {
  test('lists active awards and supports search', async () => {
    const res = await request(app).get('/api/awards');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);

    const searchRes = await request(app).get('/api/awards?search=Changemaker');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].title).toBe('Young Changemaker');
  });
});

describe('Nomination Business Rules', () => {
  const basePayload = {
    nominateFor: 'self',
    nomineeName: 'Test Nominee',
    ageGroup: '26-40',
    mobile: '9876543210',
    email: 'nominee@example.com',
    socialMediaUrl: 'https://linkedin.com/in/test',
    biography: 'Led multiple community technology workshops across five cities in 2025.',
  };

  test('auto-generates unique nominationId and enforces max 2 distinct categories', async () => {
    const first = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...basePayload, awardCategory: activeAwards[0]._id });

    expect(first.status).toBe(201);
    expect(first.body.data.nominationId).toMatch(/^OCAI-2026-/);

    const second = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...basePayload, awardCategory: activeAwards[1]._id, email: 'nominee2@example.com' });

    expect(second.status).toBe(201);
    expect(second.body.data.nominationId).not.toBe(first.body.data.nominationId);

    // 3rd distinct category must fail
    const third = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...basePayload, awardCategory: activeAwards[2]._id, email: 'nominee3@example.com' });

    expect(third.status).toBe(400);
    expect(third.body.message).toMatch(/maximum of two distinct/i);
  });

  test('prevents duplicate nomination in the same category', async () => {
    await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...basePayload, awardCategory: activeAwards[0]._id });

    const dup = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...basePayload, awardCategory: activeAwards[0]._id });

    expect(dup.status).toBe(409);

    // Different user nominating the same nominee email in the same category is also prevented
    const dupEmail = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${secondUserToken}`)
      .send({ ...basePayload, awardCategory: activeAwards[0]._id });

    expect(dupEmail.status).toBe(409);
  });

  test('requires parent/guardian info when ageGroup is 8-17', async () => {
    const missingGuardian = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        ...basePayload,
        awardCategory: activeAwards[1]._id,
        ageGroup: '8-17',
      });

    expect(missingGuardian.status).toBe(400);
    expect(missingGuardian.body.message).toMatch(/guardian/i);

    const withGuardian = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        ...basePayload,
        awardCategory: activeAwards[1]._id,
        ageGroup: '8-17',
        guardian: {
          name: 'Parent Name',
          relationship: 'Mother',
          mobile: '9876500000',
          email: 'parent@example.com',
        },
      });

    expect(withGuardian.status).toBe(201);
    expect(withGuardian.body.data.guardian.name).toBe('Parent Name');
  });

  test('rejects nomination for inactive award category', async () => {
    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...basePayload, awardCategory: inactiveAward._id });

    expect(res.status).toBe(400);
  });
});

describe('Admin Management & Dashboard', () => {
  test('admin can view stats, update nomination status, manage awards, and view users', async () => {
    const created = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardCategory: activeAwards[0]._id,
        nominateFor: 'self',
        nomineeName: 'Test Nominee',
        ageGroup: '26-40',
        mobile: '9876543210',
        email: 'nominee@example.com',
        socialMediaUrl: 'https://linkedin.com/in/test',
        biography: 'Led multiple community technology workshops across five cities in 2025.',
      });

    const nomId = created.body.data._id;

    // Dashboard before status change
    const dash1 = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dash1.status).toBe(200);
    expect(dash1.body.data.totalNominations).toBe(1);
    expect(dash1.body.data.pendingNominations).toBe(1);

    // Accept nomination with remarks
    const patch = await request(app)
      .patch(`/api/admin/nominations/${nomId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Accepted', adminRemarks: 'Approved by jury panel.' });
    expect(patch.status).toBe(200);
    expect(patch.body.data.status).toBe('Accepted');
    expect(patch.body.data.adminRemarks).toBe('Approved by jury panel.');

    // User sees updated status in /me
    const me = await request(app)
      .get('/api/nominations/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data[0].status).toBe('Accepted');

    // Create and update award
    const newAward = await request(app)
      .post('/api/admin/awards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Design Excellence',
        description: 'Outstanding product and visual design.',
        eligibilityCriteria: 'Portfolio required.',
      });
    expect(newAward.status).toBe(201);

    const deactivated = await request(app)
      .patch(`/api/admin/awards/${newAward.body.data._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(deactivated.status).toBe(200);
    expect(deactivated.body.data.isActive).toBe(false);

    // Users list & details
    const usersRes = await request(app)
      .get('/api/admin/users?role=user')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.data.length).toBeGreaterThanOrEqual(2);
  });
});
