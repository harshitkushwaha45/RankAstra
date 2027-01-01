import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { PyqArchiveQuestion } from '../models/PyqArchiveQuestion.js';
import { PyqFigure } from '../models/PyqFigure.js';
import { IPyqLanguageContent, PyqQuestion } from '../models/PyqQuestion.js';

interface RawBankRecord {
  id: string;
  year: number;
  number: number;
  free: boolean;
  correct: number | null;
  figures: string[];
  flags: string[];
  scorable: boolean;
  en: IPyqLanguageContent;
  hi: IPyqLanguageContent;
}

interface RawEnglishOnlyRecord {
  id: string;
  year: number;
  number: number;
  free: boolean;
  correct: number | null;
  figures: string[];
  flags: string[];
  scorable: boolean;
  en: Record<string, unknown>;
}

const loadJson = <T>(filePath: string): T => {
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
};

const parseAuditIds = (csvPath: string): string[] => {
  if (!fs.existsSync(csvPath)) return [];
  const raw = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);
  // Skip CSV header
  return lines.slice(1).map((line) => {
    const firstComma = line.indexOf(',');
    return (firstComma >= 0 ? line.slice(0, firstComma) : line).replace(/^"|"$/g, '').trim();
  });
};

export interface ImportSummary {
  dryRun: boolean;
  bookEdition: string;
  archiveEdition: string;
  bilingualCount: number;
  scorableCount: number;
  reviewOnlyCount: number;
  withdrawnCount: number;
  disputedCount: number;
  incompleteEnglishCount: number;
  figuresCount: number;
  questionsWithFigures: number;
  proposedFreeCount: number;
  archiveCount: number;
  auditCsvCount: number;
  yearsCount: number;
  topicsCount: number;
  subjectBreakdown: Record<string, { total: number; scored: number; review: number; proposedFree: number }>;
  dbWrites?: {
    bilingualUpserted: number;
    bilingualModified: number;
    archiveUpserted: number;
    archiveModified: number;
    figuresUpserted: number;
    figuresModified: number;
  };
}

