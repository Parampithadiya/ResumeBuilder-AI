import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const CompactTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#334155',
  fontSize = 12,
  spacing = 'compact',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-2.5' : spacing === 'expanded' ? 'mb-5' : 'mb-3.5';
  const itemSpace = spacing === 'compact' ? 'space-y-2' : spacing === 'expanded' ? 'space-y-4' : 'space-y-2.5';

  return (
    <div
      className="w-full text-slate-850 font-sans-resume leading-snug bg-white p-6 md:p-8"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Header Compact Grid */}
      <header className={`border-b border-slate-300 pb-3 flex flex-col md:flex-row justify-between items-start md:items-end gap-2 ${sectionMargin}`}>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 uppercase">
            {personalInfo.fullName || 'Your Name'}
          </h1>
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-600">
            {data.targetJob || 'Target Job Title'}
          </p>
        </div>
        <div className="text-left md:text-right text-xs text-slate-600 space-y-0.5">
          <div>
            {personalInfo.email} {personalInfo.phone && `· ${personalInfo.phone}`} {personalInfo.location && `· ${personalInfo.location}`}
          </div>
          <div className="text-slate-500">
            {personalInfo.linkedIn && (
              <a href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`} target="_blank" rel="noreferrer" className="hover:underline mr-2">
                LinkedIn
              </a>
            )}
            {personalInfo.github && (
              <a href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`} target="_blank" rel="noreferrer" className="hover:underline mr-2">
                GitHub
              </a>
            )}
            {personalInfo.portfolio && (
              <a href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`} target="_blank" rel="noreferrer" className="hover:underline">
                Portfolio
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Summary */}
      {summary && (
        <section className={sectionMargin}>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5 mb-1" style={{ color: accentColor }}>
            Executive Overview
          </div>
          <p className="text-slate-750 text-xs leading-normal">{summary}</p>
        </section>
      )}

      {/* Skills Grid */}
      {(skills.technical?.length > 0 || skills.tools?.length > 0 || skills.soft?.length > 0) && (
        <section className={sectionMargin}>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5 mb-1" style={{ color: accentColor }}>
            Core Competencies
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            {skills.technical?.length > 0 && (
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="font-bold text-slate-900 block mb-0.5">Technical:</span>
                <span className="text-slate-700">{skills.technical.join(', ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="font-bold text-slate-900 block mb-0.5">Tools & Platforms:</span>
                <span className="text-slate-700">{skills.tools.join(', ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="font-bold text-slate-900 block mb-0.5">Operations & Leadership:</span>
                <span className="text-slate-700">{skills.soft.join(', ')}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Experience */}
      {workExperience && workExperience.length > 0 && (
        <section className={sectionMargin}>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5 mb-2" style={{ color: accentColor }}>
            Experience & Achievements
          </div>
          <div className={itemSpace}>
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="font-bold text-slate-950 text-sm">{exp.position}</span>
                    <span className="text-slate-700 text-xs"> — {exp.company}</span>
                    {exp.location && <span className="text-slate-500 text-xs"> ({exp.location})</span>}
                  </div>
                  <span className="text-xs font-mono-resume text-slate-600 tabular-nums">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="list-disc ml-3.5 mt-0.5 space-y-0.5 text-slate-800 text-xs">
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

      {/* Projects & Education in 2-Column Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
        {/* Projects */}
        {projects && projects.length > 0 && (
          <section>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5 mb-1.5" style={{ color: accentColor }}>
              Projects
            </div>
            <div className="space-y-1.5">
              {projects.map((proj, idx) => (
                <div key={proj.id || idx} className="text-xs">
                  <span className="font-bold text-slate-900">{proj.name}: </span>
                  <span className="text-slate-700">{proj.description}</span>
                  {proj.technologies?.length > 0 && (
                    <span className="text-slate-500 italic"> [{proj.technologies.join(', ')}]</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Certs */}
        <section>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5 mb-1.5" style={{ color: accentColor }}>
            Education & Certifications
          </div>
          <div className="space-y-1.5 text-xs">
            {education && education.map((edu, idx) => (
              <div key={edu.id || idx} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree}, {edu.fieldOfStudy}</span>
                  <div className="text-slate-700">{edu.institution}</div>
                </div>
                <span className="text-slate-500 tabular-nums text-xs">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
            {certifications && certifications.length > 0 && (
              <div className="text-slate-700 pt-0.5 text-xs">
                <span className="font-semibold text-slate-900">Certs: </span>
                {certifications.map((c) => c.name).join(' · ')}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
