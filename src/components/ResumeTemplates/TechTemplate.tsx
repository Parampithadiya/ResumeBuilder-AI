import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const TechTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#0f766e',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-4' : spacing === 'expanded' ? 'mb-7' : 'mb-5';
  const itemSpace = spacing === 'compact' ? 'space-y-2.5' : spacing === 'expanded' ? 'space-y-4.5' : 'space-y-3.5';

  return (
    <div
      className="w-full text-slate-800 font-sans-resume leading-relaxed bg-white p-7 md:p-10"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Top Banner */}
      <header className={`pb-4 border-b border-slate-200 ${sectionMargin}`}>
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              {personalInfo.fullName || 'Your Name'}
            </h1>
            <p className="text-sm font-semibold tracking-wide uppercase mt-0.5" style={{ color: accentColor }}>
              {data.targetJob || 'Software Engineer'}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600 font-mono-resume space-y-0.5">
            {personalInfo.email && <div>{personalInfo.email}</div>}
            {personalInfo.phone && <div>{personalInfo.phone}</div>}
            {personalInfo.location && <div>{personalInfo.location}</div>}
          </div>
        </div>
      </header>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column (35% width on desktop) */}
        <aside className="col-span-12 md:col-span-4 space-y-5 border-r-0 md:border-r border-slate-200 md:pr-5">
          {/* Online Presence */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2 font-mono-resume">
              Links
            </h3>
            <div className="space-y-1 text-xs">
              {personalInfo.github && (
                <div className="truncate">
                  <span className="text-slate-500 font-medium">GitHub: </span>
                  <a href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">
                    {personalInfo.github.replace(/^https?:\/\/(www\.)?github\.com\//, '')}
                  </a>
                </div>
              )}
              {personalInfo.linkedIn && (
                <div className="truncate">
                  <span className="text-slate-500 font-medium">LinkedIn: </span>
                  <a href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">
                    {personalInfo.linkedIn.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}
                  </a>
                </div>
              )}
              {personalInfo.portfolio && (
                <div className="truncate">
                  <span className="text-slate-500 font-medium">Web: </span>
                  <a href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">
                    {personalInfo.portfolio.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Technical Skills Stack */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2 font-mono-resume">
              Technical Stack
            </h3>
            <div className="space-y-2.5 text-xs">
              {skills.technical?.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-900 mb-0.5">Languages & Frameworks</div>
                  <div className="text-slate-700 flex flex-wrap gap-1">
                    {skills.technical.map((s, i) => (
                      <span key={i} className="bg-slate-100 px-2 py-0.5 rounded text-xs font-mono-resume">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {skills.tools?.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-900 mb-0.5">Cloud, DB & DevOps</div>
                  <div className="text-slate-700 flex flex-wrap gap-1">
                    {skills.tools.map((s, i) => (
                      <span key={i} className="bg-slate-100 px-2 py-0.5 rounded text-xs font-mono-resume">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {skills.soft?.length > 0 && (
                <div>
                  <div className="font-semibold text-slate-900 mb-0.5">Practices & Domain</div>
                  <div className="text-slate-700 text-xs">
                    {skills.soft.join(', ')}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Education */}
          {education && education.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2 font-mono-resume">
                Education
              </h3>
              <div className="space-y-2 text-xs">
                {education.map((edu, idx) => (
                  <div key={edu.id || idx}>
                    <div className="font-bold text-slate-900">{edu.degree}</div>
                    <div className="text-slate-700">{edu.fieldOfStudy}</div>
                    <div className="text-slate-500">{edu.institution}</div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {edu.startDate} – {edu.endDate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications && certifications.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2 font-mono-resume">
                Certifications
              </h3>
              <div className="space-y-1.5 text-xs text-slate-700">
                {certifications.map((c, idx) => (
                  <div key={c.id || idx}>
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-slate-500 text-xs">{c.issuer}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right Main Column (65% width) */}
        <main className="col-span-12 md:col-span-8 space-y-5">
          {/* Summary */}
          {summary && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2 font-mono-resume">
                Profile
              </h2>
              <p className="text-slate-700 text-xs leading-relaxed">{summary}</p>
            </section>
          )}

          {/* Experience */}
          {workExperience && workExperience.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-3 font-mono-resume">
                Experience
              </h2>
              <div className="space-y-4">
                {workExperience.map((exp, idx) => (
                  <div key={exp.id || idx}>
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-slate-900 text-sm">{exp.position}</span>
                      <span className="text-xs font-mono-resume text-slate-500 tabular-nums">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-700 mb-1.5">
                      {exp.company} {exp.location && `· ${exp.location}`}
                    </div>
                    {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                      <ul className="list-disc ml-4 space-y-1 text-slate-700 text-xs">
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
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-3 font-mono-resume">
                Featured Engineering Projects
              </h2>
              <div className="space-y-3">
                {projects.map((proj, idx) => (
                  <div key={proj.id || idx}>
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-slate-900">{proj.name}</span>
                      {proj.link && (
                        <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noreferrer" className="text-teal-700 hover:underline font-mono-resume">
                          Code / Demo
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 leading-snug mt-0.5">{proj.description}</p>
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {proj.technologies.map((t, tIdx) => (
                          <span key={tIdx} className="text-xs text-slate-500 font-mono-resume">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
