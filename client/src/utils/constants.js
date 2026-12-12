export const CLUB = {
  name: 'KITC',
  fullName: 'Kasturi IT Club',
  college: 'Kasturi College',
  location: 'Itahari, Nepal',
  tagline: 'Code. Create. Conquer.',
  email: 'kitc@kasturicollege.com',
  phone: '+977 9800000000',
  address: 'Kasturi College, Itahari-6, Sunsari, Nepal',
};

export const EVENT_CATEGORIES = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'competition', label: 'Competition' },
  { value: 'meetup', label: 'Meetup' },
  { value: 'bootcamp', label: 'Bootcamp' },
  { value: 'other', label: 'Other' },
];

export const EVENT_MODES = [
  { value: 'offline', label: 'On campus' },
  { value: 'online', label: 'Online' },
  { value: 'hybrid', label: 'Hybrid' },
];

export const TEAM_STATUSES = [
  { value: 'pending', label: 'Pending review', tone: 'amber' },
  { value: 'approved', label: 'Approved', tone: 'lime' },
  { value: 'rejected', label: 'Rejected', tone: 'red' },
  { value: 'disqualified', label: 'Disqualified', tone: 'red' },
];

export const SUBMISSION_STATUSES = [
  { value: 'draft', label: 'Draft', tone: 'slate' },
  { value: 'submitted', label: 'Submitted', tone: 'brand' },
  { value: 'under_review', label: 'Under review', tone: 'amber' },
  { value: 'scored', label: 'Scored', tone: 'lime' },
  { value: 'disqualified', label: 'Disqualified', tone: 'red' },
];

export const SCORE_CRITERIA = [
  { key: 'innovation', label: 'Innovation', hint: 'Originality and ambition of the idea' },
  { key: 'technical', label: 'Technical depth', hint: 'Engineering quality and difficulty' },
  { key: 'design', label: 'Design & UX', hint: 'Usability, interface and polish' },
  { key: 'impact', label: 'Impact', hint: 'Real problem, real users, real potential' },
  { key: 'presentation', label: 'Presentation', hint: 'Clarity of demo and story' },
];

export const MAX_CRITERION_SCORE = 10;

// The club mark (deer + circuit) in the six brand variants.
export const WING_LOGOS = {
  forest: { src: '/brand/wing-forest.png', label: 'Forest Premium' },
  midnight: { src: '/brand/wing-midnight.png', label: 'Midnight Luxury' },
  royal: { src: '/brand/wing-royal.png', label: 'Royal Tech' },
  crimson: { src: '/brand/wing-crimson.png', label: 'Crimson Premium' },
  teal: { src: '/brand/wing-teal.png', label: 'Modern Teal' },
  mono: { src: '/brand/wing-mono.png', label: 'Monochromatic' },
};

const LOGO_BY_TONE = {
  green: 'forest',
  navy: 'midnight',
  coral: 'crimson',
  crimson: 'crimson',
  violet: 'royal',
  teal: 'teal',
  amber: 'mono',
};

// A wing picks its own mark, falling back to the one that matches its colour.
export const wingLogoKey = (wing) =>
  WING_LOGOS[wing?.logo] ? wing.logo : LOGO_BY_TONE[wing?.tone] || 'forest';

export const wingLogoFor = (wing) => WING_LOGOS[wingLogoKey(wing)].src;

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/team', label: 'Team' },
  { to: '/programs', label: 'Programs' },
  { to: '/hackfest', label: 'Hackfest' },
  { to: '/projects', label: 'Projects' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/contact', label: 'Contact' },
  { to: '/code-of-conduct', label: 'Code of Conduct', group: 'Resources' },
  { to: '/rules-rubric', label: 'Rules & Rubric', group: 'Resources' },
  { to: '/sponsor-packages', label: 'Sponsor Packages', group: 'Resources' },
  { to: '/past-editions', label: 'Past Editions', group: 'Resources' },
  { to: '/team-finder', label: 'Team Finder', group: 'Community' },
  { to: '/member-directory', label: 'Member Directory', group: 'Community' },
];

// Admin sections with the same `group` sit under one wing. DashboardShell turns
// each wing into a collapsible group so the sidebar stays short.
export const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: 'LayoutDashboard' },

  { to: '/admin/hackathon', label: 'Hackathon', icon: 'Trophy', group: 'Hackfest wing' },
  { to: '/admin/teams', label: 'Teams', icon: 'Users', group: 'Hackfest wing' },
  { to: '/admin/submissions', label: 'Submissions', icon: 'FolderKanban', group: 'Hackfest wing' },
  { to: '/admin/judges', label: 'Judges', icon: 'Gavel', group: 'Hackfest wing' },
  { to: '/admin/leaderboard', label: 'Leaderboard', icon: 'BarChart3', group: 'Hackfest wing' },

  { to: '/admin/analytics', label: 'Analytics', icon: 'TrendingUp', group: 'Content wing' },
  { to: '/admin/content', label: 'Site content', icon: 'LayoutPanelTop', group: 'Content wing' },
  { to: '/admin/events', label: 'Events', icon: 'CalendarDays', group: 'Content wing' },
  { to: '/admin/announcements', label: 'Announcements', icon: 'Megaphone', group: 'Content wing' },

  { to: '/admin/users', label: 'Users', icon: 'UserCog', group: 'Community wing' },
  { to: '/admin/messages', label: 'Messages', icon: 'Inbox', group: 'Community wing' },
  { to: '/admin/feedback', label: 'Feedback', icon: 'MessageSquareHeart', group: 'Community wing' },
  { to: '/admin/newsletter', label: 'Newsletter', icon: 'Mail', group: 'Community wing' },

  { to: '/admin/settings', label: 'Site settings', icon: 'Settings', group: 'Site wing' },
];

export const PARTICIPANT_NAV = [
  { to: '/dashboard', label: 'Overview', icon: 'LayoutDashboard' },
  { to: '/dashboard/my-team', label: 'My team', icon: 'Users' },
  { to: '/dashboard/submit', label: 'Submit project', icon: 'Upload' },
];

export const isVisible = (item) => item?.visible !== false;

// Saved items hide when the admin switched them off. Sample data shows only
// when nothing was ever saved for that list.
export const visibleItems = (list, fallback = []) =>
  list?.length ? list.filter(isVisible) : fallback;

export const JUDGE_NAV = [
  { to: '/judge', label: 'Scoring queue', icon: 'Gavel' },
];
