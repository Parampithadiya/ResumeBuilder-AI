import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const FunctionalTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#2563eb',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3.5' : spacing === 'expanded' ? 'mb-6' : 'mb-5';
  const itemSpace = spacing === 'compact' ? 'space-y-2.5' : spacing === 'expanded' ? 'space-y-4.5' : 'space-y-3.5';

  return (
    <div
      className="w-full text-slate-800 font-sans-resume leading-relaxed bg-white p-7 md:p-12"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Header */}
      <header className={`border-b-2 pb-4 ${sectionMargin}`} style={{ borderColor: accentColor }}>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-1">
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <p className="text-sm font-semibold tracking-wide uppercase mb-2" style={{ color: accentColor }}>
          {data.targetJob || 'Functional Specialist'}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && (
            <>
              <span className="text-slate-300">·</span>
              <span>{personalInfo.phone}</span>
            </>
          )}
          {personalInfo.location && (
            <>
              <span className="text-slate-300">·</span>
              <span>{personalInfo.location}</span>
            </>
          )}
          {personalInfo.linkedIn && (
            <>
              <span className="text-slate-300">·</span>
              <a href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`} target="_blank" rel="noreferrer" className="text-slate-700 hover:underline">
                LinkedIn
              </a>
            </>
          )}
          {personalInfo.github && (
            <>
              <span className="text-slate-300">·</span>
              <a href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`} target="_blank" rel="noreferrer" className="text-slate-700 hover:underline">
                GitHub
              </a>
            </>
          )}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1.5 border-b border-slate-200 pb-1">
            Executive Profile
          </h2>
          <p className="text-slate-700 leading-normal">{summary}</p>
        </section>
      )}

      {/* Functional Competencies & Key Achievements (Primary Focus of Functional Layout) */}
      <section className="mb-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
          Areas of Expertise & Functional Strengths
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          {skills.technical?.length > 0 && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <h3 className="font-bold text-xs text-slate-900 mb-1.5" style={{ color: accentColor }}>
                Technical Capabilities
              </h3>
              <p className="text-slate-700 text-xs leading-relaxed">{skills.technical.join(' · ')}</p>
            </div>
          )}

          {skills.tools?.length > 0 && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <h3 className="font-bold text-xs text-slate-900 mb-1.5" style={{ color: accentColor }}>
                Tools & Platforms
              </h3>
              <p className="text-slate-700 text-xs leading-relaxed">{skills.tools.join(' · ')}</p>
            </div>
          )}

          {skills.soft?.length > 0 && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <h3 className="font-bold text-xs text-slate-900 mb-1.5" style={{ color: accentColor }}>
                Methodologies & Leadership
              </h3>
              <p className="text-slate-700 text-xs leading-relaxed">{skills.soft.join(' · ')}</p>
            </div>
          )}
        </div>

        {/* Selected Major Achievements from Experience */}
        {workExperience && workExperience.length > 0 && (
          <div className="space-y-2 mt-3">
            <h3 className="text-xs font-semibold text-slate-800">Demonstrated Professional Impact:</h3>
            <ul className="list-disc ml-4 space-y-1 text-slate-700 text-xs">
              {workExperience.flatMap((w) => w.bulletPoints || []).slice(0, 5).map((bullet, idx) => (
                <li key={idx} className="leading-snug">
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Featured Projects & Portfolio
          </h2>
          <div className="space-y-2">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx} className="text-xs">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-900">{proj.name}</span>
                  {proj.link && (
                    <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                      View Project
                    </a>
                  )}
                </div>
                <p className="text-slate-700 leading-snug">{proj.description}</p>
                {proj.technologies?.length > 0 && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Stack: {proj.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Employment History (Concise in Functional Resume) */}
      {workExperience && workExperience.length > 0 && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Employment History
          </h2>
          <div className="space-y-1.5">
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx} className="flex justify-between items-baseline text-xs">
                <div>
                  <span className="font-bold text-slate-900">{exp.position}</span>
                  <span className="text-slate-600"> — {exp.company}</span>
                  {exp.location && <span className="text-slate-400"> ({exp.location})</span>}
                </div>
                <span className="text-slate-500 tabular-nums">
                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Education & Credentials
          </h2>
          <div className="space-y-1.5 text-xs">
            {education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</span>
                  <span className="text-slate-600"> — {edu.institution}</span>
                </div>
                <span className="text-slate-500 tabular-nums">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
            {certifications && certifications.length > 0 && (
              <div className="text-slate-600 pt-1">
                <span className="font-semibold text-slate-800">Certifications: </span>
                {certifications.map((c) => c.name).join(' · ')}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
