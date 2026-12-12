import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { query, closeDB, getPool } from '../config/db.js';
import { toSqlDateTime } from '../utils/helpers.js';

const daysFromNow = (days, hour = 10) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour, 0, 0, 0);
  return toSqlDateTime(d);
};

const hash = (password) => bcrypt.hash(password, 12);

// Demo photos from Unsplash, so a fresh database shows a complete site.
// Admins can replace any of them from the panel.
const photo = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const DEMO = {
  wings: [
    photo('1540575467063-178a50c2df87'),
    photo('1552664730-d307ca884978'),
    photo('1517694712202-14dd9538aa97'),
    photo('1531482615713-2afd69097998'),
  ],
  moments: [
    photo('1517048676732-d65bc937f952'),
    photo('1498050108023-c5249f4df085'),
    photo('1519389950473-47ba0277781c'),
  ],
  projects: [
    photo('1516321318423-f06f85e504b3'),
    photo('1503676260728-1c00da094a0b'),
    photo('1531403009284-440f080d1e12'),
    photo('1573164713988-8665fc963095'),
    photo('1522071820081-009f0129c71c'),
    photo('1498050108023-c5249f4df085'),
  ],
  events: [
    photo('1540575467063-178a50c2df87'),
    photo('1504384308090-c894fdcc538d'),
    photo('1517694712202-14dd9538aa97'),
    photo('1523240795612-9a054b0db644'),
    photo('1552664730-d307ca884978'),
  ],
  people: [
    photo('1500648767791-00dcc994a43e', 400),
    photo('1494790108377-be9c29b29330', 400),
    photo('1507003211169-0a1dd7228f2d', 400),
    photo('1438761681033-6461ffad8d80', 400),
    photo('1506794778202-cad84cf45f1d', 400),
    photo('1544005313-94ddf0286df2', 400),
  ],
};

const TABLES = [
  'scores', 'judges', 'submissions', 'team_members', 'teams', 'announcements',
  'contacts', 'events', 'hackathons', 'settings', 'users',
];

const clear = async () => {
  await query('SET FOREIGN_KEY_CHECKS = 0');
  for (const table of TABLES) {
    await query(`TRUNCATE TABLE \`${table}\``);
  }
  await query('SET FOREIGN_KEY_CHECKS = 1');
};

