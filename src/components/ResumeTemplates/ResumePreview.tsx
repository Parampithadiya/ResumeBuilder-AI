import React, { useRef, useState, useMemo } from 'react';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';
import {
  Download,
  Printer,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Palette,
  Layout,
  Linkedin,
  Lock,
  Type,
  Plus,
  Minus,
  Wand2,
  Files,
} from 'lucide-react';
import { ResumeData, ResumeTemplateId } from '../../types/resume.ts';
import { useAuth } from '../../context/AuthContext.tsx';
import { ModernTemplate } from './ModernTemplate.tsx';
import { ExecutiveTemplate } from './ExecutiveTemplate.tsx';
import { TechTemplate } from './TechTemplate.tsx';
import { CompactTemplate } from './CompactTemplate.tsx';
import { FunctionalTemplate } from './FunctionalTemplate.tsx';
import { CombinationTemplate } from './CombinationTemplate.tsx';
import { MinimalistTemplate } from './MinimalistTemplate.tsx';
import { NordicTemplate } from './NordicTemplate.tsx';
import { CorporateTemplate } from './CorporateTemplate.tsx';
import { CreativeTemplate } from './CreativeTemplate.tsx';
import { AcademicTemplate } from './AcademicTemplate.tsx';

interface ResumePreviewProps {
  data: ResumeData;
  onUpdateTemplate: (templateId: ResumeTemplateId) => void;
  onOpenLinkedInExport?: () => void;
  onRequireAuth?: () => void;
}

