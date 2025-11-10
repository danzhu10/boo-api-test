const request = require('supertest');
const { app } = require('../src/app');
const Profile = require('../src/models/Profile');
const Comment = require('../src/models/Comment');
const { seedDefaultProfiles } = require('../src/seed/profileSeeder');

async function createProfile(overrides = {}) {
  const payload = {
    name: 'Test Profile',
    description: 'Profile description',
    mbti: 'INTJ',
    enneagram: '5w4',
    variant: 'sp/sx',
    tritype: '514',
    socionics: 'LII',
    sloan: 'RCOEI',
    psyche: 'LFVE',
    temperaments: 'Melancholic',
    ...overrides,
  };

  const response = await request(app).post('/profiles').send(payload);
  if (response.status >= 400) {
    throw new Error(`Failed to create profile: ${response.text}`);
  }

  return response.body;
}

async function createUser(name = 'Test User') {
  const response = await request(app)
    .post('/api/users')
    .send({ name });

  if (response.status >= 400) {
    throw new Error(`Failed to create user: ${response.text}`);
  }

  return response.body;
}

describe('Profile routes', () => {
  test('creates a profile and returns the stored data', async () => {
    const response = await request(app).post('/profiles').send({
      name: 'Naruto Uzumaki',
      description: 'The Seventh Hokage.',
      mbti: 'ENFP',
      enneagram: '7w6',
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Naruto Uzumaki',
      description: 'The Seventh Hokage.',
      mbti: 'ENFP',
      enneagram: '7w6',
      image: expect.any(String),
    });

    const stored = await Profile.findById(response.body.id).lean();
    expect(stored).toBeTruthy();
  });

  test('renders a profile page for the given id', async () => {
    const profile = await createProfile({ name: 'Sasuke Uchiha' });

    const response = await request(app).get(`/${profile.id}`);

    expect(response.status).toBe(200);
    expect(response.text).toContain('Sasuke Uchiha');
  });

  test('renders the most recent profile on root path', async () => {
    await seedDefaultProfiles();
    const latestProfile = await createProfile({ name: 'Kakashi Hatake' });

    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Kakashi Hatake');
  });

  test('returns 404 when requesting non-existent profile', async () => {
    const response = await request(app).get('/64b2f2be4127a3c6f5bfb123');

    expect(response.status).toBe(404);
  });
});

describe('User API', () => {
  test('creates a user with just a name', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: 'Commenter' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Commenter',
      id: expect.any(String),
    });
  });

  test('lists users', async () => {
    await createUser('User One');
    await createUser('User Two');

    const response = await request(app).get('/api/users');

    expect(response.status).toBe(200);
    expect(response.body.data.length).toBe(2);
    expect(response.body.data[0]).toHaveProperty('name');
  });
});

describe('Comments API', () => {
  test('creates comment linked to user and profile', async () => {
    const profile = await createProfile();
    const user = await createUser('Commenter');

    const response = await request(app)
      .post('/api/comments')
      .send({
        profileId: profile.id,
        userId: user.id,
        text: 'Great insight!',
        mbti: 'INTJ',
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      text: 'Great insight!',
      mbti: 'INTJ',
      likesCount: 0,
      user: {
        id: user.id,
        name: 'Commenter',
      },
    });
  });

  test('filters comments by MBTI and sorts by newest', async () => {
    const profile = await createProfile();
    const user = await createUser();

    await request(app)
      .post('/api/comments')
      .send({
        profileId: profile.id,
        userId: user.id,
        text: 'I agree',
        mbti: 'INTJ',
      });

    await request(app)
      .post('/api/comments')
      .send({
        profileId: profile.id,
        userId: user.id,
        text: 'Different perspective',
        mbti: 'ENFP',
      });

    const response = await request(app).get(
      `/api/comments?profileId=${profile.id}&mbti=INTJ`
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].mbti).toBe('INTJ');
  });

  test('sorts comments by top likes', async () => {
    const profile = await createProfile();
    const author = await createUser('Author');
    const voter = await createUser('Voter');

    const firstComment = await request(app)
      .post('/api/comments')
      .send({
        profileId: profile.id,
        userId: author.id,
        text: 'First comment',
      });

    const secondComment = await request(app)
      .post('/api/comments')
      .send({
        profileId: profile.id,
        userId: author.id,
        text: 'Second comment',
      });

    await request(app)
      .post(`/api/comments/${firstComment.body.id}/likes`)
      .send({ userId: voter.id });

    const response = await request(app).get(
      `/api/comments?profileId=${profile.id}&sort=top`
    );

    expect(response.status).toBe(200);
    expect(response.body.data[0].id).toBe(firstComment.body.id);
    expect(response.body.data[0].likesCount).toBe(1);
    expect(response.body.data[1].id).toBe(secondComment.body.id);
  });

  test('prevents duplicate likes from the same user and allows unliking', async () => {
    const profile = await createProfile();
    const author = await createUser('Author');
    const voter = await createUser('Voter');

    const commentResponse = await request(app)
      .post('/api/comments')
      .send({
        profileId: profile.id,
        userId: author.id,
        text: 'Vote on me!',
      });

    const commentId = commentResponse.body.id;

    const firstLike = await request(app)
      .post(`/api/comments/${commentId}/likes`)
      .send({ userId: voter.id });

    expect(firstLike.status).toBe(200);
    expect(firstLike.body.likesCount).toBe(1);

    const duplicateLike = await request(app)
      .post(`/api/comments/${commentId}/likes`)
      .send({ userId: voter.id });

    expect(duplicateLike.status).toBe(200);
    expect(duplicateLike.body.likesCount).toBe(1);

    const unlikeResponse = await request(app)
      .delete(`/api/comments/${commentId}/likes`)
      .send({ userId: voter.id });

    expect(unlikeResponse.status).toBe(200);
    expect(unlikeResponse.body.likesCount).toBe(0);
  });

  test('returns validation error when profile id is missing', async () => {
    const user = await createUser();

    const response = await request(app).post('/api/comments').send({
      userId: user.id,
      text: 'Missing profile id',
    });

    expect(response.status).toBe(400);
  });
});

