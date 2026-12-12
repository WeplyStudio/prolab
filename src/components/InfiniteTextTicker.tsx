import React from 'react';

const ROLES_MARQUEE = [
  'Frontend',
  'Backend',
  'Fullstack',
  'UI/UX Design',
  'Marketing',
  'Mobile',
  'DevOps',
  'QA Tester',
  'Data Analyst',
];

const STACK_MARQUEE = [
  'React',
  'Laravel',
  'Flutter',
  'Figma',
  'Node.js',
  'Next.js',
  'Go',
  'Docker',
  'Google Ads',
  'Python',
];

export const InfiniteTextTicker: React.FC = () => {
  const repeatedRoles = [...ROLES_MARQUEE, ...ROLES_MARQUEE];
  const repeatedStack = [...STACK_MARQUEE, ...STACK_MARQUEE];

  return (
    <div aria-label="Role dan Teknologi di Prolab" className="max-w-[1040px] mx-auto px-6">
      <div className="overflow-hidden border-b border-[var(--line)] py-[18px] prolab-marquee-mask select-none">
        <div className="prolab-marquee-track flex gap-11 w-max text-[var(--mute)] text-[14px] whitespace-nowrap">
          {repeatedRoles.map((role, idx) => (
            <span key={`${role}-${idx}`} className="inline-flex items-center">
              <span
                aria-hidden="true"
                className="inline-block w-[7px] h-[7px] rounded-full bg-[#ff6a3d] mr-3"
              />
              {role}
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-hidden border-b border-[var(--line)] py-[18px] prolab-marquee-mask select-none">
        <div className="prolab-marquee-track-rev flex gap-11 w-max text-[var(--mute)] text-[14px] whitespace-nowrap">
          {repeatedStack.map((tech, idx) => (
            <span key={`${tech}-${idx}`} className="inline-flex items-center">
              <span
                aria-hidden="true"
                className="inline-block w-[7px] h-[7px] rounded-full bg-[#ff6a3d] mr-3"
              />
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