export const runPyqImport = async (options: { dryRun: boolean }): Promise<ImportSummary> => {
  const dataDir = env.pyqDataDir;
  const bankPath = path.join(dataDir, 'bank.json');
  const freePath = path.join(dataDir, 'proposed-free.json');
  const englishOnlyPath = path.join(dataDir, 'english-only.json');
  const auditPath = path.join(dataDir, 'audit.csv');
  const figuresDir = path.join(dataDir, 'figures');

  assert.ok(fs.existsSync(bankPath), `Missing private bank.json at ${bankPath}`);
  assert.ok(fs.existsSync(freePath), `Missing private proposed-free.json at ${freePath}`);
  assert.ok(fs.existsSync(englishOnlyPath), `Missing private english-only.json at ${englishOnlyPath}`);

  const rows = loadJson<RawBankRecord[]>(bankPath);
  const sampleIds = loadJson<string[]>(freePath);
  const archiveRows = loadJson<RawEnglishOnlyRecord[]>(englishOnlyPath);
  const auditIds = parseAuditIds(auditPath);

  assert.equal(rows.length, 3657, 'Expected exactly 3,657 bilingual records');
  assert.equal(sampleIds.length, 300, 'Expected exactly 300 proposed free IDs');
  assert.equal(new Set(sampleIds).size, 300, 'Proposed free IDs must be unique');
  assert.equal(archiveRows.length, 338, 'Expected exactly 338 English-only archive records');

  const byId = new Map<string, RawBankRecord>();
  const sampleSet = new Set(sampleIds);
  const years = new Set<number>();
  const topics = new Set<string>();
  const figuresSet = new Set<string>();
  const subjectBreakdown: Record<
    string,
    { total: number; scored: number; review: number; proposedFree: number }
  > = {};

  let scorableCount = 0;
  let reviewOnlyCount = 0;
  let withdrawnCount = 0;
  let disputedCount = 0;
  let incompleteEnglishCount = 0;
  let questionsWithFigures = 0;

  for (const row of rows) {
    assert.ok(!byId.has(row.id), `Duplicate question ID in bank.json: ${row.id}`);
    assert.equal(row.id, `q${row.year}-${row.number}`, `Mismatched ID ${row.id}`);
    assert.equal(row.free, false, `Expected free=false default on ${row.id}`);
    assert.equal(row.scorable, row.flags.length === 0, `Invalid scorable flag on ${row.id}`);

    if (row.correct === null) {
      assert.ok(row.flags.includes('withdrawn'), `Null correct must be withdrawn on ${row.id}`);
    } else {
      assert.ok(Number.isInteger(row.correct) && row.correct >= 0 && row.correct <= 3, row.id);
    }

    for (const langKey of ['en', 'hi'] as const) {
      const lang = row[langKey];
      assert.ok(
        lang.subject && lang.topic && lang.level && lang.stem && lang.source && lang.page && lang.endPage >= lang.page,
        `Incomplete ${langKey} fields on ${row.id}`
      );
      assert.equal(lang.options.length, 4, `Expected 4 options on ${row.id}.${langKey}`);
      assert.ok(
        lang.options.every(Boolean) || row.figures.length > 0,
        `Blank options without figure on ${row.id}.${langKey}`
      );
      assert.equal(lang.why.length, 4, `Expected 4 option explanations on ${row.id}.${langKey}`);
      if (row.scorable) {
        assert.ok(lang.why.every(Boolean), `Scorable record missing explanation on ${row.id}.${langKey}`);
      }
      assert.ok(Array.isArray(lang.steps) && lang.facts.length === 3, `Facts check failed on ${row.id}.${langKey}`);
    }

    if (row.figures.length > 0) questionsWithFigures++;
    for (const fig of row.figures) {
      assert.ok(/^q\d{4}-\d+-\d+\.(jpeg|png)$/.test(fig) && fig.startsWith(`${row.id}-`), `Bad figure ${fig}`);
      const figPath = path.join(figuresDir, fig);
      assert.ok(fs.existsSync(figPath) && fs.statSync(figPath).size > 0, `Missing figure file ${figPath}`);
      figuresSet.add(fig);
    }

    byId.set(row.id, row);
    years.add(row.year);
    topics.add(`${row.en.subject}/${row.en.topic}`);

    if (row.scorable) scorableCount++;
    else reviewOnlyCount++;
    if (row.flags.includes('withdrawn')) withdrawnCount++;
    if (row.flags.includes('disputed')) disputedCount++;
    if (row.flags.includes('english_source_incomplete')) incompleteEnglishCount++;

    const subj = row.en.subject;
    if (!subjectBreakdown[subj]) {
      subjectBreakdown[subj] = { total: 0, scored: 0, review: 0, proposedFree: 0 };
    }
    subjectBreakdown[subj].total++;
    if (row.scorable) subjectBreakdown[subj].scored++;
    else subjectBreakdown[subj].review++;
  }

  for (const id of sampleIds) {
    const item = byId.get(id);
    assert.ok(item && item.scorable, `Proposed free ID invalid or unscorable: ${id}`);
    subjectBreakdown[item.en.subject].proposedFree++;
  }

  const proposedCounts = Object.values(subjectBreakdown).map((s) => s.proposedFree);
  assert.deepEqual(proposedCounts, [50, 50, 50, 50, 50, 50, 0], 'Expected 50 free per first 6 subjects');

  // Verify English-only archive disjointness and audit.csv reconciliation
  const combinedIds = new Set<string>(byId.keys());
  for (const eo of archiveRows) {
    assert.ok(!byId.has(eo.id), `Archive ID collides with bilingual bank: ${eo.id}`);
    combinedIds.add(eo.id);
  }
  assert.equal(combinedIds.size, 3995, 'Expected 3,657 + 338 = 3,995 unique IDs');
  if (auditIds.length > 0) {
    assert.equal(auditIds.length, 3995, 'audit.csv row count must equal 3,995');
    for (const id of auditIds) {
      assert.ok(combinedIds.has(id), `audit.csv ID ${id} missing from JSON sources`);
    }
  }

  const summary: ImportSummary = {
    dryRun: options.dryRun,
    bookEdition: env.pyqBookEdition,
    archiveEdition: env.pyqArchiveEdition,
    bilingualCount: rows.length,
    scorableCount,
    reviewOnlyCount,
    withdrawnCount,
    disputedCount,
    incompleteEnglishCount,
    figuresCount: figuresSet.size,
    questionsWithFigures,
    proposedFreeCount: sampleIds.length,
    archiveCount: archiveRows.length,
    auditCsvCount: auditIds.length,
    yearsCount: years.size,
    topicsCount: topics.size,
    subjectBreakdown,
  };

  if (options.dryRun) {
    return summary;
  }

  await connectDatabase();
  await PyqQuestion.syncIndexes();
  await PyqArchiveQuestion.syncIndexes();
  await PyqFigure.syncIndexes();

  const bilingualOps = rows.map((row) => ({
    updateOne: {
      filter: { bookEdition: env.pyqBookEdition, questionId: row.id },
      update: {
        $set: {
          year: row.year,
          number: row.number,
          correct: row.correct,
          scorable: row.scorable,
          flags: row.flags,
          figures: row.figures,
          hasTrick: row.en.steps.length > 0 || row.hi.steps.length > 0,
          isProposedFree: sampleSet.has(row.id),
          en: row.en,
          hi: row.hi,
        },
        $setOnInsert: {
          bookEdition: env.pyqBookEdition,
          questionId: row.id,
          isApprovedFree: false,
        },
      },
      upsert: true,
    },
  }));

  const archiveOps = archiveRows.map((row) => ({
    updateOne: {
      filter: { bookEdition: env.pyqArchiveEdition, questionId: row.id },
      update: {
        $set: {
          year: row.year,
          number: row.number,
          correct: row.correct,
          scorable: row.scorable,
          flags: row.flags,
          figures: row.figures,
          en: row.en,
        },
        $setOnInsert: {
          bookEdition: env.pyqArchiveEdition,
          questionId: row.id,
        },
      },
      upsert: true,
    },
  }));

  const figureOps = Array.from(figuresSet).map((figName) => {
    const ext = figName.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const buf = fs.readFileSync(path.join(figuresDir, figName));
    return {
      updateOne: {
        filter: { filename: figName },
        update: {
          $set: {
            contentType: ext,
            data: buf,
            sizeBytes: buf.length,
          },
          $setOnInsert: {
            filename: figName,
          },
        },
        upsert: true,
      },
    };
  });

  const bilingualRes = await PyqQuestion.bulkWrite(bilingualOps, { ordered: false });
  const archiveRes = await PyqArchiveQuestion.bulkWrite(archiveOps, { ordered: false });
  const figureRes = await PyqFigure.bulkWrite(figureOps, { ordered: false });

  summary.dbWrites = {
    bilingualUpserted: bilingualRes.upsertedCount,
    bilingualModified: bilingualRes.modifiedCount,
    archiveUpserted: archiveRes.upsertedCount,
    archiveModified: archiveRes.modifiedCount,
    figuresUpserted: figureRes.upsertedCount,
    figuresModified: figureRes.modifiedCount,
  };

  return summary;
};

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('importPyq.ts') || process.argv[1].endsWith('importPyq.js'));

if (isDirectRun) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run') || !args.includes('--write');

  runPyqImport({ dryRun })
    .then(async (summary) => {
      console.log(JSON.stringify(summary, null, 2));
      if (!dryRun) {
        await mongoose.disconnect();
      }
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[PYQ Import] Failed:', err);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}
