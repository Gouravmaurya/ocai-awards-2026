const User = require('../models/User');
const AwardCategory = require('../models/AwardCategory');
const Nomination = require('../models/Nomination');

async function seedDatabase({ clear = false } = {}) {
  if (clear) {
    await Promise.all([
      Nomination.deleteMany({}),
      AwardCategory.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const admin = await User.create({
    name: 'OCAI Administrator',
    email: 'admin@ocaiawards.com',
    password: 'Admin@2026',
    mobile: '+91 9800000001',
    role: 'admin',
  });

  const [aarav, meera, rohan] = await User.create([
    {
      name: 'Aarav Kulkarni',
      email: 'aarav.kulkarni@example.com',
      password: 'Password@123',
      mobile: '+91 9820112233',
      role: 'user',
    },
    {
      name: 'Meera Nair',
      email: 'meera.nair@example.com',
      password: 'Password@123',
      mobile: '+91 9845223344',
      role: 'user',
    },
    {
      name: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@example.com',
      password: 'Password@123',
      mobile: '+91 9811334455',
      role: 'user',
    },
  ]);

  const categories = await AwardCategory.create([
    {
      title: 'Emerging Tech Innovator',
      description: 'Honors builders creating practical software, AI, or hardware solutions that solve community or industry bottlenecks.',
      eligibilityCriteria: 'Open to individuals aged 18+ with a working prototype, deployed product, or measurable technical impact in 2025–2026.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Young Changemaker Award',
      description: 'Celebrates school and teen leaders driving environmental, educational, or civic initiatives in their neighborhoods.',
      eligibilityCriteria: 'Open to nominees aged 8–17 years with verifiable community or school initiative outcomes. Guardian consent required.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Creative Arts & Storytelling',
      description: 'Recognizes independent filmmakers, illustrators, writers, and digital creators shaping contemporary culture.',
      eligibilityCriteria: 'Open to all age groups with an original portfolio or published work released within the past 24 months.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Social Impact & Sustainability',
      description: 'Spotlights grassroots founders and volunteers advancing clean energy, healthcare access, or equitable education.',
      eligibilityCriteria: 'Requires documented beneficiary reach or sustainability metrics over at least 6 months of active work.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Women in Leadership',
      description: 'Honors women founders, educators, and executives mentoring teams and building resilient organizations.',
      eligibilityCriteria: 'Open to women leaders with 2+ years of leadership, mentorship, or organizational impact.',
      isActive: true,
      createdBy: admin._id,
    },
    {
      title: 'Legacy Lifetime Contribution (Archive)',
      description: 'Special jury-curated honor for decades-long dedication to public service and mentorship.',
      eligibilityCriteria: 'Minimum 20 years of continuous public or industry contribution. Currently closed for open nominations.',
      isActive: false,
      createdBy: admin._id,
    },
  ]);

  await Nomination.create([
    {
      nominationId: 'OCAI-2026-1001A1',
      submittedBy: aarav._id,
      awardCategory: categories[0]._id,
      nominateFor: 'self',
      nomineeName: 'Aarav Kulkarni',
      ageGroup: '26-40',
      mobile: '+91 9820112233',
      email: 'aarav.kulkarni@example.com',
      socialMediaUrl: 'https://linkedin.com/in/aarav-kulkarni',
      biography: 'Built an offline-first crop diagnostics web app used by 1,400 smallholder farmers across Maharashtra.',
      status: 'Accepted',
      adminRemarks: 'Strong field adoption metrics and verified pilot outcomes.',
    },
    {
      nominationId: 'OCAI-2026-1002B2',
      submittedBy: meera._id,
      awardCategory: categories[1]._id,
      nominateFor: 'someone',
      nomineeName: 'Diya Nair',
      ageGroup: '8-17',
      mobile: '+91 9845223344',
      email: 'diya.nair@example.com',
      socialMediaUrl: 'https://instagram.com/diya.greenschools',
      biography: 'Organized a student-led rainwater harvesting and zero-plastic drive across 12 Kochi public schools.',
      guardian: {
        name: 'Meera Nair',
        relationship: 'Mother',
        mobile: '+91 9845223344',
        email: 'meera.nair@example.com',
      },
      status: 'Pending',
      adminRemarks: '',
    },
    {
      nominationId: 'OCAI-2026-1003C3',
      submittedBy: rohan._id,
      awardCategory: categories[3]._id,
      nominateFor: 'self',
      nomineeName: 'Rohan Deshmukh',
      ageGroup: '18-25',
      mobile: '+91 9811334455',
      email: 'rohan.deshmukh@example.com',
      socialMediaUrl: 'https://x.com/rohandeshmukh',
      biography: 'Co-founded a solar micro-library network providing evening study spaces and STEM kits in rural Wardha.',
      status: 'Rejected',
      adminRemarks: 'Please resubmit with 6-month beneficiary verification report.',
    },
  ]);

  return { admin, users: [aarav, meera, rohan], categories };
}

async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await seedDatabase({ clear: false });
    console.log('Seeded fictional OCAI Awards 2026 sample data.');
  }
}

module.exports = { seedDatabase, seedIfEmpty };
