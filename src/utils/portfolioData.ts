export type ProjectCategory = 'All' | 'Hackathon' | 'Engineering' | 'Design';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  role: string;
  summary: string;
  visualType: 'agrova' | 'slides' | 'kinematics' | 'c-study';
  featured?: boolean;
  tools: string[];
  details: string[];
  outcome: string;
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const PROFILE = {
  name: 'Anshika Yadav',
  degree: 'B.Tech — Artificial Intelligence & Robotics',
  university: 'Delhi Skill and Entrepreneurship University (DSEU), Okhla Campus 2',
  graduation: '2026–2030',
  location: 'Delhi, India',
  email: 'ayadav16988@gmail.com',
  githubUrl: 'https://github.com/',
  linkedinUrl: 'https://www.linkedin.com/feed/',
  cvUrl: '/assets/aistudio/Anshika_Yadav_Virtual_Assistant_Social_Media_CV_a9d92a87.pdf',
  availability: 'Open to internships, remote freelance projects, and part-time collaborations',
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'agrova',
    title: 'Agrova — Crop Recovery & Settlement OS',
    category: 'Hackathon',
    year: '2026',
    role: 'Team Contributor · Pitch & Structure',
    summary:
      'Team hackathon concept addressing crop-quality mismatch, connecting growers with recovery buyers, and enabling transparent farmer settlements.',
    visualType: 'agrova',
    featured: true,
    tools: ['Pitch Deck Design', 'Research', 'Visual Storytelling', 'Presentation'],
    details: [
      'Collaborated with a student team to frame crop-quality mismatch as an actionable recovery workflow.',
      'Contributed to pitch-deck structure, visual clarity, and presenting the concept to a broader audience.',
      'Organized project findings to communicate transparent settlement flows and social impact clearly.',
    ],
    outcome:
      'Delivered a structured hackathon concept connecting surplus quality tiers with recovery buyers and clear farmer payouts.',
  },
  {
    id: 'kinematics-study',
    title: '2-Link Inverse Kinematics Study',
    category: 'Engineering',
    year: '2026',
    role: 'Personal Learning Build',
    summary:
      'Interactive planar robotic arm simulation using trigonometry, workspace clamping, and damped motion inside this portfolio.',
    visualType: 'kinematics',
    tools: ['HTML', 'CSS', 'JavaScript (Learning)', 'Git'],
    details: [
      'Applies the law of cosines to solve shoulder and elbow joint angles from live pointer coordinates.',
      'Includes smooth angular interpolation, unreachable boundary clamping, and an autonomous pick-and-place cycle.',
      'Tracked iteratively through feature branches, commits, and pull-request merges.',
    ],
    outcome:
      'Turns textbook geometry into a responsive engineering study you can test directly in the hero viewport.',
  },
  {
    id: 'presentation-practice',
    title: 'Presentation & Design Practice',
    category: 'Design',
    year: '2026',
    role: 'Creator',
    summary:
      'Ongoing visual storytelling practice structuring complex ideas into crisp, audience-friendly slides and layouts.',
    visualType: 'slides',
    tools: ['Canva', 'PowerPoint', 'Information Design', 'Storytelling'],
    details: [
      'Designs clean hierarchy, balanced whitespace, and scannable slide narratives for non-technical audiences.',
      'Translates research notes into concise visual sequences suitable for pitches and team reviews.',
      'Combines communication strengths from virtual assistance work with technical clarity.',
    ],
    outcome:
      'A repeatable workflow for making technical and social-impact concepts effortless to present.',
  },
  {
    id: 'c-logic-studies',
    title: 'C Foundations & Sorting Visualizer',
    category: 'Engineering',
    year: '2026',
    role: 'First-Year Coursework',
    summary:
      'Animated visualization of foundational C array traversal and swap logic built while practicing loops, conditionals, and functions.',
    visualType: 'c-study',
    tools: ['C', 'HTML', 'CSS', 'GitHub'],
    details: [
      'Reinforces loop invariants, array indexing, and comparison swaps through step-by-step visual state.',
      'Organized into small focused practice files managed with Git commits and repository history.',
      'Serves as a bridge between first-year C fundamentals and interactive web visualization.',
    ],
    outcome:
      'Strengthened intuition for how low-level control flow executes across data structures.',
  },
];

export const TECHNICAL_SKILLS = [
  { name: 'HTML', level: 'Hands-on' },
  { name: 'CSS', level: 'Hands-on' },
  { name: 'C Programming', level: 'Foundations' },
  { name: 'JavaScript', level: 'Currently Learning' },
];

export const GIT_COMPETENCIES = [
  {
    title: 'Git — Version Control',
    detail: 'Tracking snapshots cleanly across local coding sessions and learning exercises.',
  },
  {
    title: 'GitHub — Repository Management',
    detail: 'Creating, organizing, and maintaining clean repositories with structured READMEs.',
  },
  {
    title: 'Branching & Merging',
    detail: 'Isolating new layouts and experiments on feature branches before integrating safely.',
  },
  {
    title: 'Commit & Push Operations',
    detail: 'Writing meaningful commit history and syncing local changes with remote origins.',
  },
  {
    title: 'Pull Requests & Collaboration',
    detail: 'Reviewing diffs, communicating updates clearly, and collaborating with team members.',
  },
  {
    title: 'Code Tracking & History',
    detail: 'Inspecting prior states, comparing edits, and keeping projects easy to trace.',
  },
];

export const COMPLEMENTARY_TOOLS = [
  'Canva & PowerPoint',
  'Google Sheets & Microsoft Excel',
  'Research & Organization',
  'Fluent English Communication',
  'AI Tools for Drafting & Workflows',
];

export const FILTER_CATEGORIES: ProjectCategory[] = ['All', 'Hackathon', 'Engineering', 'Design'];

export function filterProjects(projects: ProjectItem[], category: ProjectCategory): ProjectItem[] {
  if (category === 'All') return projects;
  return projects.filter((p) => p.category === category);
}

export function validateContactForm(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < 2) {
    errors.name = 'Name should be at least 2 characters.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    errors.message = 'Please add a brief note about your opportunity or question.';
  } else if (message.length < 10) {
    errors.message = 'Message should be at least 10 characters.';
  }

  return errors;
}

export function buildMailtoHref(input: ContactInput): string {
  const subject = encodeURIComponent(`Portfolio Inquiry from ${input.name.trim()}`);
  const body = encodeURIComponent(
    `${input.message.trim()}\n\n— ${input.name.trim()}\n${input.email.trim()}`
  );
  return `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
}
