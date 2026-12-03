import React, { useRef, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Compass,
  Download,
  FilePlus2,
  ImagePlus,
  Loader2,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { UploadedPage, WordPair } from '../types/game';
import {
  SUGGESTED_TEAM_NAMES,
  deduplicateWords,
  definitionContainsCollocation,
} from '../utils/battleship';
import { NavalMascotLogo } from './NavalArtwork';

interface SetupScreenProps {
  wordList: WordPair[];
  onChangeWordList: (words: WordPair[]) => void;
  team1Name: string;
  team2Name: string;
  onChangeTeam1Name: (name: string) => void;
  onChangeTeam2Name: (name: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  wordList,
  onChangeWordList,
  team1Name,
  team2Name,
  onChangeTeam1Name,
  onChangeTeam2Name,
  muted,
  onToggleMute,
  onStartGame,
}) => {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [pages, setPages] = useState<UploadedPage[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isWordModalOpen, setIsWordModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'info' | 'success' | 'error';
    text: string;
  } | null>(null);

  const [newCollocation, setNewCollocation] = useState('');
  const [newDefinition, setNewDefinition] = useState('');

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setStatusMessage(null);
    const loaded: UploadedPage[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const commaIndex = dataUrl.indexOf(',');
        const base64Data = commaIndex !== -1 ? dataUrl.slice(commaIndex + 1) : dataUrl;
        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          mimeType: file.type || 'image/jpeg',
          previewUrl: dataUrl,
          base64Data,
        });
      } catch {
        setStatusMessage({
          type: 'error',
          text: `Could not read "${file.name}". Please try another JPG or PNG image.`,
        });
      }
    }

    if (loaded.length > 0) {
      setPages((prev) => [...prev, ...loaded]);
    }
    e.target.value = '';
  };

  const handleRemovePage = (id: string) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const handleExtractWords = async () => {
    if (pages.length === 0 || isExtracting) return;

    setIsExtracting(true);
    setStatusMessage({
      type: 'info',
      text: `Analyzing ${pages.length} ${pages.length === 1 ? 'page' : 'pages'} for bold collocations...`,
    });

    try {
      const response = await fetch('/api/extract-words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: pages.map((p) => ({
            mimeType: p.mimeType,
            data: p.base64Data,
          })),
        }),
      });

      const data = (await response.json()) as {
        items?: Array<{ collocation: string; definition: string }>;
        error?: string;
      };

      if (!response.ok) {
        setStatusMessage({
          type: 'error',
          text:
            data.error ||
            'Could not read the uploaded pages. Please try clearer photos or open the Word List window to add items manually.',
        });
        return;
      }

      const extracted = data.items ?? [];
      if (extracted.length === 0) {
        setStatusMessage({
          type: 'error',
          text: 'No bold collocations were found on those pages. Check that the text is clear or open the Word List window to add items manually.',
        });
        return;
      }

      const merged = deduplicateWords([...wordList, ...extracted]);
      const addedCount = merged.length - wordList.length;
      onChangeWordList(merged);

      setStatusMessage({
        type: 'success',
        text:
          addedCount > 0
            ? `Extracted ${extracted.length} items (${addedCount} new added, duplicates removed automatically).`
            : 'All extracted collocations are already in your word list.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while reading the pages. Please check your connection or open the Word List window to add items manually.',
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleUpdateRow = (id: string, field: 'collocation' | 'definition', value: string) => {
    onChangeWordList(
      wordList.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDeleteRow = (id: string) => {
    onChangeWordList(wordList.filter((item) => item.id !== id));
  };

  const handleAddManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    const col = newCollocation.trim();
    const def = newDefinition.trim();
    if (!col || !def) return;

    const merged = deduplicateWords([...wordList, { collocation: col, definition: def }]);
    if (merged.length === wordList.length) {
      setStatusMessage({
        type: 'info',
        text: `"${col}" is already in the word list.`,
      });
      return;
    }

    onChangeWordList(merged);
    setNewCollocation('');
    setNewDefinition('');
    setStatusMessage(null);
  };

  const handleRemoveDuplicatesNow = () => {
    const deduped = deduplicateWords(wordList);
    onChangeWordList(deduped);
  };

  const handleExportJson = () => {
    if (wordList.length === 0) return;
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      items: wordList.map(({ collocation, definition }) => ({
        collocation: collocation.trim(),
        definition: definition.trim(),
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'collocation-battleship-words.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const rawItems = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
          ? (parsed as { items: unknown[] }).items
          : null;

      if (!rawItems) {
        setStatusMessage({
          type: 'error',
          text: 'This JSON file does not contain a valid word list.',
        });
        return;
      }

      const validPairs: Array<{ collocation: string; definition: string }> = [];
      for (const row of rawItems) {
        if (!row || typeof row !== 'object') continue;
        const r = row as Record<string, unknown>;
        if (typeof r.collocation === 'string' && typeof r.definition === 'string') {
          validPairs.push({ collocation: r.collocation, definition: r.definition });
        }
      }

      const deduped = deduplicateWords(validPairs);
      if (deduped.length === 0) {
        setStatusMessage({
          type: 'error',
          text: 'No valid collocation and definition pairs were found in that JSON file.',
        });
        return;
      }

      onChangeWordList(deduped);
      setStatusMessage({
        type: 'success',
        text: `Loaded ${deduped.length} collocations from "${file.name}".`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: `Could not read "${file.name}". Please select a valid exported JSON word list.`,
      });
    } finally {
      e.target.value = '';
    }
  };

  const validWordCount = wordList.filter(
    (w) => w.collocation.trim().length > 0 && w.definition.trim().length > 0
  ).length;
  const canStart = validWordCount >= 4 && team1Name.trim().length > 0 && team2Name.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#0C356A] text-white flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-sky-300/25 bg-[#0F427A] px-6 py-4 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <NavalMascotLogo className="w-11 h-11 shrink-0" />
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white whitespace-nowrap">
            Collocation Battleship
          </h1>
        </div>

        <div className="flex items-center gap-6 text-sm text-sky-100">
          <span className="hidden md:inline whitespace-nowrap">Teacher Setup</span>
          <span className="hidden md:inline text-sky-300" aria-hidden="true">·</span>
          <span className="hidden md:inline whitespace-nowrap">8×8 Naval Grid · 7 Ships</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        >
          {muted ? <VolumeX className="w-5 h-5 text-sky-200" /> : <Volume2 className="w-5 h-5 text-yellow-300" />}
          <span>{muted ? 'Muted' : 'Sound On'}</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        {/* Step 1: Upload Textbook Pages */}
        <section className="bg-[#10437A] border border-sky-300/30 rounded-3xl p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">1. Upload Textbook Pages</h2>
              <p className="text-sky-100 text-sm sm:text-base mt-1">
                Select one or more page photos (JPG or PNG). Bold collocations will be extracted with learner-friendly B1 definitions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/*"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-3 px-6 py-4 min-h-[56px] rounded-2xl bg-cyan-300 hover:bg-cyan-200 text-slate-950 font-bold text-base transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-6 h-6" />
                <span>Upload Pages</span>
              </button>

              <button
                type="button"
                onClick={handleExtractWords}
                disabled={pages.length === 0 || isExtracting}
                className="inline-flex items-center justify-center gap-3 px-6 py-4 min-h-[56px] rounded-2xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-[#195394] disabled:text-sky-200/60 text-slate-950 font-bold text-base transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Extract Words</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Uploaded Page Thumbnails */}
          {pages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 pt-2">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  className="relative group bg-[#071426] border border-[#244775] rounded-xl overflow-hidden aspect-[3/4] flex flex-col"
                >
                  <img
                    src={page.previewUrl}
                    alt={`Uploaded page ${index + 1}: ${page.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent px-2 py-1.5">
                    <p className="text-xs font-medium text-slate-100 truncate">
                      Page {index + 1}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePage(page.id)}
                    aria-label={`Remove ${page.name}`}
                    className="absolute top-1.5 right-1.5 w-9 h-9 rounded-lg bg-slate-950/85 hover:bg-red-600 text-white flex items-center justify-center border border-white/20 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Status / Feedback Banner */}
          {statusMessage && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3.5 text-sm sm:text-base font-medium border ${
                statusMessage.type === 'error'
                  ? 'bg-red-950/50 border-red-500/40 text-red-200'
                  : statusMessage.type === 'success'
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                    : 'bg-sky-950/50 border-sky-500/40 text-sky-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </section>

        {/* Step 2: Word List Launcher (Collapsed behind button so list stays hidden until clicked) */}
        <section className="bg-[#10437A] border border-sky-300/30 rounded-3xl p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">2. Word List</h2>
              <p className="text-sm sm:text-base text-sky-100 mt-1">
                <span className="font-mono-num font-bold text-yellow-300">{validWordCount}</span>{' '}
                {validWordCount === 1 ? 'collocation' : 'collocations'} loaded
                <span className="mx-2 text-sky-300" aria-hidden="true">·</span>
                <span>Click to view, edit, or add items</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-3.5 min-h-[52px] rounded-2xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4 text-cyan-200" />
                <span>Import Word List</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                disabled={wordList.length === 0}
                className="inline-flex items-center gap-2 px-4 py-3.5 min-h-[52px] rounded-2xl bg-[#16589E] hover:bg-[#1D6AB8] disabled:opacity-45 border border-sky-300/35 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-yellow-300" />
                <span>Export Word List</span>
              </button>

              <button
                type="button"
                onClick={() => setIsWordModalOpen(true)}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[52px] rounded-2xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-extrabold text-base transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-5 h-5" />
                <span>Open Word List ({validWordCount})</span>
              </button>
            </div>
          </div>
        </section>

        {/* Step 3: Team Names & Start Game */}
        <section className="bg-[#10437A] border border-sky-300/30 rounded-3xl p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">3. Team Names</h2>
            <p className="text-sm text-sky-100 mt-1">
              Type each team&apos;s name or tap a quick-pick suggestion below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Team 1 */}
            <div className="bg-[#0C3566] border-2 border-cyan-300/45 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <Anchor className="w-5 h-5 text-cyan-300" />
                <label htmlFor="team1-name" className="text-base font-bold text-cyan-200">
                  Team 1 Name
                </label>
              </div>
              <input
                id="team1-name"
                type="text"
                maxLength={28}
                value={team1Name}
                onChange={(e) => onChangeTeam1Name(e.target.value)}
                placeholder="Enter Team 1 name"
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-[#09284E] border border-sky-300/35 focus:border-cyan-300 focus:outline-none text-white text-lg font-bold"
              />
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_TEAM_NAMES.slice(0, 4).map((suggested) => (
                  <button
                    key={`t1-${suggested}`}
                    type="button"
                    onClick={() => onChangeTeam1Name(suggested)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      team1Name === suggested
                        ? 'bg-cyan-300 text-slate-950 border-cyan-200'
                        : 'bg-[#16589E] text-white border-sky-300/35 hover:border-cyan-300'
                    }`}
                  >
                    {suggested}
                  </button>
                ))}
              </div>
            </div>

            {/* Team 2 */}
            <div className="bg-[#0C3566] border-2 border-amber-300/45 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <Compass className="w-5 h-5 text-amber-300" />
                <label htmlFor="team2-name" className="text-base font-bold text-amber-200">
                  Team 2 Name
                </label>
              </div>
              <input
                id="team2-name"
                type="text"
                maxLength={28}
                value={team2Name}
                onChange={(e) => onChangeTeam2Name(e.target.value)}
                placeholder="Enter Team 2 name"
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-[#09284E] border border-sky-300/35 focus:border-amber-300 focus:outline-none text-white text-lg font-bold"
              />
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_TEAM_NAMES.slice(4, 8).map((suggested) => (
                  <button
                    key={`t2-${suggested}`}
                    type="button"
                    onClick={() => onChangeTeam2Name(suggested)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      team2Name === suggested
                        ? 'bg-amber-300 text-slate-950 border-amber-200'
                        : 'bg-[#16589E] text-white border-sky-300/35 hover:border-amber-300'
                    }`}
                  >
                    {suggested}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Launch Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-sky-300/25">
            <p className="text-sm text-sky-100">
              {canStart
                ? `Ready to battle with ${validWordCount} collocations.`
                : 'Add at least 4 collocations and enter both team names to start.'}
            </p>

            <button
              type="button"
              onClick={onStartGame}
              disabled={!canStart}
              className="w-full sm:w-auto min-w-[260px] min-h-[64px] inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-[#195394] disabled:text-sky-200/60 text-slate-950 font-extrabold text-xl tracking-tight transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed shadow-lg shadow-emerald-950/30"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>Start Game</span>
            </button>
          </div>
        </section>
      </main>

      {/* Dedicated Word List Modal Window */}
      {isWordModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#082447]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="word-list-modal-title"
        >
          <div className="w-full max-w-5xl max-h-[90vh] bg-[#10437A] border-2 border-cyan-300/60 rounded-3xl flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#0F427A] border-b border-sky-300/25 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 id="word-list-modal-title" className="text-xl sm:text-2xl font-bold text-white">
                  Collocations &amp; Definitions
                </h2>
                <p className="text-sm text-sky-100 mt-0.5">
                  <span className="font-mono-num font-bold text-yellow-300">{validWordCount}</span>{' '}
                  {validWordCount === 1 ? 'collocation' : 'collocations'} ready
                  <span className="mx-2 text-sky-300" aria-hidden="true">·</span>
                  <span>Minimum 4 needed to play</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {wordList.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleRemoveDuplicatesNow}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#16589E] hover:bg-[#1D6AB8] border border-sky-300/35 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Remove Duplicates</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeWordList([]);
                        setStatusMessage(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#16589E] hover:bg-rose-500 border border-sky-300/35 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Clear List</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setIsWordModalOpen(false)}
                  aria-label="Close Word List"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-extrabold text-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-4 h-4" />
                  <span>Done</span>
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Add Manual Item Form */}
              <form
                onSubmit={handleAddManualItem}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#0C3566] border border-sky-300/30 rounded-2xl p-4"
              >
                <div className="md:col-span-4">
                  <label htmlFor="new-collocation" className="block text-xs font-semibold text-sky-100 mb-1.5">
                    Collocation
                  </label>
                  <input
                    id="new-collocation"
                    type="text"
                    value={newCollocation}
                    onChange={(e) => setNewCollocation(e.target.value)}
                    placeholder="e.g. make a decision"
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#09284E] border border-sky-300/35 focus:border-cyan-300 focus:outline-none text-white placeholder-sky-300/50 text-base"
                  />
                </div>
                <div className="md:col-span-6">
                  <label htmlFor="new-definition" className="block text-xs font-semibold text-sky-100 mb-1.5">
                    Definition (do not include the collocation)
                  </label>
                  <input
                    id="new-definition"
                    type="text"
                    value={newDefinition}
                    onChange={(e) => setNewDefinition(e.target.value)}
                    placeholder="e.g. to choose one option after thinking carefully"
                    className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#09284E] border border-sky-300/35 focus:border-cyan-300 focus:outline-none text-white placeholder-sky-300/50 text-base"
                  />
                </div>
                <div className="md:col-span-2 flex items-end">
                  <button
                    type="submit"
                    disabled={!newCollocation.trim() || !newDefinition.trim()}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-300 hover:bg-cyan-200 disabled:bg-[#195394] disabled:text-sky-200/60 text-slate-950 font-bold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add Item</span>
                  </button>
                </div>
              </form>

              {/* Review Table */}
              {wordList.length === 0 ? (
                <div className="border-2 border-dashed border-sky-300/35 rounded-2xl p-8 text-center space-y-2 bg-[#0C3566]/50">
                  <FilePlus2 className="w-10 h-10 text-cyan-200 mx-auto" />
                  <p className="text-base font-semibold text-white">No collocations in the list yet</p>
                  <p className="text-sm text-sky-100 max-w-lg mx-auto">
                    Add items manually above, or close this window to upload textbook pages or import a saved JSON word list.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-sky-300/30 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0C3566] border-b border-sky-300/25 text-xs font-semibold text-sky-100">
                        <th className="py-3 px-4 w-14 text-center">#</th>
                        <th className="py-3 px-4 w-1/3">Collocation</th>
                        <th className="py-3 px-4">Definition</th>
                        <th className="py-3 px-4 w-20 text-center">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-300/20">
                      {wordList.map((item, idx) => {
                        const hasSelfReference = definitionContainsCollocation(
                          item.definition,
                          item.collocation
                        );
                        return (
                          <tr key={item.id} className="bg-[#0E3C70] hover:bg-[#134B8A] transition-colors">
                            <td className="py-2.5 px-4 text-center font-mono-num text-sm text-cyan-200">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="text"
                                value={item.collocation}
                                onChange={(e) => handleUpdateRow(item.id, 'collocation', e.target.value)}
                                aria-label={`Collocation ${idx + 1}`}
                                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#09284E] border border-sky-300/30 focus:border-cyan-300 focus:outline-none text-white font-semibold text-sm sm:text-base"
                              />
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="text"
                                value={item.definition}
                                onChange={(e) => handleUpdateRow(item.id, 'definition', e.target.value)}
                                aria-label={`Definition ${idx + 1}`}
                                className={`w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#09284E] border focus:outline-none text-white text-sm sm:text-base ${
                                  hasSelfReference
                                    ? 'border-yellow-300 focus:border-yellow-200'
                                    : 'border-sky-300/30 focus:border-cyan-300'
                                }`}
                              />
                              {hasSelfReference && (
                                <p className="text-xs text-yellow-200 mt-1">
                                  Tip: Remove &ldquo;{item.collocation}&rdquo; from this definition so students aren&apos;t given the answer.
                                </p>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteRow(item.id)}
                                aria-label={`Delete ${item.collocation || 'item'}`}
                                className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#16589E] hover:bg-rose-500 text-sky-100 hover:text-white transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
