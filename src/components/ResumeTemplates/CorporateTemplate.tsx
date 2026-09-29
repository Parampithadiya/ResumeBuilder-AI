import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const CorporateTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#1e3a8a',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3' : spacing === 'expanded' ? 'mb-5.5' : 'mb-4';
  const itemSpace = spacing === 'compact' ? 'space-y-2' : spacing === 'expanded' ? 'space-y-4' : 'space-y-3';

  return (
    <div
      className="w-full text-slate-900 font-sans-resume leading-normal bg-white p-7 md:p-12"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Formal Corporate Header */}
      <header className={`text-center pb-4 border-b-2 border-slate-900 ${sectionMargin}`}>
        <h1 className="text-2xl font-bold tracking-normal uppercase text-slate-950 mb-0.5">
          {personalInfo.fullName || 'Candidate Name'}
        </h1>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">
          {data.targetJob || 'Corporate Candidate'}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-0.5 text-xs text-slate-600">
          <span>{personalInfo.email}</span>
          <span className="text-slate-300">|</span>
          <span>{personalInfo.phone}</span>
          <span className="text-slate-300">|</span>
          <span>{personalInfo.location}</span>
          {personalInfo.linkedIn && (
            <>
              <span className="text-slate-300">|</span>
              <a href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`} target="_blank" rel="noreferrer" className="text-blue-900 hover:underline">
                LinkedIn Profile
              </a>
            </>
          )}
          {personalInfo.github && (
            <>
              <span className="text-slate-300">|</span>
              <a href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`} target="_blank" rel="noreferrer" className="text-blue-900 hover:underline">
                GitHub
              </a>
            </>
          )}
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className={sectionMargin}>
          <div className="bg-slate-100 text-slate-900 font-bold uppercase tracking-wider text-xs px-2 py-0.5 mb-1.5 border-l-4 border-blue-900">
            Executive Summary
          </div>
          <p className="text-slate-800 text-xs leading-relaxed px-1 text-justify">
            {summary}
          </p>
        </section>
      )}

      {/* Core Competencies Box */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className={sectionMargin}>
          <div className="bg-slate-100 text-slate-900 font-bold uppercase tracking-wider text-xs px-2 py-0.5 mb-1.5 border-l-4 border-blue-900">
            Core Competencies & Functional Domain
          </div>
          <div className="px-1 text-xs space-y-1">
            {skills.technical?.length > 0 && (
              <div>
                <span className="font-bold text-slate-900">Domain Competencies: </span>
                <span className="text-slate-700">{skills.technical.join(' · ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div>
                <span className="font-bold text-slate-900">Platforms & Tools: </span>
                <span className="text-slate-700">{skills.tools.join(' · ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div>
                <span className="font-bold text-slate-900">Leadership & Delivery: </span>
                <span className="text-slate-700">{skills.soft.join(' · ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Professional Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className={sectionMargin}>
          <div className="bg-slate-100 text-slate-900 font-bold uppercase tracking-wider text-xs px-2 py-0.5 mb-2 border-l-4 border-blue-900">
            Professional Experience & Career History
          </div>
          <div className={`${itemSpace} px-1`}>
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-950 text-sm">{exp.position}</span>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="flex justify-between items-baseline text-xs italic text-slate-700 mb-1">
                  <span>{exp.company}</span>
                  {exp.location && <span className="not-italic text-slate-500">{exp.location}</span>}
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="list-disc ml-4 space-y-0.5 text-slate-800 text-xs">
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

      {/* Education & Credentials */}
      {education && education.length > 0 && (
        <section className={sectionMargin}>
          <div className="bg-slate-100 text-slate-900 font-bold uppercase tracking-wider text-xs px-2 py-0.5 mb-1.5 border-l-4 border-blue-900">
            Education & Academic Credentials
          </div>
          <div className="px-1 space-y-1.5 text-xs">
            {education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree}, {edu.fieldOfStudy}</span>
                  <span className="text-slate-700"> — {edu.institution}</span>
                  {edu.gpa && <span className="text-slate-500"> (GPA: {edu.gpa})</span>}
                </div>
                <span className="text-slate-500 text-xs">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section>
          <div className="bg-slate-100 text-slate-900 font-bold uppercase tracking-wider text-xs px-2 py-0.5 mb-1.5 border-l-4 border-blue-900">
            Strategic Initiatives & Key Projects
          </div>
          <div className="px-1 space-y-1 text-xs">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx}>
                <span className="font-bold text-slate-900">{proj.name}: </span>
                <span className="text-slate-700">{proj.description}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
