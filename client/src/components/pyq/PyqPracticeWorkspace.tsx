import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  HelpCircle,
  Languages,
  LogOut,
  RotateCcw,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PYQ_ROUTES } from '@/data/catalogueConfig';
import { ApiRequestError, pyqApi } from '@/services/api';
import {
  PyqAnswerResponse,
  PyqConfidence,
  PyqIndexItem,
  PyqLanguage,
  PyqQuestionStem,
  PyqTier,
} from '@/types';
import { RankAstraLogo } from '@/components/common/RankAstraLogo';

interface PyqPracticeWorkspaceProps {
  tier: PyqTier;
  studentName?: string;
  initialLanguage?: PyqLanguage;
  onUnauthorized?: (currentHash: string) => void;
  onLogout?: () => Promise<void> | void;
}

interface StoredAnswerEntry {
  choice: number | null;
  scored: boolean;
  right: boolean;
  correct: number | null;
  confidence?: PyqConfidence;
  revealed: boolean;
}

interface StoredProgressState {
  lang: PyqLanguage;
  reviewLang: PyqLanguage;
  answers: Record<string, StoredAnswerEntry>;
}

type StatusFilter = 'all' | 'unattempted' | 'wrong' | 'tricks';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const CONFIDENCE_OPTIONS: { id: PyqConfidence; label: string; shortLabel: string }[] = [
  { id: 'sure', label: 'Very Sure', shortLabel: 'Very Sure' },
  { id: 'fair', label: 'Fairly Sure', shortLabel: 'Fairly Sure' },
  { id: 'unsure', label: 'Unsure', shortLabel: 'Unsure' },
  { id: 'guess', label: 'Guessing', shortLabel: 'Guessing' },
];

const hashMatchesQuestion = (hash: string): string | null => {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  return /^q\d{4}-\d+$/.test(clean) ? clean : null;
};

const loadStoredProgress = (storageKey: string, fallbackLang: PyqLanguage): StoredProgressState => {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return { lang: fallbackLang, reviewLang: fallbackLang, answers: {} };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgressState>;
    return {
      lang: parsed.lang === 'hi' || parsed.lang === 'en' ? parsed.lang : fallbackLang,
      reviewLang:
        parsed.reviewLang === 'hi' || parsed.reviewLang === 'en'
          ? parsed.reviewLang
          : parsed.lang === 'hi' || parsed.lang === 'en'
          ? parsed.lang
          : fallbackLang,
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
    };
  } catch {
    return { lang: fallbackLang, reviewLang: fallbackLang, answers: {} };
  }
};