const ACCENT_COLORS = [
  { name: 'Classic Slate', hex: '#334155' },
  { name: 'Royal Blue', hex: '#2563eb' },
  { name: 'Deep Teal', hex: '#0f766e' },
  { name: 'Burgundy', hex: '#881337' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Charcoal', hex: '#18181b' },
];

const TEMPLATES: Array<{ id: ResumeTemplateId; label: string; desc: string }> = [
  { id: 'modern', label: 'Modern', desc: 'Reverse-chronological timeline' },
  { id: 'executive', label: 'Executive', desc: 'Classic Ivy League serif' },
  { id: 'tech', label: 'Tech 2-Col', desc: 'Structured technical sidebar' },
  { id: 'functional', label: 'Functional', desc: 'Skills & impact first' },
  { id: 'combination', label: 'Combination', desc: 'Hybrid summary & matrix' },
  { id: 'minimalist', label: 'Minimalist', desc: 'Architectural whitespace' },
  { id: 'nordic', label: 'Nordic Clean', desc: 'Balanced Scandinavian sans' },
  { id: 'corporate', label: 'Corporate', desc: 'Fortune 500 & consulting' },
  { id: 'creative', label: 'Creative', desc: 'Asymmetric editorial design' },
  { id: 'academic', label: 'Academic CV', desc: 'Scholarly research & honors' },
  { id: 'compact', label: 'Compact Grid', desc: 'High-density 1-page' },
];

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  onUpdateTemplate,
  onOpenLinkedInExport,
  onRequireAuth,
}) => {
  const { user } = useAuth();
  const [zoom, setZoom] = useState<number>(100);
  const [accentColor, setAccentColor] = useState<string>('#2563eb');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [authAlert, setAuthAlert] = useState<string | null>(null);

  // User requirement: Page feature (1-page, 2-pages, auto) + font size adjustment (min 12)
  const [pageMode, setPageMode] = useState<'1-page' | '2-pages' | 'auto'>('auto');
  const [fontSize, setFontSize] = useState<number>(12);
  const [fitNotice, setFitNotice] = useState<string | null>(null);

  const sheetRef = useRef<HTMLDivElement>(null);
  const sheet2Ref = useRef<HTMLDivElement>(null);

  // Measure content density to auto-suggest font size that fills the page comfortably
  const contentVolume = useMemo(() => {
    let score = 0;
    if (data.summary) score += 4;
    score += (data.skills?.technical?.length || 0) * 0.6;
    score += (data.skills?.tools?.length || 0) * 0.6;
    score += (data.skills?.soft?.length || 0) * 0.6;

    (data.workExperience || []).forEach((exp) => {
      score += 4;
      score += (exp.bulletPoints?.length || 0) * 2;
    });

    score += (data.education?.length || 0) * 3;
    score += (data.projects?.length || 0) * 3;
    score += (data.certifications?.length || 0) * 2;

    return score;
  }, [data]);

  // Determine whether to display two pages
  const isTwoPages = useMemo(() => {
    if (pageMode === '1-page') return false;
    if (pageMode === '2-pages') return true;
    return contentVolume > 28;
  }, [pageMode, contentVolume]);

  // Split resume content cleanly across two pages when 2-page mode is active
  const { page1Data, page2Data } = useMemo(() => {
    if (!isTwoPages) {
      return { page1Data: data, page2Data: null };
    }

    const work = data.workExperience || [];
    const splitIndex = work.length >= 3 ? 2 : Math.max(1, Math.ceil(work.length / 2));
    const workPage1 = work.slice(0, splitIndex);
    const workPage2 = work.slice(splitIndex);

    const p1: ResumeData = {
      ...data,
      workExperience: workPage1,
      education: workPage2.length === 0 ? data.education : [],
      projects: [],
      certifications: [],
    };

    const p2: ResumeData = {
      ...data,
      summary: '',
      skills: { technical: [], tools: [], soft: [] },
      workExperience: workPage2,
      education: data.education,
      projects: data.projects,
      certifications: data.certifications,
    };

    return { page1Data: p1, page2Data: p2 };
  }, [data, isTwoPages]);

  // Auto-scale font size to fill the whole page according to the amount of information
  const handleAutoScaleFont = () => {
    let targetSize = 12;
    if (contentVolume <= 18) {
      targetSize = 15;
    } else if (contentVolume <= 26) {
      targetSize = 14;
    } else if (contentVolume <= 36) {
      targetSize = 13;
    } else {
      targetSize = 12;
    }

    setFontSize(targetSize);
    setFitNotice(`Font size adjusted to ${targetSize}pt to fill the page cleanly based on your content.`);
    setTimeout(() => setFitNotice(null), 4000);
  };

  const handleDownloadPdf = async () => {
    if (!user) {
      setAuthAlert('Please sign in or create an account to download your resume.');
      if (onRequireAuth) {
        onRequireAuth();
      }
      return;
    }

    if (!sheetRef.current) return;
    setIsExporting(true);

    try {
      // Capture Page 1
      const canvas1 = await html2canvas(sheetRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        ignoreElements: (element) => element.tagName === 'IFRAME' || element.tagName === 'SCRIPT',
        onclone: (clonedDoc) => {
          const frames = clonedDoc.querySelectorAll('iframe');
          frames.forEach((f) => f.remove());
          const el = clonedDoc.getElementById('resume-sheet-1');
          if (el) el.style.transform = 'none';
        },
      });

      const imgData1 = canvas1.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'letter',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight1 = (canvas1.height * pdfWidth) / canvas1.width;
      pdf.addImage(imgData1, 'JPEG', 0, 0, pdfWidth, pdfHeight1);

      // Capture Page 2 if active
      if (isTwoPages && sheet2Ref.current) {
        const canvas2 = await html2canvas(sheet2Ref.current, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          ignoreElements: (element) => element.tagName === 'IFRAME' || element.tagName === 'SCRIPT',
          onclone: (clonedDoc) => {
            const frames = clonedDoc.querySelectorAll('iframe');
            frames.forEach((f) => f.remove());
            const el = clonedDoc.getElementById('resume-sheet-2');
            if (el) el.style.transform = 'none';
          },
        });

        const imgData2 = canvas2.toDataURL('image/jpeg', 0.98);
        const pdfHeight2 = (canvas2.height * pdfWidth) / canvas2.width;
        pdf.addPage();
        pdf.addImage(imgData2, 'JPEG', 0, 0, pdfWidth, pdfHeight2);
      }

      const safeTitle = (data.title || `${data.personalInfo.fullName}_Resume`).replace(/[^a-zA-Z0-9_-]/g, '_');
      pdf.save(`${safeTitle}.pdf`);
      setFitNotice(`Resume (${isTwoPages ? '2 Pages' : '1 Page'}) exported successfully!`);
      setTimeout(() => setFitNotice(null), 3000);
    } catch (err: any) {
      console.error('PDF export error:', err);
      setFitNotice('Could not generate PDF directly. Please ensure your browser allows downloads.');
      setTimeout(() => setFitNotice(null), 5000);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (!user) {
      setAuthAlert('Please sign in or create an account to print or export your resume.');
      if (onRequireAuth) {
        onRequireAuth();
      }
      return;
    }

    try {
      window.print();
    } catch (err) {
      console.warn('Direct window.print() blocked in frame, downloading print-ready PDF instead:', err);
      handleDownloadPdf();
    }
  };

  const renderTemplateContent = (customData?: ResumeData) => {
    const targetData = customData || data;
    const props = {
      data: targetData,
      accentColor,
      fontSize,
    };

    switch (data.templateId) {
      case 'executive':
        return <ExecutiveTemplate {...props} />;
      case 'tech':
        return <TechTemplate {...props} />;
      case 'compact':
        return <CompactTemplate {...props} />;
      case 'functional':
        return <FunctionalTemplate {...props} />;
      case 'combination':
        return <CombinationTemplate {...props} />;
      case 'minimalist':
        return <MinimalistTemplate {...props} />;
      case 'nordic':
        return <NordicTemplate {...props} />;
      case 'corporate':
        return <CorporateTemplate {...props} />;
      case 'creative':
        return <CreativeTemplate {...props} />;
      case 'academic':
        return <AcademicTemplate {...props} />;
      case 'modern':
      default:
        return <ModernTemplate {...props} />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800">
      {/* Top Toolbar: Template, Colors, Zoom & Export Actions */}
      <div className="no-print p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Template Format Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          <Layout className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">Layout:</span>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs shrink-0">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => onUpdateTemplate(t.id)}
                className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  data.templateId === t.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title={t.desc}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accent Color Chooser */}
        <div className="flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-slate-500" />
          <div className="flex items-center gap-1">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setAccentColor(c.hex)}
                className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                  accentColor === c.hex ? 'scale-125 ring-2 ring-offset-1 ring-slate-400' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Export Actions & Zoom Controls */}
        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded p-0.5 text-xs text-slate-600 dark:text-slate-300">
            <button
              onClick={() => setZoom((z) => Math.max(z - 10, 50))}
              className="p-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="w-9 text-center font-mono tabular-nums">{zoom}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(z + 10, 130))}
              className="p-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(100)}
              className="p-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* LinkedIn Profile Export Button */}
          {onOpenLinkedInExport && (
            <button
              onClick={onOpenLinkedInExport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0077b5] text-[#0077b5] dark:text-[#38a0dc] hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              title="Export content directly back to LinkedIn Profile"
            >
              <Linkedin className="w-3.5 h-3.5 fill-current" />
              <span>Sync to LinkedIn</span>
            </button>
          )}

          {/* Print button */}
          <button
            onClick={handlePrint}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              !user
                ? 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
            title={!user ? 'Sign in required to print/export' : 'Browser Print / Native PDF'}
          >
            {!user ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <Printer className="w-3.5 h-3.5" />}
            <span>Print</span>
          </button>

          {/* Download PDF button */}
          <button
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs transition-colors whitespace-nowrap cursor-pointer ${
              !user
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-blue-600 hover:bg-blue-700 disabled:opacity-50'
            }`}
            title={!user ? 'Sign in required to download resume' : 'Download high-resolution PDF'}
          >
            {!user ? <Lock className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isExporting ? 'Generating PDF...' : !user ? 'Download PDF (Login Required)' : isTwoPages ? 'Download 2-Page PDF' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Pages & Font Size Adjustment Toolbar */}
      <div className="no-print px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          {/* Page Feature: 1 Page, 2 Pages, Auto Toggle */}
          <div className="flex items-center gap-2">
            <Files className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Pages:</span>
            <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setPageMode('1-page')}
                className={`px-2.5 py-0.5 rounded text-xs font-medium cursor-pointer transition-colors ${
                  pageMode === '1-page'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="Strict 1-page condensed layout"
              >
                1 Page
              </button>
              <button
                type="button"
                onClick={() => setPageMode('2-pages')}
                className={`px-2.5 py-0.5 rounded text-xs font-medium cursor-pointer transition-colors ${
                  pageMode === '2-pages'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="2-page executive format with clean page break"
              >
                2 Pages
              </button>
              <button
                type="button"
                onClick={() => setPageMode('auto')}
                className={`px-2.5 py-0.5 rounded text-xs font-medium cursor-pointer transition-colors ${
                  pageMode === 'auto'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                title="Automatically adapt pages based on content volume"
              >
                Auto ({isTwoPages ? '2p' : '1p'})
              </button>
            </div>
          </div>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block" />

          {/* User Request: Adjusting the size of fonts (minimum size 12) */}
          <div className="flex items-center gap-2">
            <Type className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Font Size:
            </span>

            {/* Stepper Controls */}
            <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                disabled={fontSize <= 12}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                title="Decrease Font Size (Min 12)"
              >
                <Minus className="w-3 h-3" />
              </button>

              <span className="px-2.5 font-bold font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                {fontSize}pt
              </span>

              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(18, s + 1))}
                disabled={fontSize >= 18}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                title="Increase Font Size"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Direct Font Presets */}
            <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
              {[12, 13, 14, 15, 16].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFontSize(size)}
                  className={`px-2 py-0.5 rounded font-mono text-xs transition-colors cursor-pointer ${
                    fontSize === size
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                  title={size === 12 ? '12pt (ATS minimum standard)' : `${size}pt`}
                >
                  {size}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-slate-500 hidden sm:inline">
              (Min 12)
            </span>
          </div>

          {/* Auto-Scale Font to Fill Page Button */}
          <button
            type="button"
            onClick={handleAutoScaleFont}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-2xs transition-colors cursor-pointer"
            title="Automatically scale text size to cleanly fill the page based on your information"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Auto-Scale Font to Fill Page</span>
          </button>
        </div>
      </div>

      {/* Auto-Scale Feedback Toast Notification */}
      {fitNotice && (
        <div className="no-print bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800 px-4 py-1.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-200 animate-in fade-in duration-150">
          <Wand2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{fitNotice}</span>
        </div>
      )}

      {/* Guest Lock Banner */}
      {!user && (
        <div className="no-print bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>Download Protected:</strong> Resume export & download is available for registered users. Please sign in or register to unlock PDF downloads.
            </span>
          </div>
          <button
            onClick={onRequireAuth}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold text-xs transition-colors shadow-2xs cursor-pointer shrink-0 ml-auto"
          >
            Sign In / Register to Download
          </button>
        </div>
      )}

      {/* Sheet Preview Viewport */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center items-start">
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease-out',
          }}
          className="shrink-0 flex flex-col items-center gap-8 pb-12"
        >
          {/* Page 1 Paper Sheet */}
          <div className="flex flex-col items-center">
            {isTwoPages && (
              <div className="mb-2 text-xs font-semibold text-slate-500 flex items-center gap-2 self-start">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                  Page 1 of 2
                </span>
                <span>Profile, Summary, Skills & Primary Experience</span>
              </div>
            )}
            <div
              id="resume-sheet-1"
              ref={sheetRef}
              className="w-[210mm] min-h-[297mm] bg-white shadow-2xl rounded-xs border border-slate-200 relative overflow-hidden flex flex-col justify-between"
              style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
            >
              <div>{renderTemplateContent(page1Data)}</div>
              {isTwoPages && (
                <div className="px-8 py-3 text-[11px] text-slate-400 border-t border-slate-100 flex justify-between">
                  <span>{data.personalInfo.fullName}</span>
                  <span>Page 1 of 2</span>
                </div>
              )}
            </div>
          </div>

          {/* Page 2 Paper Sheet */}
          {isTwoPages && page2Data && (
            <div className="flex flex-col items-center">
              <div className="mb-2 text-xs font-semibold text-slate-500 flex items-center gap-2 self-start">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-bold">
                  Page 2 of 2
                </span>
                <span>Continued Experience, Education & Projects</span>
              </div>
              <div
                id="resume-sheet-2"
                ref={sheet2Ref}
                className="w-[210mm] min-h-[297mm] bg-white shadow-2xl rounded-xs border border-slate-200 relative overflow-hidden flex flex-col justify-between"
                style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
              >
                <div>
                  {/* Clean Continuation Header */}
                  <div className="px-8 pt-6 pb-3 border-b border-slate-200 flex justify-between items-center text-xs text-slate-500 bg-slate-50/60">
                    <span className="font-bold text-slate-800 text-sm">
                      {data.personalInfo.fullName} — Continued
                    </span>
                    <span>
                      {[data.personalInfo.email, data.personalInfo.phone, data.personalInfo.location]
                        .filter(Boolean)
                        .join(' • ')}
                    </span>
                  </div>

                  {renderTemplateContent(page2Data)}
                </div>

                <div className="px-8 py-3 text-[11px] text-slate-400 border-t border-slate-100 flex justify-between">
                  <span>{data.personalInfo.fullName}</span>
                  <span>Page 2 of 2</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

