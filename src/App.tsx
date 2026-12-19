import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { GitWorkflowLab } from './components/GitWorkflowLab';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ProjectVisual } from './components/ProjectVisual';
import { Reveal } from './components/Reveal';
import { RobotArmCanvas } from './components/RobotArmCanvas';
import {
  COMPLEMENTARY_TOOLS,
  FILTER_CATEGORIES,
  GIT_COMPETENCIES,
  PROFILE,
  PROJECTS,
  TECHNICAL_SKILLS,
  filterProjects,
  type ProjectCategory,
  type ProjectItem,
} from './utils/portfolioData';

const MARQUEE_ITEMS = [
  'Artificial Intelligence & Robotics',
  'HTML & CSS',
  'C Programming',
  'JavaScript (Learning)',
  'Git & GitHub Workflows',
  'Visual Storytelling',
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleProjects = filterProjects(PROJECTS, activeCategory);

  return (
    <div id="top" className="min-h-screen bg-[#F7F7F5] text-[#111214]">
      <Navbar />

      <main>
        {/* Split-Screen Animated Robotics Hero */}
        <section id="about" className="mx-auto max-w-6xl px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-16">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="animate-hero-enter flex flex-col justify-center space-y-6 lg:col-span-5">
              <p className="text-sm font-medium text-[#52555C]">
                B.Tech AI &amp; Robotics <span aria-hidden="true">·</span> DSEU, Delhi{' '}
                <span aria-hidden="true">·</span> First Year
              </p>

              <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.65rem)] leading-[1.06] font-semibold tracking-tight text-[#111214] text-balance">
                Engineering motion, code, and clear ideas.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#52555C]">
                I&apos;m Anshika Yadav, building foundations in HTML, CSS, C, JavaScript, and
                collaborative Git workflows—paired with visual storytelling honed through hackathon
                teamwork and presentation design.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  Explore work
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#workflow"
                  className="inline-flex items-center gap-1.5 px-2 py-2.5 text-sm font-medium text-[#111214] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#2563EB] hover:decoration-[#2563EB] whitespace-nowrap shrink-0"
                >
                  Try Git lab
                </a>
              </div>
            </div>

            <div className="animate-hero-enter lg:col-span-7" style={{ animationDelay: '90ms' }}>
              <RobotArmCanvas />
            </div>
          </div>

          {/* Full-width summary strip beneath the hero split */}
          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-[#E2E4E8] pt-8 sm:grid-cols-4 sm:gap-8">
            <div>
              <dt className="text-xs font-medium text-[#52555C]">Program</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#111214] tabular-nums">
                2026–2030
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#52555C]">Core Languages</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#111214]">
                HTML · CSS · C · JS
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#52555C]">Version Control</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#111214]">
                Git &amp; GitHub
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#52555C]">Base</dt>
              <dd className="mt-1 font-display text-lg font-semibold text-[#111214]">
                {PROFILE.location}
              </dd>
            </div>
          </dl>
        </section>

        {/* Kinetic Marquee Section Divider */}
        <div
          aria-hidden="true"
          className="marquee-wrapper overflow-hidden border-y border-[#E2E4E8] bg-white py-4"
        >
          <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="flex items-center gap-8 font-display text-sm font-medium text-[#52555C]"
              >
                <span>{item}</span>
                <span className="text-[#2563EB]">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* Selected Work Bento Grid */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#52555C]">01. Selected Work</p>
                <h2
                  id="projects-heading"
                  className="font-display text-3xl font-semibold tracking-tight text-[#111214] sm:text-4xl"
                >
                  Projects, studies &amp; coursework
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EAECE8] p-1"
              >
                {FILTER_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white text-[#111214] shadow-xs'
                          : 'text-[#52555C] hover:text-[#111214]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <p className="mt-4 text-xs text-[#52555C]" aria-live="polite">
            Showing <span className="font-mono tabular-nums">{visibleProjects.length}</span>{' '}
            {visibleProjects.length === 1 ? 'entry' : 'entries'}
            {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
          </p>

          <div
            data-testid="projects-grid"
            className="mt-6 grid gap-6 md:grid-cols-2"
          >
            {visibleProjects.map((project, index) => {
              const spanClass =
                project.featured && activeCategory === 'All' ? 'md:col-span-2' : '';
              return (
                <Reveal key={project.id} delayMs={index * 70} className={spanClass}>
                  <button
                    type="button"
                    aria-label={`View details for ${project.title}`}
                    onClick={() => setSelectedProject(project)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E2E4E8] bg-white p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5CAD3] sm:p-6"
                  >
                    <ProjectVisual
                      visualType={project.visualType}
                      compact={!(project.featured && activeCategory === 'All')}
                    />

                    <div className="mt-5 flex flex-1 flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-[#52555C]">
                          {project.category} <span aria-hidden="true">·</span> {project.year}{' '}
                          <span aria-hidden="true">·</span> {project.role}
                        </p>
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-display text-xl font-semibold tracking-tight text-[#111214] transition-colors group-hover:text-[#2563EB] sm:text-2xl">
                            {project.title}
                          </h3>
                          <ArrowUpRight
                            className="mt-1 h-5 w-5 shrink-0 text-[#8A8F98] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="max-w-3xl text-sm leading-relaxed text-[#52555C]">
                          {project.summary}
                        </p>
                      </div>

                      <p className="border-t border-[#F0F1F3] pt-3 text-xs text-[#6B7280]">
                        {project.tools.join(' · ')}
                      </p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Technical Skills & Complementary Strengths */}
        <section
          id="skills"
          aria-labelledby="skills-heading"
          className="border-t border-[#E2E4E8] bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl space-y-2">
                <p className="text-sm font-medium text-[#52555C]">02. Technical Foundation</p>
                <h2
                  id="skills-heading"
                  className="font-display text-3xl font-semibold tracking-tight text-[#111214] sm:text-4xl"
                >
                  Core stack &amp; engineering habits
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-12 lg:grid-cols-12">
              <Reveal className="lg:col-span-5">
                <div className="space-y-8">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#111214]">
                      Languages &amp; Web Basics
                    </h3>
                    <dl className="mt-4 divide-y divide-[#E2E4E8] border-y border-[#E2E4E8]">
                      {TECHNICAL_SKILLS.map((skill) => (
                        <div
                          key={skill.name}
                          className="flex items-center justify-between py-3.5 text-sm"
                        >
                          <dt className="font-medium text-[#111214]">{skill.name}</dt>
                          <dd className="text-[#52555C]">{skill.level}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#111214]">
                      Communication &amp; Productivity
                    </h3>
                    <ul className="mt-4 divide-y divide-[#E2E4E8] border-y border-[#E2E4E8] text-sm text-[#52555C]">
                      {COMPLEMENTARY_TOOLS.map((tool) => (
                        <li key={tool} className="py-3">
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>

              <Reveal delayMs={80} className="lg:col-span-7">
                <h3 className="font-display text-lg font-semibold text-[#111214]">
                  Git &amp; GitHub Competencies
                </h3>
                <div className="mt-4 grid gap-x-10 gap-y-6 border-t border-[#E2E4E8] pt-6 sm:grid-cols-2">
                  {GIT_COMPETENCIES.map((item, idx) => (
                    <div key={item.title} className="space-y-1.5 border-b border-[#F0F1F3] pb-5">
                      <p className="font-mono text-xs tabular-nums text-[#2563EB]">
                        0{idx + 1}
                      </p>
                      <h4 className="font-display text-base font-semibold text-[#111214]">
                        {item.title}
                      </h4>
                      <p className="text-sm leading-relaxed text-[#52555C]">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Interactive Git & GitHub Workflow Lab */}
        <section
          id="workflow"
          aria-labelledby="workflow-heading"
          className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24"
        >
          <Reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-sm font-medium text-[#52555C]">03. Collaboration Workflow</p>
                <h2
                  id="workflow-heading"
                  className="font-display text-3xl font-semibold tracking-tight text-[#111214] sm:text-4xl"
                >
                  Practice branching, PRs &amp; merges live
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[#52555C]">
                A working diagram showing how I track code history, isolate changes, and sync
                updates to GitHub.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={60}>
            <GitWorkflowLab />
          </Reveal>
        </section>

        <ContactSection />
      </main>

      <footer className="border-t border-[#E2E4E8] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-[#52555C] sm:px-8">
          <p>
            © {new Date().getFullYear()} {PROFILE.name} <span aria-hidden="true">·</span>{' '}
            {PROFILE.location}
          </p>
          <div className="flex items-center gap-5">
            <a href="#top" className="transition-colors hover:text-[#111214]">
              Back to top
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#111214]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#111214]"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
