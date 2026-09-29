import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const CombinationTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#1e293b',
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
      {/* Header Block with Dual Accent Line */}
      <header className={`border-b border-slate-300 pb-4 ${sectionMargin}`}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {personalInfo.fullName || 'Your Name'}
            </h1>
            <p className="text-sm font-semibold tracking-wider uppercase mt-0.5" style={{ color: accentColor }}>
              {data.targetJob || 'Professional Title'}
            </p>
          </div>
          <div className="text-left md:text-right text-xs text-slate-600 space-y-0.5">
            <div>
              {personalInfo.email} {personalInfo.phone && `· ${personalInfo.phone}`}
            </div>
            <div>
              {personalInfo.location}
              {personalInfo.linkedIn && (
                <span>
                  {' · '}
                  <a href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">
                    LinkedIn
                  </a>
                </span>
              )}
              {personalInfo.github && (
                <span>
                  {' · '}
                  <a href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`} target="_blank" rel="noreferrer" className="text-slate-800 hover:underline">
                    GitHub
                  </a>
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Professional Executive Summary */}
      {summary && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Professional Executive Summary
            </h2>
          </div>
          <p className="text-slate-700 leading-normal pl-4 border-l-2 border-slate-200">
            {summary}
          </p>
        </section>
      )}

      {/* Core Competencies Matrix (Combination Element 1) */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Core Competencies & Technology Matrix
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pl-4 border-l-2 border-slate-200 text-xs">
            {skills.technical?.length > 0 && (
              <div>
                <span className="font-bold text-slate-900 block mb-1">Domain & Architecture:</span>
                <span className="text-slate-700">{skills.technical.join(', ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div>
                <span className="font-bold text-slate-900 block mb-1">Software & Infrastructure:</span>
                <span className="text-slate-700">{skills.tools.join(', ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div>
                <span className="font-bold text-slate-900 block mb-1">Methodologies & Leadership:</span>
                <span className="text-slate-700">{skills.soft.join(', ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Chronological Work Experience (Combination Element 2) */}
      {workExperience && workExperience.length > 0 && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Professional Experience & Milestones
            </h2>
          </div>

          <div className="pl-4 border-l-2 border-slate-200 space-y-4">
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-bold text-slate-900 text-sm">{exp.position}</span>
                  <span className="text-xs text-slate-500 tabular-nums font-medium">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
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
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Key Projects
            </h2>
          </div>
          <div className="pl-4 border-l-2 border-slate-200 space-y-2 text-xs">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-900">{proj.name}</span>
                  {proj.link && (
                    <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                      Project Link
                    </a>
                  )}
                </div>
                <p className="text-slate-700 leading-snug">{proj.description}</p>
                {proj.technologies?.length > 0 && (
                  <span className="text-xs text-slate-500">Tech: {proj.technologies.join(', ')}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Education & Honors
            </h2>
          </div>
          <div className="pl-4 border-l-2 border-slate-200 space-y-1.5 text-xs">
            {education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree} in {edu.fieldOfStudy}</span>
                  <span className="text-slate-600"> — {edu.institution}</span>
                  {edu.gpa && <span className="text-slate-500"> (GPA: {edu.gpa})</span>}
                </div>
                <span className="text-slate-500 tabular-nums">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