const run = async () => {
  await getPool().query('SELECT 1');
  console.log('[seed] clearing existing rows…');
  await clear();

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@kitc.local';
  const adminHash = await hash(adminPassword);

  const [adminResult] = await getPool().execute(
    'INSERT INTO users (name, email, password_hash, role, college) VALUES (?,?,?,?,?)',
    [process.env.SEED_ADMIN_NAME || 'KITC Admin', adminEmail, adminHash, 'admin', 'Kasturi College']
  );
  const adminId = adminResult.insertId;
  console.log(`[seed] admin: ${adminEmail} / ${adminPassword}`);

  const judgeSeed = [
    { name: 'Sujata Karki', email: 'sujata.judge@kitc.local', org: 'Nepal Tech Collective', expertise: 'Product design, UX research' },
    { name: 'Bikash Shrestha', email: 'bikash.judge@kitc.local', org: 'CloudWorks Asia', expertise: 'Backend engineering, cloud architecture' },
    { name: 'Anisha Rai', email: 'anisha.judge@kitc.local', org: 'Kathmandu AI Lab', expertise: 'Machine learning, data products' },
  ];

  const participantSeed = [
    { name: 'Aayush Tamang', email: 'aayush@student.local' },
    { name: 'Priya Limbu', email: 'priya@student.local' },
    { name: 'Saugat Adhikari', email: 'saugat@student.local' },
    { name: 'Nirjala Khadka', email: 'nirjala@student.local' },
    { name: 'Rohan Dahal', email: 'rohan@student.local' },
    { name: 'Sneha Bhattarai', email: 'sneha@student.local' },
    { name: 'Kiran Chaudhary', email: 'kiran@student.local' },
    { name: 'Manisha Gurung', email: 'manisha@student.local' },
    { name: 'Dipesh Basnet', email: 'dipesh@student.local' },
    { name: 'Ritika Shrestha', email: 'ritika@student.local' },
    { name: 'Amit Yadav', email: 'amit@student.local' },
    { name: 'Pooja Magar', email: 'pooja@student.local' },
  ];

  const participantHash = await hash('Student@123');
  const participantIds = {};
  for (const person of participantSeed) {
    const [res] = await getPool().execute(
      'INSERT INTO users (name, email, password_hash, role, college) VALUES (?,?,?,?,?)',
      [person.name, person.email, participantHash, 'participant', 'Kasturi College, Itahari']
    );
    participantIds[person.email] = res.insertId;
  }

  await query(
    `INSERT INTO settings
      (id, club_name, tagline, about, mission, email, phone, address, socials, stats, hero_image,
       hero_title, hero_subtitle, achievers, moments, wings, team, projects)
     VALUES (1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      'KITC — Kasturi IT Club',
      'Code. Create. Conquer.',
      `KITC is the student-led IT club of Kasturi College, Itahari. We build the bridge between classroom theory and real-world technology — through hackathons, hands-on workshops, open-source sprints and peer mentorship.

Since our founding the club has grown into one of the most active tech communities in eastern Nepal, welcoming students from every faculty who are curious about code, design, data and everything in between.`,
      'To make world-class technology skills accessible to every student in Itahari — and to turn curiosity into shipped products.',
      'kitc@kasturicollege.com',
      '+977 9800000000',
      'Kasturi College, Itahari-6, Sunsari, Nepal',
      JSON.stringify({
        facebook: 'https://facebook.com/kitc.kasturi',
        instagram: 'https://instagram.com/kitc.kasturi',
        github: 'https://github.com/kitc-kasturi',
        linkedin: 'https://linkedin.com/company/kitc-kasturi',
        youtube: 'https://youtube.com/@kitc-kasturi',
      }),
      JSON.stringify([
        { label: 'Active members', value: '180+' },
        { label: 'Events hosted', value: '40+' },
        { label: 'Hackathon editions', value: '3' },
        { label: 'Projects shipped', value: '65+' },
      ]),
      '/brand/hero-campus.jpg',
      'The student tech community of Kasturi College.',
      'KITC is where students in Itahari learn to build — through hands-on programs, peer mentorship and the biggest student hackathon in eastern Nepal.',
      JSON.stringify([
        {
          name: 'Aayush Tamang',
          program: 'BSc CSIT · 4th semester',
          achievement: 'Winner — KITC Hackfest 2025 with Team ByteForge',
          year: '2025',
          photo_url: DEMO.people[0],
        },
        {
          name: 'Sneha Rai',
          program: 'BBA · 2nd year',
          achievement: 'Built "Padhai" — a Nepali exam-prep app used by 900+ students',
          year: '2025',
          photo_url: DEMO.people[1],
        },
        {
          name: 'Rohan Karki',
          program: 'BCA · 6th semester',
          achievement: 'Selected for the Nepal Tech Collective student fellowship',
          year: '2024',
          photo_url: DEMO.people[2],
        },
      ]),
      JSON.stringify([
        {
          title: 'KITC Hackfest 2025',
          caption: '36 hours, 42 teams and one very crowded lab.',
          image_url: DEMO.moments[0],
          date: 'Nov 2025',
        },
        {
          title: 'React bootcamp',
          caption: 'Four weekends of building, shipping and code review.',
          image_url: DEMO.moments[1],
          date: 'Aug 2025',
        },
        {
          title: 'Open source sprint',
          caption: 'First pull requests merged by first-year students.',
          image_url: DEMO.moments[2],
          date: 'Jun 2025',
        },
      ]),
      JSON.stringify([
        {
          name: 'KITC Hackfest',
          label: 'Flagship hackathon',
          description:
            '36 hours, teams of four, mentors on the floor and real prize money. The biggest student hackathon in eastern Nepal.',
          href: '/hackfest',
          tone: 'crimson',
          logo: 'crimson',
          image_url: DEMO.wings[0],
        },
        {
          name: 'KITC Graphic Design Jam',
          label: 'Design sprint',
          description:
            'A one-day jam for branding, UI and poster design — teams get a brief in the morning and pitch to working designers at dusk.',
          href: '/events',
          tone: 'navy',
          logo: 'midnight',
          image_url: DEMO.wings[1],
        },
        {
          name: 'KITC Code Sprint',
          label: 'Coding contest',
          description:
            'Timed problem sets, a live leaderboard and questions set by seniors who have been through the same interviews.',
          href: '/events',
          tone: 'green',
          logo: 'forest',
          image_url: DEMO.wings[2],
        },
        {
          name: 'KITC Build Bootcamp',
          label: 'Workshop series',
          description:
            'Four weekends of hands-on web, data and AI workshops. You leave with a project you can show, not just notes.',
          href: '/programs',
          tone: 'violet',
          logo: 'royal',
          image_url: DEMO.wings[3],
        },
      ]),
      JSON.stringify([
        {
          name: 'Aayush Tamang',
          role: 'President',
          department: 'BSc CSIT · 4th semester',
          bio: 'Leads the club, hosts Hackfest and still reviews pull requests at midnight.',
          photo_url: DEMO.people[0],
          instagram: '',
          github: '',
          linkedin: '',
        },
        {
          name: 'Prakriti Shrestha',
          role: 'Vice president',
          department: 'BSc CSIT · 4th semester',
          bio: 'Keeps programs running with campuses across Sunsari.',
          photo_url: DEMO.people[1],
          instagram: '',
          github: '',
          linkedin: '',
        },
        {
          name: 'Rohan Karki',
          role: 'Technical lead',
          department: 'BCA · 6th semester',
          bio: 'Runs the build nights and keeps the club GitHub alive.',
          photo_url: DEMO.people[2],
          instagram: '',
          github: '',
          linkedin: '',
        },
        {
          name: 'Sneha Rai',
          role: 'Design lead',
          department: 'BBA · 2nd year',
          bio: 'Turns briefs into posters, decks and interfaces the rest of campus copies.',
          photo_url: DEMO.people[3],
          instagram: '',
          github: '',
          linkedin: '',
        },
        {
          name: 'Sujal Limbu',
          role: 'Events lead',
          department: 'BCA · 4th semester',
          bio: 'Plans the calendar, the logistics and the food that keeps teams awake.',
          photo_url: DEMO.people[4],
          instagram: '',
          github: '',
          linkedin: '',
        },
        {
          name: 'Anjali Gurung',
          role: 'Outreach & media',
          department: 'BBS · 3rd year',
          bio: 'Runs the club socials and brings sponsors to the table.',
          photo_url: DEMO.people[5],
          instagram: '',
          github: '',
          linkedin: '',
        },
      ]),
      JSON.stringify([
        {
          title: 'Padhai',
          summary: 'Nepali exam-prep app used by 900+ students across Sunsari.',
          description:
            'Offline-first practice sets, past papers and a streak system for +2 and bachelor students — built by two club members in their second semester.',
          team: 'Sneha Rai · Aayush Tamang',
          year: '2025',
          stack: ['React Native', 'Firebase'],
          repo_url: '',
          demo_url: '',
          cover_url: DEMO.projects[0],
        },
        {
          title: 'Itahari Waste Map',
          summary: 'A civic reporting map for uncollected waste, built in 36 hours.',
          description:
            'Residents pin a location, attach a photo and the ward office gets a grouped pickup list. Winner of KITC Hackfest 2025 with Team ByteForge.',
          team: 'Team ByteForge',
          year: '2025',
          stack: ['React', 'Node.js', 'MySQL', 'Leaflet'],
          repo_url: '',
          demo_url: '',
          cover_url: DEMO.projects[1],
        },
        {
          title: 'KITC Club Portal',
          summary: 'The site you are on: content, team registration, judging and a live leaderboard.',
          description:
            'A MySQL-backed portal the club runs itself — every section on the public site is editable from the admin dashboard, and the hackathon scores roll up into a public leaderboard.',
          team: 'KITC Tech',
          year: '2026',
          stack: ['React', 'Express', 'MySQL', 'JWT'],
          repo_url: '',
          demo_url: '',
          cover_url: DEMO.projects[2],
        },
        {
          title: 'Bazar Bhav',
          summary: 'Daily vegetable prices from the Itahari market, in Nepali.',
          description:
            'A small Android app that lets vendors post a morning price list and shoppers compare before leaving home.',
          team: 'Rohan Karki',
          year: '2024',
          stack: ['Flutter', 'Dart', 'Firebase'],
          repo_url: '',
          demo_url: '',
          cover_url: DEMO.projects[3],
        },
        {
          title: 'CodeSathi',
          summary: 'A peer review bot that comments on first-year pull requests.',
          description:
            'Built during an open-source sprint so juniors get feedback within minutes instead of waiting for a senior to be free.',
          team: 'KITC Open Source',
          year: '2025',
          stack: ['Node.js', 'GitHub API'],
          repo_url: '',
          demo_url: '',
          cover_url: DEMO.projects[4],
        },
        {
          title: 'BusKit',
          summary: 'Live tracking for the college bus routes.',
          description:
            'Drivers share their position and students see which bus is closest — a second-semester experiment that ran for a full semester.',
          team: 'Sujal Limbu',
          year: '2024',
          stack: ['React', 'Socket.IO', 'Node.js'],
          repo_url: '',
          demo_url: '',
          cover_url: DEMO.projects[5],
        },
      ]),
    ]
  );

  const hackathonResult = await query(
    `INSERT INTO hackathons
      (name, slug, tagline, description, theme, edition, year, start_at, end_at,
       registration_opens_at, registration_deadline, submission_deadline, venue, mode,
       prize_pool, prizes, timeline, tracks, rules, faqs, sponsors, min_team_size, max_team_size,
       registration_fee, registration_open, status, contact_email, contact_phone)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      'KITC Hackfest',
      'kitc-hackfest',
      '36 hours. One campus. A generation of builders.',
      `KITC Hackfest is the flagship hackathon of Kasturi IT Club — a 36-hour build sprint where students from Itahari and across Province 1 turn ideas into working products.

Bring a team, pick a track, and spend two days building with mentors from Nepal's tech industry on site. Every team gets a table, power, internet, meals and a mentor. Registration is free for Kasturi College students and NPR 500 per team for external participants.`,
      'Build for Bharatpur-scale problems: education, mobility, agriculture and civic life in eastern Nepal',
      '3rd Edition',
      2026,
      daysFromNow(18, 9),
      daysFromNow(19, 21),
      daysFromNow(-14, 9),
      daysFromNow(11, 23),
      daysFromNow(19, 6),
      'Kasturi College Auditorium, Itahari-6, Sunsari',
      'offline',
      'NPR 1,50,000',
      JSON.stringify([
        { place: '1st Place', title: 'Hackfest Champion', reward: 'NPR 75,000', perks: ['Winner trophy', 'Cloud credits', 'Fast-track internship interviews'] },
        { place: '2nd Place', title: 'Runner Up', reward: 'NPR 45,000', perks: ['Certificate', 'Dev toolkit licences'] },
        { place: '3rd Place', title: 'Second Runner Up', reward: 'NPR 20,000', perks: ['Certificate', 'Mentor network access'] },
        { place: 'Special', title: 'Best Freshman Team', reward: 'NPR 10,000', perks: ['Rising Star certificate'] },
      ]),
      JSON.stringify([
        { title: 'Registration opens', description: 'Team registration is live on this site.', date: daysFromNow(-14, 9), status: 'done' },
        { title: 'Registration closes', description: 'Final date to submit your team and members.', date: daysFromNow(11, 23), status: 'active' },
        { title: 'Idea submission', description: 'Upload your deck and problem statement.', date: daysFromNow(15, 18), status: 'upcoming' },
        { title: 'Hacking begins', description: 'Opening ceremony, track briefing and mentor allocation.', date: daysFromNow(18, 9), status: 'upcoming' },
        { title: 'Final submission', description: 'Push your repository, demo video and screenshots.', date: daysFromNow(19, 6), status: 'upcoming' },
        { title: 'Demo day & awards', description: 'Six-minute demos, judging and the closing ceremony.', date: daysFromNow(19, 17), status: 'upcoming' },
      ]),
      JSON.stringify([
        { name: 'Civic & Community Tech', description: 'Tools for local government, waste management, public health and community organising.' },
        { name: 'EdTech for Nepal', description: 'Learning tools built for Nepali classrooms, low-bandwidth areas and multilingual learners.' },
        { name: 'AgriTech & Climate', description: 'Supporting farmers, supply chains and climate resilience in the eastern hills and Terai.' },
        { name: 'Open Innovation', description: 'Anything else brilliant — AI, fintech, accessibility, developer tooling or hardware.' },
      ]),
      JSON.stringify([
        'Teams must have 2 to 4 members. Every member must be currently enrolled in a college or +2 programme.',
        'All code must be written during the hackathon. Boilerplates, libraries and open-source packages are allowed.',
        'One team may submit only one project, and one project may be entered in only one track.',
        'Teams must keep their repository public or share access with judges before the final submission.',
        'Plagiarism or reuse of a previously submitted project leads to immediate disqualification.',
        'Be respectful: harassment, discrimination or sabotage of another team is grounds for removal.',
        'Judges decisions are final. Scores are evaluated on innovation, technical depth, design, impact and presentation.',
      ]),
      JSON.stringify([
        { question: 'Do I need a team to register?', answer: 'You can register solo only if a teammate joins before the registration deadline — teams must have 2 to 4 members by then. Share your invite code with classmates to fill your roster.' },
        { question: 'Is there a registration fee?', answer: 'Registration is free for Kasturi College students. External teams pay NPR 500 per team, collected at the registration desk.' },
        { question: 'What should we bring?', answer: 'Laptops, chargers, student ID cards, a water bottle and a sleeping bag if you plan to stay overnight. We provide internet, power strips, meals and snacks.' },
        { question: 'Can beginners participate?', answer: 'Absolutely. There is a dedicated Best Freshman Team award, plus beginner workshops and mentors on the floor for the first six hours.' },
        { question: 'How are projects judged?', answer: 'Each project is scored out of 50 across five criteria — innovation, technical depth, design, impact and presentation — by three independent judges. The average decides the leaderboard.' },
      ]),
      JSON.stringify([
        { name: 'Kasturi College', tier: 'title', logo_url: '', url: 'https://kasturicollege.com' },
        { name: 'Nepal Tech Collective', tier: 'platinum', logo_url: '', url: '' },
        { name: 'CloudWorks Asia', tier: 'gold', logo_url: '', url: '' },
        { name: 'Itahari Chamber of Commerce', tier: 'partner', logo_url: '', url: '' },
      ]),
      2, 4, 0, 1, 'live', 'hackfest@kasturicollege.com', '+977 9800000000',
    ]
  );
  const hackathonId = hackathonResult.insertId;

  const judgeIds = [];
  for (const judge of judgeSeed) {
    const [userRes] = await getPool().execute(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)',
      [judge.name, judge.email, await hash('Judge@123'), 'judge']
    );
    const [judgeRes] = await getPool().execute(
      'INSERT INTO judges (user_id, hackathon_id, expertise, bio, organization) VALUES (?,?,?,?,?)',
      [userRes.insertId, hackathonId, judge.expertise, `${judge.name} is a mentor and industry reviewer for KITC Hackfest.`, judge.org]
    );
    judgeIds.push(judgeRes.insertId);
  }
  console.log('[seed] judges: judge emails use password Judge@123');

  const eventSeed = [
    {
      title: 'React & Tailwind Bootcamp',
      summary: 'Two evenings of hands-on frontend building — from components to deployment.',
      category: 'bootcamp',
      start: daysFromNow(6, 15),
      end: daysFromNow(6, 18),
      venue: 'Kasturi College Computer Lab 2',
      mode: 'offline',
      featured: 1,
      cover: DEMO.events[0],
      tags: ['React', 'TailwindCSS', 'Frontend'],
    },
    {
      title: 'Intro to AI Prompt Engineering',
      summary: 'A practical seminar on using LLMs to study smarter and prototype faster.',
      category: 'seminar',
      start: daysFromNow(9, 13),
      end: daysFromNow(9, 15),
      venue: 'Seminar Hall, Kasturi College',
      mode: 'offline',
      featured: 1,
      cover: DEMO.events[1],
      tags: ['AI', 'LLM', 'Productivity'],
    },
    {
      title: 'Open Source Sprint: Hacktoberfest Edition',
      summary: 'Ship your first pull request with mentors reviewing live.',
      category: 'workshop',
      start: daysFromNow(21, 10),
      end: daysFromNow(21, 16),
      venue: 'Online — Discord',
      mode: 'online',
      featured: 0,
      cover: DEMO.events[2],
      tags: ['Git', 'Open Source', 'Community'],
    },
    {
      title: 'UI/UX Design Jam',
      summary: 'A one-day design sprint: research, wireframe, prototype, present.',
      category: 'competition',
      start: daysFromNow(-10, 10),
      end: daysFromNow(-10, 17),
      venue: 'Kasturi College Art Room',
      mode: 'offline',
      featured: 0,
      cover: DEMO.events[3],
      tags: ['Design', 'Figma', 'UX'],
    },
    {
      title: 'Code & Chai Meetup',
      summary: 'Monthly community meetup — lightning talks, demos and chai.',
      category: 'meetup',
      start: daysFromNow(28, 16),
      end: daysFromNow(28, 18),
      venue: 'Cafe Itahari Central',
      mode: 'offline',
      featured: 0,
      cover: DEMO.events[4],
      tags: ['Community', 'Networking'],
    },
  ];

  for (const [index, event] of eventSeed.entries()) {
    const slug = event.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    await query(
      `INSERT INTO events (title, slug, summary, description, category, cover_url, start_at, end_at, venue, mode,
        registration_url, capacity, status, is_featured, tags, created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        event.title,
        slug,
        event.summary,
        `${event.summary}\n\nThis session is organised by KITC — Kasturi IT Club and is open to all students of Kasturi College and neighbouring campuses. Bring a laptop if you have one; lab machines are available for those who do not.\n\nWhat you will walk away with:\n\n- A working project you can show in your portfolio\n- Notes and starter templates from the mentors\n- A certificate of participation\n\nSeats are limited, so reserve early. Members get priority registration.`,
        event.category,
        event.cover,
        event.start,
        event.end,
        event.venue,
        event.mode,
        '',
        index === 2 ? 200 : 60,
        'published',
        event.featured,
        JSON.stringify(event.tags),
        adminId,
      ]
    );
  }

  const teamSeed = [
    {
      name: 'Team Himalayan',
      track: 'Civic & Community Tech',
      leader: 'aayush@student.local',
      status: 'approved',
      members: ['priya@student.local', 'saugat@student.local'],
      project: {
        project_name: 'Sahaj Nagar',
        tagline: 'Report civic issues in Itahari in three taps.',
        description:
          'Sahaj Nagar lets residents photograph potholes, broken streetlights and blocked drains, pin them on a ward map, and follow the ticket until it is fixed. Ward offices get a prioritised queue with SLA timers.',
        problem:
          'Citizens have no reliable channel to report local infrastructure issues, and ward offices cannot track them.',
        stack: ['React', 'Node.js', 'MySQL', 'Leaflet'],
        repo: 'https://github.com/kitc-kasturi/sahaj-nagar',
      },
    },
    {
      name: 'Code Chautari',
      track: 'EdTech for Nepal',
      leader: 'nirjala@student.local',
      status: 'approved',
      members: ['rohan@student.local', 'sneha@student.local'],
      project: {
        project_name: 'PadhAI',
        tagline: 'A Nepali-first study companion for +2 science students.',
        description:
          'PadhAI turns textbook chapters into short quizzes, explains wrong answers in Nepali, and works offline by caching summaries on the device. Teachers get a class dashboard of weak topics.',
        problem: 'Students in low-connectivity areas lack practice material aligned to the NEB syllabus.',
        stack: ['React', 'FastAPI', 'SQLite', 'LLM'],
        repo: 'https://github.com/kitc-kasturi/padhai',
      },
    },
    {
      name: 'Terai Innovators',
      track: 'AgriTech & Climate',
      leader: 'kiran@student.local',
      status: 'approved',
      members: ['manisha@student.local', 'dipesh@student.local'],
      project: {
        project_name: 'Kheti Buddy',
        tagline: 'Soil, weather and market prices in one SMS.',
        description:
          'Kheti Buddy collects soil moisture readings from a cheap ESP32 probe and sends actionable SMS advice to farmers without smartphones, including mandi prices from the nearest collection centre.',
        problem: 'Farmers in Sunsari over-irrigate and sell at the wrong time because they lack local data.',
        stack: ['Arduino', 'Node.js', 'MySQL', 'Twilio'],
        repo: 'https://github.com/kitc-kasturi/kheti-buddy',
      },
    },
    {
      name: 'Debug Dynasty',
      track: 'Open Innovation',
      leader: 'ritika@student.local',
      status: 'pending',
      members: ['amit@student.local', 'pooja@student.local'],
      project: null,
    },
  ];

  for (const [index, seed] of teamSeed.entries()) {
    const leaderId = participantIds[seed.leader];
    const [teamRes] = await getPool().execute(
      `INSERT INTO teams (name, hackathon_id, track, leader_id, invite_code, status)
       VALUES (?,?,?,?,?,?)`,
      [seed.name, hackathonId, seed.track, leaderId, `KITC${1000 + index}`, seed.status]
    );
    const teamId = teamRes.insertId;

    const leaderEmail = seed.leader;
    const leaderName = participantSeed.find((p) => p.email === leaderEmail).name;
    await query(
      'INSERT INTO team_members (team_id, user_id, name, email, college, is_leader) VALUES (?,?,?,?,?,1)',
      [teamId, leaderId, leaderName, leaderEmail, 'Kasturi College, Itahari']
    );

    for (const email of seed.members) {
      const person = participantSeed.find((p) => p.email === email);
      await query(
        'INSERT INTO team_members (team_id, user_id, name, email, college) VALUES (?,?,?,?,?)',
        [teamId, participantIds[email], person.name, email, 'Kasturi College, Itahari']
      );
    }

    if (!seed.project) continue;

    const [subRes] = await getPool().execute(
      `INSERT INTO submissions
        (team_id, hackathon_id, submitted_by, project_name, tagline, description, problem_statement,
         tech_stack, repo_url, demo_url, status, submitted_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        teamId,
        hackathonId,
        leaderId,
        seed.project.project_name,
        seed.project.tagline,
        seed.project.description,
        seed.project.problem,
        JSON.stringify(seed.project.stack),
        seed.project.repo,
        `https://${seed.project.project_name.toLowerCase().replace(/[^a-z0-9]/g, '')}.kitc.dev`,
        'scored',
        new Date(),
      ]
    );

    const scoreSets = [
      [9, 8, 9, 9, 8],
      [8, 9, 8, 8, 8],
      [8, 8, 9, 9, 9],
    ];
    for (const [jIndex, judgeId] of judgeIds.entries()) {
      const [innovation, technical, design, impact, presentation] = scoreSets[(index + jIndex) % 3];
      const total = innovation + technical + design + impact + presentation;
      await query(
        `INSERT INTO scores (submission_id, judge_id, hackathon_id, innovation, technical, design, impact, presentation, total, feedback)
         VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [subRes.insertId, judgeId, hackathonId, innovation, technical, design, impact, presentation, total,
          'Strong concept and clear demo. Polish the error states before the final pitch.']
      );
    }

    await query(
      `UPDATE submissions SET average_score = (
         SELECT ROUND(AVG(total), 2) FROM scores WHERE submission_id = ?
       ) WHERE id = ?`,
      [subRes.insertId, subRes.insertId]
    );
  }

  await query(
    `INSERT INTO announcements (title, body, category, hackathon_id, is_pinned, author_id)
     VALUES (?,?,?,?,1,?)`,
    [
      'Registration closes in 11 days',
      'Team registration for KITC Hackfest closes at 11:59 PM on the deadline date. Make sure every member is added to your roster and your track is selected — we cannot change tracks after the close.',
      'deadline',
      hackathonId,
      adminId,
    ]
  );
  await query(
    `INSERT INTO announcements (title, body, category, hackathon_id, is_pinned, author_id)
     VALUES (?,?,?,?,0,?)`,
    [
      'Mentor lineup announced',
      'Three industry judges and six on-floor mentors from CloudWorks Asia, Nepal Tech Collective and Kathmandu AI Lab will be with us for the full 36 hours. Bring your blockers to the mentor desk.',
      'hackathon',
      hackathonId,
      adminId,
    ]
  );
  await query(
    `INSERT INTO announcements (title, body, category, is_pinned, author_id)
     VALUES (?,?,?,0,?)`,
    [
      'React & Tailwind Bootcamp seats open',
      'Our two-evening frontend bootcamp is open for registration. Free for KITC members, NPR 200 for guests. Bring a laptop with Node.js installed.',
      'event',
      adminId,
    ]
  );

  await query(
    'INSERT INTO contacts (name, email, subject, message, status) VALUES (?,?,?,?,?)',
    [
      'Sarita Poudel',
      'sarita@example.com',
      'Can my +2 team join Hackfest?',
      'Hello, I am a grade 12 student from Dharan. Two of my friends and I would like to join the hackathon. Are +2 students eligible, and do we need a college letter?',
      'new',
    ]
  );

  console.log('[seed] demo participants password: Student@123');
  console.log('[seed] done ✅');
};

/** Loads the demo content. Used by the CLI and by the first SQLite boot. */
export const seedDatabase = async () => {
  await run();
};

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  seedDatabase()
    .then(() => closeDB())
    .catch(async (err) => {
      console.error('[seed] failed:', err);
      await closeDB().catch(() => {});
      process.exit(1);
    });
}
