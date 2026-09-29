import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const MinimalistTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#0f172a',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3.5' : spacing === 'expanded' ? 'mb-6' : 'mb-5';
  const itemSpace = spacing === 'compact' ? 'space-y-2' : spacing === 'expanded' ? 'space-y-4' : 'space-y-3';

  return (
    <div
      className="w-full text-slate-850 font-sans-resume leading-relaxed bg-white p-7 md:p-12"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Asymmetric Architectural Header */}
      <header className={`border-b border-slate-200 pb-4 ${sectionMargin}`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline gap-2">
          <div>
            <h1 className="text-3xl font-light tracking-tight text-slate-900">
              <span className="font-extrabold">{personalInfo.fullName.split(' ')[0]}</span>{' '}
              <span>{personalInfo.fullName.split(' ').slice(1).join(' ') || 'Candidate'}</span>
            </h1>
            <p className="text-xs font-semibold tracking-widest uppercase text-slate-500 mt-0.5">
              {data.targetJob || 'Professional Title'}
            </p>
          </div>
          <div className="text-left sm:text-right text-xs text-slate-500 font-mono-resume space-y-0.5">
            <div>{personalInfo.email} {personalInfo.phone && `· ${personalInfo.phone}`}</div>
            {personalInfo.location && <div>{personalInfo.location}</div>}
            <div className="text-slate-600">
              {personalInfo.linkedIn && <span className="mr-2">in: {personalInfo.linkedIn.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')}</span>}
              {personalInfo.github && <span>gh: {personalInfo.github.replace(/^https?:\/\/(www\.)?github\.com\//, '')}</span>}
            </div>
          </div>
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className={sectionMargin}>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
            01 / Profile
          </div>
          <p className="text-slate-700 text-xs leading-relaxed max-w-3xl">
            {summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className={sectionMargin}>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2.5">
            02 / Experience
          </div>
          <div className={itemSpace}>
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx} className="pl-3 border-l-2 border-slate-200">
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-bold text-slate-900 text-sm">{exp.position}</span>
                  <span className="text-xs font-mono-resume text-slate-500 tabular-nums">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="text-xs text-slate-700 font-medium mb-1">
                  {exp.company} {exp.location && `· ${exp.location}`}
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="space-y-1 text-slate-700 text-xs">
                    {exp.bulletPoints.map((bp, bIdx) => (
                      <li key={bIdx} className="leading-snug flex items-start gap-2">
                        <span className="text-slate-400 select-none">—</span>
                        <span>{bp}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className={sectionMargin}>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
            03 / Expertise
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {skills.technical?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800 block text-xs mb-1">Technical Stack</span>
                <span className="text-slate-700 leading-normal">{skills.technical.join(', ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800 block text-xs mb-1">Cloud & Tools</span>
                <span className="text-slate-700 leading-normal">{skills.tools.join(', ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800 block text-xs mb-1">Methodologies</span>
                <span className="text-slate-700 leading-normal">{skills.soft.join(', ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Projects & Education */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projects && projects.length > 0 && (
          <section>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              04 / Projects
            </div>
            <div className="space-y-2 text-xs">
              {projects.map((p, idx) => (
                <div key={p.id || idx}>
                  <div className="font-bold text-slate-900">{p.name}</div>
                  <div className="text-slate-700 text-xs leading-snug">{p.description}</div>
                  {p.technologies?.length > 0 && (
                    <div className="text-xs text-slate-500 font-mono-resume mt-0.5">
                      {p.technologies.join(' · ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education && education.length > 0 && (
          <section>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              05 / Education
            </div>
            <div className="space-y-2 text-xs">
              {education.map((edu, idx) => (
                <div key={edu.id || idx}>
                  <div className="font-bold text-slate-900">{edu.degree}</div>
                  <div className="text-slate-700">{edu.fieldOfStudy} — {edu.institution}</div>
                  <div className="text-xs text-slate-500 font-mono-resume">{edu.startDate} – {edu.endDate}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
