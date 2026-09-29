import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const NordicTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#3b82f6',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3' : spacing === 'expanded' ? 'mb-6' : 'mb-4.5';
  const itemSpace = spacing === 'compact' ? 'space-y-2' : spacing === 'expanded' ? 'space-y-4' : 'space-y-3';

  return (
    <div
      className="w-full text-slate-850 font-sans-resume leading-relaxed bg-white p-7 md:p-12"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Top Clean Band */}
      <header className={`border-b border-slate-200 pb-4 ${sectionMargin}`}>
        <div className="flex flex-col sm:flex-row justify-between items-baseline gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {personalInfo.fullName || 'Your Name'}
            </h1>
            <p className="text-xs font-semibold tracking-wide uppercase text-slate-600 mt-0.5">
              {data.targetJob || 'Product Strategist'}
            </p>
          </div>
          <div className="text-left sm:text-right text-xs text-slate-500 font-mono-resume space-y-0.5">
            <div>{personalInfo.email} {personalInfo.phone && `· ${personalInfo.phone}`}</div>
            <div>{personalInfo.location} {personalInfo.linkedIn && `· ${personalInfo.linkedIn.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}`}</div>
          </div>
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            <span>Summary</span>
          </h2>
          <p className="text-slate-700 leading-normal pl-3 text-xs">{summary}</p>
        </section>
      )}

      {/* Skills Pill Table */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            <span>Core Competencies</span>
          </h2>
          <div className="pl-3 space-y-1 text-xs">
            {skills.technical?.length > 0 && (
              <div>
                <span className="font-semibold text-slate-900">Technical: </span>
                <span className="text-slate-700">{skills.technical.join(' · ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div>
                <span className="font-semibold text-slate-900">Tools & Infrastructure: </span>
                <span className="text-slate-700">{skills.tools.join(' · ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div>
                <span className="font-semibold text-slate-900">Operational: </span>
                <span className="text-slate-700">{skills.soft.join(' · ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            <span>Experience</span>
          </h2>
          <div className={`pl-3 ${itemSpace}`}>
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-sm">{exp.position}</span>
                  <span className="text-xs font-mono-resume text-slate-500 tabular-nums">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="text-xs text-slate-700 font-medium mb-1">
                  {exp.company} {exp.location && `· ${exp.location}`}
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="list-disc ml-4 space-y-0.5 text-slate-700 text-xs">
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

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            <span>Notable Projects</span>
          </h2>
          <div className="pl-3 space-y-1.5 text-xs">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx}>
                <span className="font-bold text-slate-900">{proj.name}</span>:{' '}
                <span className="text-slate-700">{proj.description}</span>
                {proj.technologies?.length > 0 && (
                  <span className="text-xs text-slate-500 font-mono-resume"> ({proj.technologies.join(', ')})</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            <span>Education</span>
          </h2>
          <div className="pl-3 space-y-1 text-xs">
            {education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree}, {edu.fieldOfStudy}</span>
                  <span className="text-slate-700"> — {edu.institution}</span>
                </div>
                <span className="text-slate-500 font-mono-resume text-xs">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
