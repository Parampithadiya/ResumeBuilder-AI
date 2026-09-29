import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const ModernTemplate: React.FC<TemplateProps> = ({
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
      <header className={`border-b-2 pb-5 ${sectionMargin}`} style={{ borderColor: accentColor }}>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-1">
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <p className="text-base font-semibold mb-3" style={{ color: accentColor }}>
          {data.targetJob || 'Professional Title'}
        </p>

        {/* Contact info row - zero pill, clean typographic separators */}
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
          {personalInfo.portfolio && (
            <>
              <span className="text-slate-300">·</span>
              <a href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`} target="_blank" rel="noreferrer" className="text-slate-700 hover:underline">
                Portfolio
              </a>
            </>
          )}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1 flex items-center justify-between">
            <span>Professional Summary</span>
          </h2>
          <p className="text-slate-700 text-[13px] leading-normal">{summary}</p>
        </section>
      )}

      {/* Skills */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Core Competencies & Skills
          </h2>
          <div className="space-y-1.5 text-xs">
            {skills.technical?.length > 0 && (
              <div className="flex">
                <span className="font-semibold text-slate-900 w-32 shrink-0">Technical:</span>
                <span className="text-slate-700">{skills.technical.join(', ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div className="flex">
                <span className="font-semibold text-slate-900 w-32 shrink-0">Tools & Platforms:</span>
                <span className="text-slate-700">{skills.tools.join(', ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div className="flex">
                <span className="font-semibold text-slate-900 w-32 shrink-0">Methodologies:</span>
                <span className="text-slate-700">{skills.soft.join(', ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 border-b border-slate-200 pb-1">
            Professional Experience
          </h2>
          <div className="space-y-4">
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex items-baseline justify-between mb-0.5">
                  <span className="font-bold text-slate-900 text-sm">{exp.position}</span>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                  <span className="font-medium text-slate-800">{exp.company}</span>
                  {exp.location && <span>{exp.location}</span>}
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="list-disc list-outside ml-4 space-y-1 text-slate-700 text-xs">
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
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Key Projects
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{proj.name}</span>
                  {proj.link && (
                    <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                      Link / Repo
                    </a>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-snug">{proj.description}</p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="font-medium text-slate-600">Tech:</span> {proj.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Education
          </h2>
          <div className="space-y-2">
            {education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline text-xs">
                <div>
                  <span className="font-bold text-slate-900">
                    {edu.degree} in {edu.fieldOfStudy}
                  </span>
                  <div className="text-slate-600">
                    {edu.institution} {edu.location && `· ${edu.location}`}
                    {edu.gpa && ` · GPA: ${edu.gpa}`}
                    {edu.honors && ` · ${edu.honors}`}
                  </div>
                </div>
                <span className="text-slate-500 tabular-nums font-medium text-right shrink-0">
                  {edu.startDate} – {edu.endDate}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-200 pb-1">
            Certifications
          </h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
            {certifications.map((cert, idx) => (
              <div key={cert.id || idx}>
                <span className="font-semibold text-slate-900">{cert.name}</span>
                <span className="text-slate-500"> ({cert.issuer}{cert.issueDate ? `, ${cert.issueDate}` : ''})</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
