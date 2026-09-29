import React from 'react';
import { ResumeData } from '../../types/resume.ts';

interface TemplateProps {
  data: ResumeData;
  accentColor?: string;
  fontSize?: number;
  spacing?: 'compact' | 'standard' | 'expanded';
}

export const CreativeTemplate: React.FC<TemplateProps> = ({
  data,
  accentColor = '#881337',
  fontSize = 12,
  spacing = 'standard',
}) => {
  const { personalInfo, summary, skills, workExperience, education, projects, certifications } = data;
  const clampedSize = Math.max(12, fontSize || 12);

  const sectionMargin = spacing === 'compact' ? 'mb-3.5' : spacing === 'expanded' ? 'mb-6' : 'mb-5';
  const itemSpace = spacing === 'compact' ? 'space-y-2.5' : spacing === 'expanded' ? 'space-y-4.5' : 'space-y-3.5';

  return (
    <div
      className="w-full text-slate-900 font-sans-resume leading-normal bg-white p-7 md:p-10"
      style={{ fontSize: `${clampedSize}px` }}
    >
      {/* Header */}
      <header className={`pb-4 border-b border-slate-200 ${sectionMargin}`}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <span
              className="inline-block text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm mb-1.5"
              style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
            >
              Curriculum Vitae
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 font-serif-resume">
              {personalInfo.fullName || 'Candidate Name'}
            </h1>
            <p className="text-sm font-semibold tracking-wide text-slate-600 mt-0.5">
              {data.targetJob || 'Creative Director & Engineer'}
            </p>
          </div>

          <div className="text-right text-xs text-slate-600 space-y-0.5">
            <div className="font-medium text-slate-800">{personalInfo.email}</div>
            <div>{personalInfo.phone} · {personalInfo.location}</div>
            <div className="flex flex-wrap md:justify-end gap-x-2 text-xs">
              {personalInfo.portfolio && (
                <a
                  href={personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium hover:underline"
                  style={{ color: accentColor }}
                >
                  Portfolio
                </a>
              )}
              {personalInfo.linkedIn && (
                <a
                  href={personalInfo.linkedIn.startsWith('http') ? personalInfo.linkedIn : `https://${personalInfo.linkedIn}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium hover:underline"
                  style={{ color: accentColor }}
                >
                  LinkedIn
                </a>
              )}
              {personalInfo.github && (
                <a
                  href={personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium hover:underline"
                  style={{ color: accentColor }}
                >
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Profile Statement */}
      {summary && (
        <section className={`${sectionMargin} pl-4 border-l-2`} style={{ borderColor: accentColor }}>
          <h2
            className="text-xs font-bold uppercase tracking-wider mb-1"
            style={{ color: accentColor }}
          >
            Design & Leadership Profile
          </h2>
          <p className="text-slate-700 leading-relaxed text-xs italic">
            "{summary}"
          </p>
        </section>
      )}

      {/* Grid: Main Experience & Sidebar Information */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Experience & Projects */}
        <div className="md:col-span-8 space-y-5">
          {/* Experience */}
          {workExperience.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <h2
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  Professional Experience
                </h2>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className={itemSpace}>
                {workExperience.map((exp, idx) => (
                  <div key={exp.id || idx} className="relative pl-3 border-l-2 border-slate-200">
                    <div
                      className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-0.5">
                      <span className="font-bold text-slate-900 text-sm">
                        {exp.position}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <span>{exp.company}</span>
                      {exp.location && (
                        <span className="text-slate-400 font-normal">· {exp.location}</span>
                      )}
                    </div>

                    <ul className="space-y-1 text-slate-700 text-xs list-disc list-outside ml-3">
                      {exp.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx} className="leading-relaxed">
                          {bp}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Featured Projects */}
          {projects && projects.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <h2
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  Featured Projects & Initiatives
                </h2>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="space-y-3">
                {projects.map((proj, idx) => (
                  <div key={proj.id || idx} className="bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                    <div className="flex items-baseline justify-between mb-0.5">
                      <span className="font-bold text-slate-900 text-xs">{proj.name}</span>
                      {proj.link && (
                        <a
                          href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold hover:underline"
                          style={{ color: accentColor }}
                        >
                          View Artifact ↗
                        </a>
                      )}
                    </div>
                    <p className="text-slate-700 text-xs leading-relaxed mb-1.5">
                      {proj.description}
                    </p>
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1 text-xs">
                        {proj.technologies.map((t, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Column (4 cols): Skills & Education */}
        <div className="md:col-span-4 space-y-5">
          {/* Skills */}
          <section>
            <div className="flex items-center gap-2 mb-2.5">
              <h2
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: accentColor }}
              >
                Core Competencies
              </h2>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="space-y-3">
              {skills.technical?.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-1">
                    Specialized Expertise
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {skills.technical.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded-sm bg-slate-100 text-slate-800 font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {skills.tools?.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-1">
                    Tech Stack & Tools
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {skills.tools.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded-sm bg-slate-100 text-slate-800 font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {skills.soft?.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-1">
                    Leadership & Strategy
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {skills.soft.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded-sm border border-slate-200 text-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Education */}
          {education.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-2.5">
                <h2
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  Education
                </h2>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="space-y-2.5">
                {education.map((edu, idx) => (
                  <div key={edu.id || idx}>
                    <div className="font-bold text-slate-900 text-xs">
                      {edu.degree}
                    </div>
                    <div className="text-xs text-slate-700 font-medium">
                      {edu.fieldOfStudy}
                    </div>
                    <div className="text-xs text-slate-500">
                      {edu.institution} · {edu.startDate} – {edu.endDate}
                    </div>
                    {edu.honors && (
                      <div className="text-xs font-medium" style={{ color: accentColor }}>
                        {edu.honors}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {certifications && certifications.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-2.5">
                <h2
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  Credentials
                </h2>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <div className="space-y-1.5">
                {certifications.map((cert, idx) => (
                  <div key={cert.id || idx} className="text-xs">
                    <div className="font-semibold text-slate-900">{cert.name}</div>
                    <div className="text-slate-500 text-xs">
                      {cert.issuer} {cert.issueDate ? `(${cert.issueDate})` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