export const PyqPracticeWorkspace: React.FC<PyqPracticeWorkspaceProps> = ({
  tier,
  studentName,
  initialLanguage = 'en',
  onUnauthorized,
  onLogout,
}) => {
  const storageKey = `rankastra_pyq_progress_v1_${tier}`;
  const [progress, setProgress] = useState<StoredProgressState>(() =>
    loadStoredProgress(storageKey, initialLanguage)
  );

  // Full unfiltered index (used for subject/topic/year dropdowns & overall stats)
  const [allItems, setAllItems] = useState<PyqIndexItem[]>([]);
  // Server-searched subset (matches `allItems` when searchQuery is empty)
  const [searchResultIds, setSearchResultIds] = useState<Set<string> | null>(null);

  const [indexLoading, setIndexLoading] = useState(true);
  const [indexError, setIndexError] = useState<string | null>(null);

  // Filters
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  // Current active question
  const [activeId, setActiveId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? hashMatchesQuestion(window.location.hash) : null
  );
  const [questionStem, setQuestionStem] = useState<PyqQuestionStem | null>(null);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [questionError, setQuestionError] = useState<string | null>(null);

  // Selected choice before / during answer check, plus cached review keyed by id
  const [pendingChoice, setPendingChoice] = useState<number | null>(null);
  const [pendingConfidence, setPendingConfidence] = useState<PyqConfidence | undefined>(undefined);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [reviewCache, setReviewCache] = useState<Record<string, PyqAnswerResponse>>({});

  // UI toggles
  const [showSummary, setShowSummary] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const stemRequestRef = useRef(0);

  // Persist progress automatically in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress, storageKey]);

  const handleApiError = useCallback(
    (err: unknown, fallbackMessage: string): string => {
      if (err instanceof ApiRequestError) {
        if (err.status === 401 && onUnauthorized) {
          onUnauthorized(window.location.hash);
        }
        return err.message;
      }
      return fallbackMessage;
    },
    [onUnauthorized]
  );

  // Load initial full index
  useEffect(() => {
    let active = true;
    setIndexLoading(true);
    setIndexError(null);

    pyqApi
      .getIndex(tier)
      .then((res) => {
        if (!active) return;
        setAllItems(res.items);

        // Determine initial question id: respect #qXXXX-XX hash if valid in this tier
        const fromHash = hashMatchesQuestion(window.location.hash);
        const hashExists = fromHash && res.items.some((item) => item.id === fromHash);
        if (hashExists && fromHash) {
          setActiveId(fromHash);
        } else if (res.items.length > 0) {
          setActiveId((prev) =>
            prev && res.items.some((i) => i.id === prev) ? prev : res.items[0].id
          );
        } else {
          setActiveId(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setIndexError(handleApiError(err, 'Unable to load the question bank index.'));
      })
      .finally(() => {
        if (active) setIndexLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tier, handleApiError]);

  // Debounce full-text search query
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 240);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Query backend search index whenever debouncedSearch changes
  useEffect(() => {
    let active = true;
    if (!debouncedSearch) {
      setSearchResultIds(null);
      return;
    }

    pyqApi
      .getIndex(tier, debouncedSearch)
      .then((res) => {
        if (!active) return;
        setSearchResultIds(new Set(res.items.map((item) => item.id)));
      })
      .catch(() => {
        // Fallback to client-side metadata search if network search hiccups
        if (!active) return;
        const needle = debouncedSearch.toLowerCase();
        const fallbackIds = new Set(
          allItems
            .filter(
              (item) =>
                item.id.toLowerCase().includes(needle) ||
                String(item.year).includes(needle) ||
                item.en.subject.toLowerCase().includes(needle) ||
                item.en.topic.toLowerCase().includes(needle) ||
                item.hi.subject.toLowerCase().includes(needle) ||
                item.hi.topic.toLowerCase().includes(needle)
            )
            .map((i) => i.id)
        );
        setSearchResultIds(fallbackIds);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, tier, allItems]);

  const activeLang = progress.lang;
  const reviewLang = progress.reviewLang;

  // Derived filter options (always anchored in active language)
  const subjectOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allItems) {
      const s = item[activeLang].subject || 'General';
      counts.set(s, (counts.get(s) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [allItems, activeLang]);

  const topicOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allItems) {
      const s = item[activeLang].subject || 'General';
      if (subjectFilter !== 'All' && s !== subjectFilter) continue;
      const t = item[activeLang].topic || 'General';
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [allItems, activeLang, subjectFilter]);

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(allItems.map((i) => i.year)));
    return years.sort((a, b) => b - a);
  }, [allItems]);

  // Reset topic filter if subject changes and topic doesn't exist under new subject
  useEffect(() => {
    if (topicFilter !== 'All' && !topicOptions.some(([t]) => t === topicFilter)) {
      setTopicFilter('All');
    }
  }, [topicOptions, topicFilter]);

  // Filtered ordered question list
  const filteredItems = useMemo(() => {
    const base = allItems.filter((item) => {
      if (searchResultIds !== null && !searchResultIds.has(item.id)) return false;

      const s = item[activeLang].subject || 'General';
      const t = item[activeLang].topic || 'General';
      if (subjectFilter !== 'All' && s !== subjectFilter) return false;
      if (topicFilter !== 'All' && t !== topicFilter) return false;
      if (yearFilter !== 'All' && String(item.year) !== yearFilter) return false;

      const entry = progress.answers[item.id];
      if (statusFilter === 'unattempted') {
        if (entry && (entry.choice !== null || entry.revealed)) return false;
      } else if (statusFilter === 'wrong') {
        if (!entry || !entry.scored || entry.right) return false;
      } else if (statusFilter === 'tricks') {
        if (!item.trick) return false;
      }

      return true;
    });

    if (!shuffledOrder) return base;
    const rank = new Map(shuffledOrder.map((id, idx) => [id, idx]));
    return [...base].sort((a, b) => (rank.get(a.id) ?? 99999) - (rank.get(b.id) ?? 99999));
  }, [
    allItems,
    searchResultIds,
    activeLang,
    subjectFilter,
    topicFilter,
    yearFilter,
    statusFilter,
    progress.answers,
    shuffledOrder,
  ]);

  // Respond to same-page URL hash navigation (#qXXXX-XX)
  useEffect(() => {
    const onHashChange = () => {
      const fromHash = hashMatchesQuestion(window.location.hash);
      if (!fromHash || !allItems.some((item) => item.id === fromHash)) return;
      if (!filteredItems.some((item) => item.id === fromHash)) {
        setSubjectFilter('All');
        setTopicFilter('All');
        setYearFilter('All');
        setStatusFilter('all');
        setSearchInput('');
        setDebouncedSearch('');
      }
      setActiveId(fromHash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [allItems, filteredItems]);

  // Ensure activeId stays valid when filters narrow the list
  useEffect(() => {
    if (filteredItems.length === 0) return;
    if (!activeId || !filteredItems.some((item) => item.id === activeId)) {
      setActiveId(filteredItems[0].id);
    }
  }, [filteredItems, activeId]);

  // Keep URL hash synchronized cleanly (#qXXXX-XX)
  useEffect(() => {
    if (!activeId) return;
    const targetHash = `#${activeId}`;
    if (window.location.hash.toLowerCase() !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeId]);

  // Fetch active question stem & automatically hydrate revealed review on revisit
  useEffect(() => {
    if (!activeId) {
      setQuestionStem(null);
      return;
    }

    const requestId = ++stemRequestRef.current;
    setQuestionLoading(true);
    setQuestionError(null);

    const saved = progress.answers[activeId];
    setPendingChoice(saved?.choice ?? null);
    setPendingConfidence(saved?.confidence);

    pyqApi
      .getQuestion(tier, activeId)
      .then((stem) => {
        if (stemRequestRef.current !== requestId) return;
        setQuestionStem(stem);

        // If previously revealed and not in memory cache yet, fetch review
        if (saved?.revealed && !reviewCache[activeId]) {
          pyqApi
            .submitAnswer(tier, activeId, saved.choice)
            .then((rev) => {
              if (stemRequestRef.current !== requestId) return;
              setReviewCache((prev) => ({ ...prev, [activeId]: rev }));
            })
            .catch(() => {
              // Silent background re-hydration failure
            });
        }
      })
      .catch((err) => {
        if (stemRequestRef.current !== requestId) return;
        setQuestionError(handleApiError(err, 'Unable to load this question.'));
      })
      .finally(() => {
        if (stemRequestRef.current === requestId) {
          setQuestionLoading(false);
        }
      });
  }, [activeId, tier, handleApiError]); // intentionally exclude progress/reviewCache re-triggers on minor state updates

  const currentReview = activeId ? reviewCache[activeId] : undefined;
  const currentSaved = activeId ? progress.answers[activeId] : undefined;
  const isRevealed = Boolean(currentSaved?.revealed || currentReview);

  const handleSelectOption = async (optionIdx: number) => {
    if (!activeId || submittingAnswer) return;
    setPendingChoice(optionIdx);
    setSubmittingAnswer(true);
    setQuestionError(null);

    try {
      const result = await pyqApi.submitAnswer(tier, activeId, optionIdx);
      setReviewCache((prev) => ({ ...prev, [activeId]: result }));
      setProgress((prev) => ({
        ...prev,
        answers: {
          ...prev.answers,
          [activeId]: {
            choice: optionIdx,
            scored: result.scored,
            right: result.right,
            correct: result.correct,
            confidence: prev.answers[activeId]?.confidence ?? pendingConfidence,
            revealed: true,
          },
        },
      }));
    } catch (err) {
      setQuestionError(handleApiError(err, 'Could not verify answer right now.'));
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleShowAnswer = async () => {
    if (!activeId || submittingAnswer) return;
    setSubmittingAnswer(true);
    setQuestionError(null);

    try {
      const choiceToSubmit = pendingChoice ?? currentSaved?.choice ?? null;
      const result = await pyqApi.submitAnswer(tier, activeId, choiceToSubmit);
      setReviewCache((prev) => ({ ...prev, [activeId]: result }));
      setProgress((prev) => ({
        ...prev,
        answers: {
          ...prev.answers,
          [activeId]: {
            choice: choiceToSubmit,
            scored: result.scored,
            right: result.right,
            correct: result.correct,
            confidence: prev.answers[activeId]?.confidence ?? pendingConfidence,
            revealed: true,
          },
        },
      }));
    } catch (err) {
      setQuestionError(handleApiError(err, 'Could not load answer explanation.'));
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleSelectConfidence = (level: PyqConfidence) => {
    setPendingConfidence(level);
    if (!activeId) return;
    setProgress((prev) => {
      const existing = prev.answers[activeId];
      if (!existing) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [activeId]: {
            ...existing,
            confidence: level,
          },
        },
      };
    });
  };

  const currentFilteredIndex = useMemo(() => {
    if (!activeId) return -1;
    return filteredItems.findIndex((i) => i.id === activeId);
  }, [filteredItems, activeId]);

  const goPrevious = useCallback(() => {
    if (currentFilteredIndex > 0) {
      setActiveId(filteredItems[currentFilteredIndex - 1].id);
    }
  }, [currentFilteredIndex, filteredItems]);

  const goNext = useCallback(() => {
    if (currentFilteredIndex >= 0 && currentFilteredIndex < filteredItems.length - 1) {
      setActiveId(filteredItems[currentFilteredIndex + 1].id);
    }
  }, [currentFilteredIndex, filteredItems]);

  // Keyboard navigation & shortcuts (A-D, 1-4, Arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowleft') {
        e.preventDefault();
        goPrevious();
      } else if (key === 'arrowright') {
        e.preventDefault();
        goNext();
      } else if (key === 'a' || key === 'b' || key === 'c' || key === 'd') {
        const idx = ['a', 'b', 'c', 'd'].indexOf(key);
        if (idx >= 0) void handleSelectOption(idx);
      } else if (key === '1' || key === '2' || key === '3' || key === '4') {
        const conf = CONFIDENCE_OPTIONS[Number(key) - 1];
        if (conf) handleSelectConfidence(conf.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Accuracy & Progress Statistics (strictly exclude unscored/withdrawn/disputed from accuracy)
  const stats = useMemo(() => {
    let attempted = 0;
    let scoredCount = 0;
    let correctCount = 0;
    let wrongCount = 0;
    const confidenceStats: Record<PyqConfidence, { total: number; right: number }> = {
      sure: { total: 0, right: 0 },
      fair: { total: 0, right: 0 },
      unsure: { total: 0, right: 0 },
      guess: { total: 0, right: 0 },
    };

    const bySubject = new Map<string, { subject: string; total: number; done: number }>();
    for (const item of allItems) {
      const subj = item[activeLang].subject || 'General';
      if (!bySubject.has(subj)) {
        bySubject.set(subj, { subject: subj, total: 0, done: 0 });
      }
      const bucket = bySubject.get(subj)!;
      bucket.total += 1;

      const ans = progress.answers[item.id];
      if (ans && (ans.choice !== null || ans.revealed)) {
        bucket.done += 1;
        attempted += 1;
        if (ans.scored && item.scorable) {
          scoredCount += 1;
          if (ans.right) {
            correctCount += 1;
          } else {
            wrongCount += 1;
          }
          if (ans.confidence && confidenceStats[ans.confidence]) {
            confidenceStats[ans.confidence].total += 1;
            if (ans.right) confidenceStats[ans.confidence].right += 1;
          }
        }
      }
    }

    const accuracy = scoredCount > 0 ? Math.round((correctCount / scoredCount) * 100) : null;
    const subjectProgress = Array.from(bySubject.values()).sort((a, b) => b.total - a.total);
    return {
      total: allItems.length,
      attempted,
      scoredCount,
      correctCount,
      wrongCount,
      accuracy,
      confidenceStats,
      subjectProgress,
    };
  }, [allItems, progress.answers, activeLang]);

  const toggleLanguage = (newLang: PyqLanguage) => {
    setProgress((prev) => ({
      ...prev,
      lang: newLang,
      reviewLang: newLang,
    }));
  };

  const toggleShuffle = () => {
    if (shuffledOrder) {
      setShuffledOrder(null);
      return;
    }
    const ids = allItems.map((i) => i.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
  };

  const handleClearProgress = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    setProgress((prev) => ({ ...prev, answers: {} }));
    setReviewCache({});
    setPendingChoice(null);
    setPendingConfidence(undefined);
    setConfirmClear(false);
    setStatusFilter('all');
  };

  const resetAllFilters = () => {
    setSubjectFilter('All');
    setTopicFilter('All');
    setYearFilter('All');
    setStatusFilter('all');
    setSearchInput('');
    setDebouncedSearch('');
  };

  // Language-specific stem, flags & original diagrams
  const stemContent = questionStem ? questionStem[activeLang] : null;
  const activeFigures = questionStem?.figures ?? [];
  const flagSet = new Set(questionStem?.flags ?? []);
  const hasWithdrawn = flagSet.has('withdrawn');
  const hasDisputed = flagSet.has('disputed');
  const hasProvisional = flagSet.has('provisional_key') || flagSet.has('provisional');
  const hasIncompleteEn =
    flagSet.has('english_source_incomplete') || flagSet.has('partial_reasons_en');

  const activeReviewContent = currentReview ? currentReview[reviewLang] : null;

  const isDevanagari = activeLang === 'hi';

  return (
    <div className="min-h-screen bg-[#FFFCF5] text-[#172033]">
      {/* 1. Dark Navy Workspace Header */}
      <header className="border-b border-[#C9972B]/35 bg-[#071D3B] text-[#FFFCF5]">
        <div className="container-shell py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Brand + Mode Title + Attribution */}
            <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
              <Link
                to="/"
                aria-label="Return to RankAstra Home"
                className="inline-flex min-h-[44px] items-center rounded-xl focus-visible:outline-2"
              >
                <RankAstraLogo variant="dark-bg" size="sm" />
              </Link>
              <div className="hidden h-8 w-[1px] bg-[#FFFCF5]/20 sm:block" aria-hidden="true" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-base font-bold text-[#FFFCF5] sm:text-lg">
                    {tier === 'free'
                      ? 'UPSC PYQ Intelligence: Free Sample'
                      : 'UPSC PYQ Intelligence'}
                  </h1>
                  <span className="rounded-md border border-[#C9972B]/50 bg-[#0D2950] px-2 py-0.5 text-[11px] font-semibold text-[#E3B752]">
                    {tier === 'free' ? '300 Questions' : '1995–2026 Full Bank'}
                  </span>
                </div>
                <p className="text-xs text-[#CBD5E1]">
                  Prepared by Dr. Piyush Kumar Maurya
                  {studentName ? ` · Signed in as ${studentName}` : ''}
                </p>
              </div>
            </div>

            {/* Right: Language Switch + Live Score Counters + Logout */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {/* Language Switch */}
              <div
                role="group"
                aria-label="Practice language switch"
                className="inline-flex rounded-xl border border-[#FFFCF5]/20 bg-[#0D2950] p-1"
              >
                <button
                  type="button"
                  onClick={() => toggleLanguage('en')}
                  aria-pressed={activeLang === 'en'}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    activeLang === 'en'
                      ? 'bg-[#C9972B] text-[#071D3B]'
                      : 'text-[#E2E8F0] hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => toggleLanguage('hi')}
                  aria-pressed={activeLang === 'hi'}
                  lang="hi"
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    activeLang === 'hi'
                      ? 'bg-[#C9972B] text-[#071D3B]'
                      : 'text-[#E2E8F0] hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              {/* Answered / Correct / Accuracy Counters */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="rounded-lg border border-[#FFFCF5]/15 bg-[#0D2950] px-2.5 py-1.5">
                  <span className="text-[#CBD5E1]">Answered: </span>
                  <strong className="font-semibold text-[#FFFCF5]" data-testid="pyq-answered-count">
                    {stats.attempted}
                  </strong>
                </div>
                <div className="rounded-lg border border-[#FFFCF5]/15 bg-[#0D2950] px-2.5 py-1.5">
                  <span className="text-[#CBD5E1]">Correct: </span>
                  <strong className="font-semibold text-[#E3B752]" data-testid="pyq-correct-count">
                    {stats.correctCount}
                  </strong>
                </div>
                <div className="rounded-lg border border-[#FFFCF5]/15 bg-[#0D2950] px-2.5 py-1.5">
                  <span className="text-[#CBD5E1]">Accuracy: </span>
                  <strong className="font-semibold text-[#FFFCF5]" data-testid="pyq-accuracy-pct">
                    {stats.accuracy !== null ? `${stats.accuracy}%` : '—'}
                  </strong>
                </div>
              </div>

              {onLogout && (
                <button
                  type="button"
                  onClick={() => void onLogout()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#FFFCF5]/25 px-3 py-1.5 text-xs font-semibold text-[#FFFCF5] transition hover:border-[#C9972B] hover:text-[#E3B752]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 2. Filter Bar */}
      <section aria-label="Question filters" className="border-b border-[#071D3B]/10 bg-white py-3.5 shadow-sm">
        <div className="container-shell">
          <div className="flex items-center justify-between gap-2 md:hidden">
            <p className="text-xs font-semibold text-[#071D3B]">
              Showing {filteredItems.length} of {allItems.length} questions
            </p>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#071D3B]/20 bg-[#F4F7FB] px-3 py-1.5 text-xs font-semibold text-[#071D3B]"
            >
              <Filter className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
              <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters & Search'}</span>
            </button>
          </div>

          <div className={`${mobileFiltersOpen ? 'mt-3 block' : 'hidden'} md:block`}>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
              {/* Subject */}
              <div className="lg:col-span-3">
                <label htmlFor="pyq-subject" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                  Subject
                </label>
                <select
                  id="pyq-subject"
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3 text-xs font-medium text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/40"
                >
                  <option value="All">All Subjects ({allItems.length})</option>
                  {subjectOptions.map(([subj, count]) => (
                    <option key={subj} value={subj}>
                      {subj} ({count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Topic */}
              <div className="lg:col-span-3">
                <label htmlFor="pyq-topic" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                  Topic
                </label>
                <select
                  id="pyq-topic"
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3 text-xs font-medium text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/40"
                >
                  <option value="All">All Topics ({topicOptions.length})</option>
                  {topicOptions.map(([topic, count]) => (
                    <option key={topic} value={topic}>
                      {topic} ({count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Year */}
              <div className="lg:col-span-2">
                <label htmlFor="pyq-year" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                  Year
                </label>
                <select
                  id="pyq-year"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] px-3 text-xs font-medium text-[#172033] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/40"
                >
                  <option value="All">All Years</option>
                  {yearOptions.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className="sm:col-span-2 lg:col-span-4">
                <label htmlFor="pyq-search" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#596579]">
                  Search Questions or ID
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#596579]"
                    aria-hidden="true"
                  />
                  <input
                    id="pyq-search"
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Keyword, concept, or ID (e.g. q1997-83)..."
                    className="min-h-[42px] w-full rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] pl-9 pr-3 text-xs text-[#172033] placeholder-[#596579] focus:border-[#071D3B] focus:outline-none focus:ring-2 focus:ring-[#C9972B]/40"
                  />
                </div>
              </div>
            </div>

            {/* Status Filter Buttons */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#071D3B]/8 pt-3">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Question status filter">
                {(
                  [
                    { id: 'all', label: 'All questions' },
                    { id: 'unattempted', label: 'Not yet attempted' },
                    { id: 'wrong', label: `Previously incorrect (${stats.wrongCount})` },
                    { id: 'tricks', label: 'Questions with elimination tricks' },
                  ] as const
                ).map((pill) => {
                  const active = statusFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setStatusFilter(pill.id)}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[#071D3B] bg-[#071D3B] text-[#FFFCF5]'
                          : 'border-[#071D3B]/12 bg-[#F4F7FB] text-[#071D3B] hover:border-[#C9972B]'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs text-[#596579]">
                <span>
                  Matching <strong className="text-[#071D3B]">{filteredItems.length}</strong> of{' '}
                  {allItems.length}
                </span>
                {(subjectFilter !== 'All' ||
                  topicFilter !== 'All' ||
                  yearFilter !== 'All' ||
                  statusFilter !== 'all' ||
                  searchInput.trim().length > 0) && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="font-semibold text-[#8F620B] hover:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main 72% / 28% Responsive Practice Workspace */}
      <div className="container-shell py-6 sm:py-8">
        {indexLoading ? (
          <div className="rounded-[20px] border border-[#071D3B]/10 bg-white p-10 text-center shadow-institutional">
            <p className="font-serif text-lg font-bold text-[#071D3B]">
              Loading UPSC PYQ Intelligence...
            </p>
            <p className="mt-1 text-xs text-[#596579]">
              Fetching structured question index and syllabus metadata.
            </p>
          </div>
        ) : indexError ? (
          <div className="rounded-[20px] border border-red-200 bg-white p-8 text-center shadow-institutional">
            <AlertCircle className="mx-auto h-8 w-8 text-red-600" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#071D3B]">
              Unable to Load Question Bank
            </h2>
            <p className="mt-1 text-sm text-[#596579]">{indexError}</p>
            <Link
              to={PYQ_ROUTES.landing}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
            >
              <ArrowLeft className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
              <span>Back to PYQ Overview</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* LEFT SIDE (~72% -> 8.6 cols ~ 9/12 on xl, 8/12 on lg) */}
            <div className="min-w-0 lg:col-span-8 xl:col-span-9">
              {filteredItems.length === 0 ? (
                <div className="rounded-[20px] border border-dashed border-[#071D3B]/20 bg-white p-8 text-center shadow-institutional">
                  <BookOpen className="mx-auto h-8 w-8 text-[#8F620B]" aria-hidden="true" />
                  <h2 className="mt-3 font-serif text-xl font-bold text-[#071D3B]">
                    No Questions Match Current Filters
                  </h2>
                  <p className="mt-1 text-sm text-[#596579]">
                    Adjust your subject, topic, year, status or search filters to continue practising.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#071D3B] px-5 py-2.5 text-sm font-semibold text-[#FFFCF5]"
                  >
                    <RotateCcw className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                    <span>Show All Questions</span>
                  </button>
                </div>
              ) : questionLoading && !questionStem ? (
                <div className="rounded-[20px] border border-[#071D3B]/10 bg-white p-8 shadow-institutional">
                  <div className="h-5 w-48 animate-pulse rounded bg-[#F4F7FB]" />
                  <div className="mt-4 h-24 w-full animate-pulse rounded-xl bg-[#F4F7FB]" />
                  <div className="mt-4 space-y-2.5">
                    <div className="h-12 w-full animate-pulse rounded-xl bg-[#F4F7FB]" />
                    <div className="h-12 w-full animate-pulse rounded-xl bg-[#F4F7FB]" />
                    <div className="h-12 w-full animate-pulse rounded-xl bg-[#F4F7FB]" />
                    <div className="h-12 w-full animate-pulse rounded-xl bg-[#F4F7FB]" />
                  </div>
                </div>
              ) : questionError && !questionStem ? (
                <div className="rounded-[20px] border border-red-200 bg-white p-8 text-center shadow-institutional">
                  <AlertCircle className="mx-auto h-7 w-7 text-red-600" aria-hidden="true" />
                  <p className="mt-2 text-sm text-[#172033]">{questionError}</p>
                </div>
              ) : questionStem && stemContent ? (
                <article
                  lang={activeLang}
                  className={`rounded-[20px] border border-[#071D3B]/12 bg-white p-5 shadow-institutional sm:p-7 ${
                    isDevanagari ? 'font-[Noto_Sans_Devanagari,Inter,sans-serif]' : ''
                  }`}
                >
                  {/* Question Metadata Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#071D3B]/10 pb-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-lg bg-[#071D3B] px-2.5 py-1 font-bold text-[#FFFCF5]">
                        UPSC {questionStem.year} &bull; Q{questionStem.number}
                      </span>
                      <span className="rounded-lg bg-[#F4F7FB] px-2.5 py-1 font-semibold text-[#071D3B]">
                        {stemContent.subject}
                      </span>
                      <span className="rounded-lg border border-[#071D3B]/12 bg-white px-2.5 py-1 font-medium text-[#596579]">
                        {stemContent.topic}
                      </span>
                      {stemContent.level && (
                        <span className="rounded-lg border border-[#C9972B]/40 bg-[#FDF8EC] px-2.5 py-1 font-semibold text-[#8F620B]">
                          {stemContent.level}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium text-[#596579]">
                      <span className="font-mono text-[11px]">{questionStem.id}</span>
                      <span>&bull;</span>
                      <span>
                        {currentFilteredIndex + 1} / {filteredItems.length}
                      </span>
                    </div>
                  </div>

                  {/* Honest Edge-Case Banners (Withdrawn / Disputed / Provisional / Incomplete English) */}
                  {(hasWithdrawn ||
                    hasDisputed ||
                    hasProvisional ||
                    (!questionStem.scorable && !hasWithdrawn) ||
                    (activeLang === 'en' && hasIncompleteEn)) && (
                    <div className="mt-4 space-y-2">
                      {hasWithdrawn && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                          <p>
                            <strong>Withdrawn / Dropped Question:</strong> This question is flagged
                            as withdrawn by the official key and is excluded from accuracy calculations.
                          </p>
                        </div>
                      )}

                      {(hasDisputed || (!questionStem.scorable && !hasWithdrawn && !hasProvisional)) && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-[#C9972B]/45 bg-[#FDF8EC] px-4 py-3 text-xs text-[#071D3B]">
                          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8F620B]" aria-hidden="true" />
                          <p>
                            <strong>Review Only ({hasDisputed ? 'Disputed Key' : 'Non-Scored'}):</strong>{' '}
                            Practise and inspect explanations freely; this question is excluded from
                            your official accuracy score.
                          </p>
                        </div>
                      )}

                      {hasProvisional && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-950">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                          <p>
                            <strong>Provisional Key Notice:</strong> Key verification for this paper
                            remains provisional pending final commission release (excluded from
                            confirmed accuracy score).
                          </p>
                        </div>
                      )}

                      {activeLang === 'en' && hasIncompleteEn && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#071D3B]/15 bg-[#F4F7FB] px-4 py-2.5 text-xs text-[#172033]">
                          <span>
                            The English stem/diagram in the source edition may be abbreviated; full
                            text is available in हिन्दी.
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleLanguage('hi')}
                            className="font-semibold text-[#8F620B] hover:underline"
                            lang="hi"
                          >
                            हिन्दी में देखें
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Stem */}
                  <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-[#172033] sm:text-[17px]">
                    {stemContent.stem}
                  </div>

                  {/* Original Figures / Diagrams */}
                  {activeFigures.length > 0 && (
                    <div className="mt-5 space-y-3">
                      {activeFigures.map((fig) => (
                        <figure
                          key={fig}
                          className="overflow-hidden rounded-2xl border border-[#071D3B]/12 bg-white p-3 text-center"
                        >
                          <img
                            src={pyqApi.getFigureUrl(tier, fig)}
                            alt={`Diagram for UPSC ${questionStem.year} Question ${questionStem.number}`}
                            className="mx-auto max-h-[380px] w-auto max-w-full rounded-lg object-contain"
                          />
                        </figure>
                      ))}
                    </div>
                  )}

                  {/* Four Selectable Options A, B, C, D */}
                  <div className="mt-6 space-y-2.5" role="radiogroup" aria-label="Answer options">
                    {OPTION_LETTERS.map((letter, idx) => {
                      const optionText = stemContent.options[idx] ?? '';
                      const isSelected = (currentSaved?.choice ?? pendingChoice) === idx;
                      const isCorrectOpt = isRevealed && currentReview?.correct === idx;
                      const isWrongSelected =
                        isRevealed &&
                        currentReview?.scored &&
                        isSelected &&
                        currentReview.correct !== idx;

                      let btnStyle =
                        'border-[#071D3B]/15 bg-[#FFFCF5] text-[#172033] hover:border-[#C9972B] hover:bg-[#FDF8EC]';
                      let badgeStyle = 'bg-[#F4F7FB] text-[#071D3B] border-[#071D3B]/15';

                      if (isCorrectOpt) {
                        btnStyle = 'border-emerald-600 bg-emerald-50/90 text-emerald-950';
                        badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                      } else if (isWrongSelected) {
                        btnStyle = 'border-rose-500 bg-rose-50/90 text-rose-950';
                        badgeStyle = 'bg-rose-600 text-white border-rose-600';
                      } else if (isSelected) {
                        btnStyle = 'border-[#071D3B] bg-[#F4F7FB] text-[#071D3B]';
                        badgeStyle = 'bg-[#071D3B] text-[#FFFCF5] border-[#071D3B]';
                      }

                      return (
                        <button
                          key={letter}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={submittingAnswer}
                          onClick={() => void handleSelectOption(idx)}
                          className={`flex min-h-[52px] w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition ${btnStyle}`}
                        >
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${badgeStyle}`}
                          >
                            {letter}
                          </span>
                          <span className="flex-1 text-sm leading-relaxed sm:text-[15px]">
                            {optionText.trim() ? (
                              optionText
                            ) : (
                              <span className="italic text-[#596579]">
                                Option {letter} (refer to diagram / figure above)
                              </span>
                            )}
                          </span>
                          {isCorrectOpt && (
                            <CheckCircle2
                              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                          )}
                          {isWrongSelected && (
                            <XCircle
                              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Confidence Selection */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#071D3B]/10 pt-4">
                    <span className="text-xs font-semibold text-[#596579]">Confidence:</span>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select confidence level">
                      {CONFIDENCE_OPTIONS.map((conf, i) => {
                        const chosen = (currentSaved?.confidence ?? pendingConfidence) === conf.id;
                        return (
                          <button
                            key={conf.id}
                            type="button"
                            onClick={() => handleSelectConfidence(conf.id)}
                            aria-pressed={chosen}
                            className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-medium transition ${
                              chosen
                                ? 'border-[#C9972B] bg-[#FDF8EC] font-semibold text-[#071D3B]'
                                : 'border-[#071D3B]/12 bg-white text-[#596579] hover:border-[#071D3B]/35 hover:text-[#071D3B]'
                            }`}
                          >
                            <span className="mr-1 text-[10px] opacity-60">{i + 1}.</span>
                            {conf.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Navigation Buttons: Previous | Show Answer | Next Question */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#071D3B]/10 pt-5">
                    <button
                      type="button"
                      onClick={goPrevious}
                      disabled={currentFilteredIndex <= 0}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#071D3B]/20 bg-white px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:border-[#071D3B] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleShowAnswer()}
                      disabled={submittingAnswer}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#C9972B] bg-[#FDF8EC] px-4 py-2 text-xs font-semibold text-[#071D3B] transition hover:bg-[#F7E8C4] sm:text-sm"
                    >
                      <Eye className="h-4 w-4 text-[#8F620B]" aria-hidden="true" />
                      <span>{submittingAnswer ? 'Loading...' : isRevealed ? 'Answer Shown' : 'Show Answer'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={goNext}
                      disabled={
                        currentFilteredIndex < 0 || currentFilteredIndex >= filteredItems.length - 1
                      }
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#071D3B] px-5 py-2 text-xs font-semibold text-[#FFFCF5] transition hover:bg-[#0D2950] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4 text-[#C9972B]" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Answer Explanation & Elimination Review Panel */}
                  {isRevealed && currentReview && activeReviewContent && (
                    <section
                      aria-label="Answer explanation and elimination review"
                      lang={reviewLang}
                      className={`mt-6 rounded-2xl border border-[#071D3B]/15 bg-[#F4F7FB] p-4 sm:p-6 ${
                        reviewLang === 'hi' ? 'font-[Noto_Sans_Devanagari,Inter,sans-serif]' : ''
                      }`}
                    >
                      {/* Result Header + Verification Label + Solution Language Toggle */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#071D3B]/10 pb-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {currentReview.scored ? (
                            currentReview.right ? (
                              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Correct Answer
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white">
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                Incorrect
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#8F620B] px-3 py-1 text-xs font-bold text-white">
                              Review Only (Unscored)
                            </span>
                          )}

                          {currentReview.correct !== null && (
                            <span className="rounded-lg border border-[#071D3B]/15 bg-white px-2.5 py-1 text-xs font-bold text-[#071D3B]">
                              Official Answer: ({OPTION_LETTERS[currentReview.correct]})
                            </span>
                          )}

                          {activeReviewContent.source && (
                            <span className="rounded-lg border border-[#C9972B]/40 bg-[#FDF8EC] px-2.5 py-1 text-[11px] font-semibold text-[#8F620B]">
                              {activeReviewContent.source}
                              {activeReviewContent.kind ? ` · ${activeReviewContent.kind}` : ''}
                            </span>
                          )}
                        </div>

                        {/* Explanation Language Switch */}
                        <button
                          type="button"
                          onClick={() =>
                            setProgress((prev) => ({
                              ...prev,
                              reviewLang: prev.reviewLang === 'en' ? 'hi' : 'en',
                            }))
                          }
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#071D3B]/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#071D3B] hover:border-[#C9972B]"
                        >
                          <Languages className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                          <span>
                            {reviewLang === 'en' ? 'Explanation: EN → हिन्दी' : 'व्याख्या: HI → English'}
                          </span>
                        </button>
                      </div>

                      {/* Withdrawal note if present */}
                      {activeReviewContent.withdrawal && (
                        <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                          <strong>Commission Notice:</strong> {activeReviewContent.withdrawal}
                        </div>
                      )}

                      {/* Why Right / Why Wrong per option */}
                      {activeReviewContent.why &&
                        activeReviewContent.why.some((t) => t && t.trim().length > 0) && (
                          <div className="mt-4">
                            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#071D3B]">
                              Option-by-Option Breakdown
                            </h3>
                            <div className="mt-2.5 space-y-2">
                              {activeReviewContent.why.map((text, idx) => {
                                if (!text || !text.trim()) return null;
                                const optLetter = OPTION_LETTERS[idx] || String(idx + 1);
                                const isOptCorrect = currentReview.correct === idx;
                                return (
                                  <div
                                    key={`${optLetter}-${idx}`}
                                    className={`rounded-xl border p-3.5 text-sm leading-relaxed ${
                                      isOptCorrect
                                        ? 'border-emerald-300 bg-white'
                                        : 'border-[#071D3B]/10 bg-white/80'
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                                      <span
                                        className={`inline-flex h-6 w-6 items-center justify-center rounded-md ${
                                          isOptCorrect
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-[#071D3B]/10 text-[#071D3B]'
                                        }`}
                                      >
                                        {optLetter}
                                      </span>
                                      <span
                                        className={
                                          isOptCorrect ? 'text-emerald-800' : 'text-[#596579]'
                                        }
                                      >
                                        {isOptCorrect ? 'Why Correct' : 'Why Incorrect'}
                                      </span>
                                    </div>
                                    <p className="mt-1.5 whitespace-pre-line text-sm text-[#172033]">
                                      {text}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                      {/* Step-by-Step Elimination Tricks */}
                      {activeReviewContent.steps && activeReviewContent.steps.length > 0 && (
                        <div className="mt-4 rounded-xl border border-[#C9972B]/40 bg-[#FDF8EC] p-4">
                          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#8F620B]">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Step-by-Step Elimination Techniques</span>
                          </h3>
                          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#172033]">
                            {activeReviewContent.steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {/* Revision Priority, Traps & Additional UPSC Facts */}
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {activeReviewContent.revision && (
                          <div className="rounded-xl border border-[#071D3B]/10 bg-white p-3.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8F620B]">
                              Revision Priority
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#172033]">
                              {activeReviewContent.revision}
                            </p>
                          </div>
                        )}

                        {activeReviewContent.traps && (
                          <div className="rounded-xl border border-[#071D3B]/10 bg-white p-3.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8F620B]">
                              Common Exam Trap
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#172033]">
                              {activeReviewContent.traps}
                            </p>
                          </div>
                        )}
                      </div>

                      {Array.isArray(activeReviewContent.facts) &&
                        activeReviewContent.facts.length > 0 && (
                          <div className="mt-3 rounded-xl border border-[#071D3B]/10 bg-white p-3.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#071D3B]">
                              Additional UPSC Facts &amp; Context
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#172033]">
                              {activeReviewContent.facts.map((fact, idx) => (
                                <li key={idx}>{fact}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                      {(activeReviewContent.related || activeReviewContent.note || stemContent.page) && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#596579]">
                          <span>
                            {activeReviewContent.related ? `Related: ${activeReviewContent.related}` : ''}
                            {activeReviewContent.note ? ` · Note: ${activeReviewContent.note}` : ''}
                          </span>
                          {stemContent.page && <span>Source Page {stemContent.page}</span>}
                        </div>
                      )}
                    </section>
                  )}
                </article>
              ) : null}
            </div>

            {/* RIGHT SIDE (~28% -> 4/12 on lg, 3/12 on xl) — Progress Rail */}
            <aside aria-label="Your Progress" className="space-y-4 lg:col-span-4 xl:col-span-3">
              <div className="rounded-[20px] border border-[#071D3B]/12 bg-white p-5 shadow-institutional">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-[#071D3B]">Your Progress</h2>
                  <button
                    type="button"
                    onClick={() => setShowSummary((s) => !s)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#F4F7FB] px-2.5 py-1 text-xs font-semibold text-[#071D3B] hover:bg-[#FDF8EC]"
                  >
                    <BarChart3 className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                    <span>{showSummary ? 'Hide Summary' : 'Summary'}</span>
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-medium text-[#596579]">
                    <span>
                      {stats.attempted} / {stats.total} attempted
                    </span>
                    <span className="font-semibold text-[#071D3B]">
                      {stats.total > 0 ? Math.round((stats.attempted / stats.total) * 100) : 0}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F4F7FB]">
                    <div
                      className="h-full rounded-full bg-[#C9972B] transition-all duration-300"
                      style={{
                        width: `${stats.total > 0 ? Math.min(100, (stats.attempted / stats.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-[#596579]">
                    Scored accuracy: <strong className="text-[#071D3B]">{stats.correctCount}</strong> /{' '}
                    {stats.scoredCount}
                    {stats.accuracy !== null ? ` (${stats.accuracy}%)` : ''}
                  </p>
                </div>

                {/* Optional Summary Calibration Drawer */}
                {showSummary && (
                  <div className="mt-4 rounded-xl border border-[#C9972B]/40 bg-[#FFFCF5] p-3.5 text-xs">
                    <p className="font-bold text-[#071D3B]">Confidence Calibration</p>
                    <div className="mt-2 space-y-1.5">
                      {CONFIDENCE_OPTIONS.map((conf) => {
                        const row = stats.confidenceStats[conf.id];
                        const acc = row.total > 0 ? Math.round((row.right / row.total) * 100) : null;
                        return (
                          <div key={conf.id} className="flex items-center justify-between text-[11px]">
                            <span className="text-[#596579]">{conf.shortLabel}</span>
                            <span className="font-semibold text-[#071D3B]">
                              {row.right}/{row.total} {acc !== null ? `(${acc}%)` : ''}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {stats.wrongCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setStatusFilter('wrong')}
                        className="mt-3 w-full rounded-lg bg-[#071D3B] px-3 py-1.5 text-[11px] font-semibold text-[#FFFCF5]"
                      >
                        Practise {stats.wrongCount} Incorrect Question{stats.wrongCount > 1 ? 's' : ''}
                      </button>
                    )}
                  </div>
                )}

                {/* Subject-wise Completion */}
                <div className="mt-5 border-t border-[#071D3B]/10 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#596579]">
                    Subject-wise Completion
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {stats.subjectProgress.map((sp) => {
                      const pct = sp.total > 0 ? Math.round((sp.done / sp.total) * 100) : 0;
                      const isCurrentSubject = subjectFilter === sp.subject;
                      return (
                        <button
                          key={sp.subject}
                          type="button"
                          onClick={() =>
                            setSubjectFilter((prev) => (prev === sp.subject ? 'All' : sp.subject))
                          }
                          className={`block w-full rounded-xl border p-2.5 text-left transition ${
                            isCurrentSubject
                              ? 'border-[#C9972B] bg-[#FDF8EC]'
                              : 'border-[#071D3B]/8 bg-[#F4F7FB]/60 hover:border-[#071D3B]/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-semibold text-[#071D3B]">
                              {sp.subject}
                            </span>
                            <span className="shrink-0 text-[11px] text-[#596579]">
                              {sp.done}/{sp.total}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
                            <div
                              className="h-full rounded-full bg-[#071D3B]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Shuffle Questions & Clear Progress */}
                <div className="mt-5 flex flex-col gap-2 border-t border-[#071D3B]/10 pt-4">
                  <button
                    type="button"
                    onClick={toggleShuffle}
                    className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      shuffledOrder
                        ? 'border-[#C9972B] bg-[#FDF8EC] text-[#071D3B]'
                        : 'border-[#071D3B]/15 bg-white text-[#071D3B] hover:border-[#071D3B]'
                    }`}
                  >
                    <Shuffle className="h-3.5 w-3.5 text-[#8F620B]" aria-hidden="true" />
                    <span>{shuffledOrder ? 'Restore Year Order' : 'Shuffle Questions'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearProgress}
                    className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      confirmClear
                        ? 'border-rose-500 bg-rose-50 text-rose-700'
                        : 'border-[#071D3B]/15 bg-white text-[#596579] hover:border-rose-300 hover:text-rose-700'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{confirmClear ? 'Click Again to Clear All' : 'Clear Progress'}</span>
                  </button>
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-[#596579]">
                  Progress saves automatically on this device. Keyboard shortcuts: A–D (option), 1–4
                  (confidence), ← / → (navigate).
                </p>
              </div>
            </aside>
          </div>
        )}

        {/* Bottom CTA on Free Sample */}
        {tier === 'free' && (
          <div className="mt-8 rounded-[20px] border-2 border-[#C9972B]/60 bg-[#071D3B] p-6 text-[#FFFCF5] shadow-elevated sm:p-8">
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3B752]">
                  Complete Bilingual Archive · 1995–2026
                </p>
                <h2 className="mt-1 font-serif text-xl font-bold text-[#FFFCF5] sm:text-2xl">
                  Ready for All 3,657 UPSC Prelims Questions?
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                  Practise all 7 subjects and 171 topics across 32 years with bilingual explanations,
                  diagrams and step-by-step elimination tricks.
                </p>
              </div>

              <Link
                to={PYQ_ROUTES.register}
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#C9972B] px-6 py-3 text-sm font-semibold text-[#071D3B] shadow-sm transition hover:bg-[#D9AC4A]"
              >
                <span>Unlock Full Access — ₹99</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
