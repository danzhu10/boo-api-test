const Profile = require('../models/Profile');

const DEFAULT_PROFILES = [
  {
    name: 'A Martinez',
    description: 'Adolph Larrue Martinez III.',
    mbti: 'ISFJ',
    enneagram: '9w3',
    variant: 'sp/so',
    tritype: '725',
    socionics: 'SEE',
    sloan: 'RCOEN',
    psyche: 'FEVL',
    temperaments: 'Phlegmatic',
    image: 'https://soulverse.boo.world/images/1.png',
  },
];

async function seedDefaultProfiles() {
  const count = await Profile.countDocuments();
  if (count === 0) {
    await Profile.create(DEFAULT_PROFILES);
  }
}

module.exports = {
  seedDefaultProfiles,
  DEFAULT_PROFILES,
};

