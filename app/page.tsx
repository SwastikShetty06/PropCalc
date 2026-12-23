'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { CalculationInputs, CalculationResult } from '@/lib/types';
import {
  DEFAULT_INPUTS,
  calculateAll,
} from '@/lib/calculations';
import {
  getLastInputs,
  saveLastInputs,
  getProjectName,
  saveProjectName,
  getCostSheetPoints,
  saveCostSheetPoints,
} from '@/lib/storage';
import { TableCalculator } from '@/components/TableCalculator';
import { ShareModal } from '@/components/ShareModal';
import { SettingsDrawer } from '@/components/SettingsDrawer';
import { PrintTemplate } from '@/components/PrintTemplate';
import { PwaInstallBannerAndDialog, PwaInstallTopbarButton } from '@/components/PwaInstallPrompt';
import { ServiceWorkerManager } from './sw-register';
import {
  Share2,
  Sliders,
  RotateCcw,
  FileText,
  Briefcase,
} from 'lucide-react';

/* Hallmark · genre: modern-minimal · macrostructure: workbench · theme: cobalt · enrichment: live-interactive · nav: n5 · footer: ft2 */
/* Hallmark · pre-emit critique: P5 H5 E5 S5 R5 V5 */

export default function Home() {
  const [inputs, setInputs] = useState<CalculationInputs>(DEFAULT_INPUTS);
  const [points, setPoints] = useState<string[]>([]);

  // Modals
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Metadata
  const [meta, setMeta] = useState({
    projectName: '',
    unitNumber: '',
    clientName: '',
  });

  useEffect(() => {
    setInputs(getLastInputs());
    setMeta((prev) => ({ ...prev, projectName: getProjectName() }));
    setPoints(getCostSheetPoints());
  }, []);

  const handleInputsChange = (newInputs: CalculationInputs) => {
    setInputs(newInputs);
    saveLastInputs(newInputs);
  };

  const handleProjectNameChange = (name: string) => {
    setMeta((prev) => ({ ...prev, projectName: name }));
    saveProjectName(name);
  };

  const handlePointsChange = (newPoints: string[]) => {
    setPoints(newPoints);
    saveCostSheetPoints(newPoints);
  };

  const handleResetToDefaults = () => {
    setInputs(DEFAULT_INPUTS);
    saveLastInputs(DEFAULT_INPUTS);
    setMeta({ projectName: '', unitNumber: '', clientName: '' });
    saveProjectName('');
  };

  const result: CalculationResult = useMemo(() => {
    return calculateAll(inputs);
  }, [inputs]);

  const contentMaxWidth = '580px';

  return (
    <>
      {/* ── Screen Page Layout ── */}
      <div className="page-container">
        {/* Top Header Bar */}
        <header className="app-topbar" style={{ maxWidth: contentMaxWidth }}>
          <div className="brand-title">
            <FileText size={18} />
            <span>PropCalc</span>
            <span className="brand-badge">Offline PWA</span>
          </div>

          <div className="topbar-actions">
            <ServiceWorkerManager />

            <PwaInstallTopbarButton />

            <button
              className="btn-icon"
              onClick={() => setIsSettingsOpen(true)}
              title="Settings &amp; Default Rules"
            >
              <Sliders size={16} />
            </button>
          </div>
        </header>

        <PwaInstallBannerAndDialog />

        {/* Main Custom Calc View */}
        <TableCalculator
          inputs={inputs}
          result={result}
          onChange={handleInputsChange}
        />

        {/* Sticky Bottom Action Bar */}
        <footer className="bottom-bar">
          <div className="bar-inner" style={{ maxWidth: contentMaxWidth }}>
            <button className="btn-main" onClick={() => setIsShareOpen(true)}>
              <Share2 size={16} />
              <span>Share Cost Sheet</span>
            </button>

            <Link href="/brokerage" className="btn-sub" style={{ textDecoration: 'none' }}>
              <Briefcase size={16} />
              <span>Brokerage</span>
            </Link>

            <button
              className="btn-icon"
              style={{ width: '44px', height: '44px' }}
              onClick={handleResetToDefaults}
              title="Reset to Defaults"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </footer>

        {/* Modals */}
        <ShareModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          result={result}
          inputs={inputs}
          onInputsChange={handleInputsChange}
          projectName={meta.projectName}
          onProjectNameChange={handleProjectNameChange}
          points={points}
          onPointsChange={handlePointsChange}
        />

        <SettingsDrawer
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          inputs={inputs}
          onUpdateInputs={(updated) => handleInputsChange({ ...inputs, ...updated })}
          onResetDefaults={handleResetToDefaults}
        />
      </div>

      {/* ── Dedicated Print-Only Cost Sheet Document Template ── */}
      <PrintTemplate
        customInputs={inputs}
        customResult={result}
        projectName={meta.projectName}
        points={points}
      />
    </>
  );
}
