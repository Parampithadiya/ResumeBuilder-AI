import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const ExecutiveTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#1e293b',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3' : spacing === 'expanded' ? 'mb-6' : 'mb-4.5';
  const itemSpace = spacing === 'compact' ? 'space-y-2' : spacing === 'expanded' ? 'space-y-4' : 'space-y-3';

  return (
    <div
      className="w-full text-neutral-900 font-serif-resume leading-normal bg-white p-7 md:p-12"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Centered Header */}
      <header className={`text-center pb-4 border-b border-neutral-900 ${sectionMargin}`}>
        <h1 className="text-2xl font-bold tracking-normal uppercase text-neutral-900 mb-1">
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <p className="text-sm italic text-neutral-700 mb-2">
          {data.targetJob || 'Executive Candidate'}
        </p>

        {/* Clean Typographic Separator Links */}
        <div className="flex flex-wrap justify-center items-center gap-x-2.5 gap-y-1 text-xs text-neutral-600 font-sans-resume">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && (
            <>
              <span className="text-neutral-400">|</span>
              <span>{personalInfo.phone}</span>
            </>
          )}
          {personalInfo.location && (
            <>
              <span className="text-neutral-400">|</span>
              <span>{personalInfo.location}</span>
            </>
          )}
          {personalInfo.linkedIn && (
            <>
              <span className="text-neutral-400">|</span>
              <a href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`} target="_blank" rel="noreferrer" className="hover:underline">
                LinkedIn
              </a>
            </>
          )}
          {personalInfo.github && (
            <>
              <span className="text-neutral-400">|</span>
              <a href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`} target="_blank" rel="noreferrer" className="hover:underline">
                GitHub
              </a>
            </>
          )}
          {personalInfo.portfolio && (
            <>
              <span className="text-neutral-400">|</span>
              <a href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`} target="_blank" rel="noreferrer" className="hover:underline">
                Portfolio
              </a>
            </>
          )}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900 border-b border-neutral-300 pb-0.5 mb-1.5 font-sans-resume">
            Professional Profile
          </h2>
          <p className="text-neutral-800 text-[12.5px] leading-relaxed text-justify">{summary}</p>
        </section>
      )}

      {/* Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900 border-b border-neutral-300 pb-0.5 mb-2 font-sans-resume">
            Professional Experience
          </h2>
          <div className="space-y-3.5">
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-neutral-900 text-sm">
                    {exp.company}
                  </span>
                  <span className="text-xs font-medium text-neutral-600 tabular-nums">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="flex justify-between items-baseline mb-1 text-xs italic text-neutral-700">
                  <span>{exp.position}</span>
                  {exp.location && <span className="not-italic text-neutral-500">{exp.location}</span>}
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="list-disc ml-4 space-y-1 text-neutral-800 text-xs">
                    {exp.bulletPoints.map((bp, bIdx) => (
                      <li key={bIdx} className="leading-snug">
                        {bp}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900 border-b border-neutral-300 pb-0.5 mb-2 font-sans-resume">
            Education
          </h2>
          <div className="space-y-2">
            {education.map((edu, idx) => (
              <div key={edu.id || idx}>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-bold text-neutral-900">{edu.institution}</span>
                  <span className="text-neutral-600 tabular-nums font-medium">
                    {edu.startDate} – {edu.endDate}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-xs italic text-neutral-700">
                  <span>
                    {edu.degree}, {edu.fieldOfStudy}
                    {edu.gpa ? ` (GPA: ${edu.gpa})` : ''}
                    {edu.honors ? ` — ${edu.honors}` : ''}
                  </span>
                  {edu.location && <span className="not-italic text-neutral-500">{edu.location}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="mb-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900 border-b border-neutral-300 pb-0.5 mb-2 font-sans-resume">
            Significant Projects & Publications
          </h2>
          <div className="space-y-2">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx} className="text-xs">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-neutral-900">{proj.name}</span>
                  {proj.link && (
                    <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noreferrer" className="text-neutral-600 underline">
                      View Work
                    </a>
                  )}
                </div>
                <p className="text-neutral-800 leading-snug">{proj.description}</p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-xs text-neutral-500 italic mt-0.5">
                    Competencies: {proj.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900 border-b border-neutral-300 pb-0.5 mb-1.5 font-sans-resume">
            Executive Competencies & Technical Acumen
          </h2>
          <div className="text-xs space-y-1 text-neutral-800">
            {skills.technical?.length > 0 && (
              <div>
                <span className="font-bold">Core Capabilities: </span>
                <span>{skills.technical.join(' · ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div>
                <span className="font-bold">Platforms & Systems: </span>
                <span>{skills.tools.join(' · ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div>
                <span className="font-bold">Leadership & Strategy: </span>
                <span>{skills.soft.join(' · ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-900 border-b border-neutral-300 pb-0.5 mb-1.5 font-sans-resume">
            Credentials & Certifications
          </h2>
          <div className="text-xs text-neutral-800">
            {certifications.map((c) => `${c.name} (${c.issuer})`).join(' · ')}
          </div>
        </section>
      )}
    </div>
  );
};
