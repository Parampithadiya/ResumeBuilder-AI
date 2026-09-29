import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const AcademicTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#1e293b',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3' : spacing === 'expanded' ? 'mb-5.5' : 'mb-4';
  const itemSpace = spacing === 'compact' ? 'space-y-2' : spacing === 'expanded' ? 'space-y-4' : 'space-y-3';

  return (
    <div
      className="w-full text-slate-900 font-serif-resume leading-relaxed bg-white p-7 md:p-12"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Formal Academic / Ivy League Header */}
      <header className={`text-center pb-4 border-b-2 border-double border-slate-900 ${sectionMargin}`}>
        <h1 className="text-2xl font-bold tracking-wider uppercase text-slate-950 mb-1">
          {personalInfo.fullName || 'Candidate Name'}
        </h1>
        <p className="text-xs font-semibold italic text-slate-700 tracking-wide mb-2">
          {data.targetJob || 'Academic Fellow & Research Specialist'}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-x-2 text-xs font-sans-resume text-slate-700">
          <span>{personalInfo.location}</span>
          <span className="text-slate-400">·</span>
          <span>{personalInfo.email}</span>
          <span className="text-slate-400">·</span>
          <span>{personalInfo.phone}</span>
          {personalInfo.portfolio && (
            <>
              <span className="text-slate-400">·</span>
              <a
                href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
                style={{ color: accentColor }}
              >
                Curriculum Vitae / Portfolio
              </a>
            </>
          )}
          {personalInfo.linkedIn && (
            <>
              <span className="text-slate-400">·</span>
              <a
                href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
                style={{ color: accentColor }}
              >
                LinkedIn
              </a>
            </>
          )}
          {personalInfo.github && (
            <>
              <span className="text-slate-400">·</span>
              <a
                href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
                style={{ color: accentColor }}
              >
                GitHub
              </a>
            </>
          )}
        </div>
      </header>

      {/* Research & Executive Summary */}
      {summary && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 pb-0.5 mb-1.5 border-b border-slate-300">
            Professional & Scholarly Profile
          </h2>
          <p className="text-slate-800 text-xs leading-relaxed text-justify">
            {summary}
          </p>
        </section>
      )}

      {/* Education First (Formal Academic Tradition) */}
      {education.length > 0 && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 pb-0.5 mb-1.5 border-b border-slate-300">
            Education & Academic Honors
          </h2>
          <div className="space-y-2">
            {education.map((edu, idx) => (
              <div key={edu.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-950 text-xs">
                    {edu.institution}
                  </span>
                  <span className="text-xs text-slate-600 font-sans-resume">
                    {edu.startDate} – {edu.endDate}
                  </span>
                </div>
                <div className="flex justify-between items-baseline italic text-slate-800 text-xs">
                  <span>
                    {edu.degree}, {edu.fieldOfStudy}
                  </span>
                  {edu.gpa && (
                    <span className="not-italic font-sans-resume text-xs text-slate-600 font-semibold">
                      GPA: {edu.gpa}
                    </span>
                  )}
                </div>
                {edu.honors && (
                  <div className="text-xs text-slate-600 font-sans-resume mt-0.5">
                    Honors: {edu.honors}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {workExperience.length > 0 && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 pb-0.5 mb-1.5 border-b border-slate-300">
            Professional Experience & Appointments
          </h2>
          <div className={itemSpace}>
            {workExperience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-950 text-xs">
                    {exp.company}
                  </span>
                  <span className="text-xs text-slate-600 font-sans-resume">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="italic font-medium text-slate-800 text-xs">
                    {exp.position}
                  </span>
                  {exp.location && (
                    <span className="text-xs text-slate-500 font-sans-resume">
                      {exp.location}
                    </span>
                  )}
                </div>
                <ul className="list-disc list-outside ml-4 space-y-0.5 text-slate-700 text-xs">
                  {exp.bulletPoints.map((bp, bIdx) => (
                    <li key={bIdx} className="leading-snug">
                      {bp}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects & Publications */}
      {projects && projects.length > 0 && (
        <section className={sectionMargin}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 pb-0.5 mb-1.5 border-b border-slate-300">
            Selected Projects, Systems & Research
          </h2>
          <div className="space-y-2">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx}>
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 text-xs">
                    {proj.name}
                  </span>
                  {proj.link && (
                    <a
                      href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-sans-resume hover:underline"
                      style={{ color: accentColor }}
                    >
                      {proj.link.replace(/^https?:\/\//, '')}
                    </a>
                  )}
                </div>
                <p className="text-slate-700 text-xs leading-snug">
                  {proj.description}
                </p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="text-xs text-slate-500 font-sans-resume mt-0.5">
                    <span className="font-semibold">Methodology / Stack:</span>{' '}
                    {proj.technologies.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills & Certifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Competencies */}
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 pb-0.5 mb-1.5 border-b border-slate-300">
            Areas of Expertise
          </h2>
          <div className="space-y-1 font-sans-resume text-xs">
            {skills.technical?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800">Technical: </span>
                <span className="text-slate-700">{skills.technical.join(', ')}</span>
              </div>
            )}
            {skills.tools?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800">Tools & Infra: </span>
                <span className="text-slate-700">{skills.tools.join(', ')}</span>
              </div>
            )}
            {skills.soft?.length > 0 && (
              <div>
                <span className="font-bold text-slate-800">Leadership: </span>
                <span className="text-slate-700">{skills.soft.join(', ')}</span>
              </div>
            )}
          </div>
        </section>

        {/* Certifications */}
        {certifications && certifications.length > 0 && (
          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-950 pb-0.5 mb-1.5 border-b border-slate-300">
              Certifications & Accreditations
            </h2>
            <div className="space-y-1 font-sans-resume text-xs">
              {certifications.map((cert, idx) => (
                <div key={cert.id || idx}>
                  <span className="font-bold text-slate-800">{cert.name}</span>
                  <span className="text-slate-600"> — {cert.issuer} {cert.issueDate ? `(${cert.issueDate})` : ''}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
