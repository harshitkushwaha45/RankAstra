import { NextFunction, Request, Response } from 'express';
import mongoose, { FilterQuery } from 'mongoose';
import { z } from 'zod';
import { ARTICLE_CATEGORIES, Article, ArticleCategory, IArticle } from '../models/Article.js';
import { AppError } from '../middleware/errorHandler.js';

export const getArticles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const pageRaw = typeof req.query.page === 'string' ? Number.parseInt(req.query.page, 10) : 1;
    const limitRaw = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 6;

    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 && limitRaw <= 24 ? limitRaw : 6;

    const filter: FilterQuery<IArticle> = { isPublished: true, isSample: { $ne: true } };

    if (category && category !== 'All' && (ARTICLE_CATEGORIES as readonly string[]).includes(category)) {
      filter.category = category as ArticleCategory;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }, { examPaperRelevance: regex }];
    }

    const [articles, total, categoryStats] = await Promise.all([
      Article.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Article.countDocuments(filter),
      Article.aggregate([
        { $match: { isPublished: true, isSample: { $ne: true } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const categoryCounts: Record<string, number> = {};
    for (const row of categoryStats) {
      categoryCounts[row._id as string] = row.count as number;
    }

    res.status(200).json({
      success: true,
      data: {
        articles,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
        categoryCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getArticleBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { slug } = req.params;
    const article = await Article.findOne({
      slug,
      isPublished: true,
      isSample: { $ne: true },
    }).lean();

    if (!article) {
      throw new AppError('The requested Current Affairs article could not be found.', 404, 'ARTICLE_NOT_FOUND');
    }

    const relatedArticles = await Article.find({
      isPublished: true,
      isSample: { $ne: true },
      slug: { $ne: article.slug },
    })
      .sort({ publishedAt: -1 })
      .limit(3)
      .select('slug title excerpt category publishedAt readingTimeMinutes isSample')
      .lean();

    res.status(200).json({
      success: true,
      data: {
        article,
        relatedArticles,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createArticleSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters.').max(180),
  category: z.enum(ARTICLE_CATEGORIES),
  examPaperRelevance: z
    .string()
    .trim()
    .max(140)
    .optional()
    .transform((v) => v || 'UPSC CSE Prelims & Mains'),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters.').max(420),
  body: z.string().trim().min(20, 'Article body must be at least 20 characters.').max(40000),
  keyTakeawaysText: z.string().trim().max(4000).optional().default(''),
  tagsText: z.string().trim().max(400).optional().default(''),
  authorName: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => v || 'Dr. Piyush Kumar Maurya'),
  publishedAt: z.string().trim().optional().default(''),
  pdfUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default('')
    .refine(
      (v) => !v || v.startsWith('/') || v.startsWith('https://') || v.startsWith('http://'),
      'PDF URL must start with / or https://'
    ),
});

const slugifyTitle = (value: string): string => {
  const base = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return base || `article-${Date.now()}`;
};

export const adminListArticles = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const articles = await Article.find({})
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(100)
      .select('slug title category examPaperRelevance publishedAt readingTimeMinutes isSample isPublished authorName createdAt')
      .lean();

    res.status(200).json({
      success: true,
      data: { articles },
    });
  } catch (error) {
    next(error);
  }
};

export const adminCreateArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const parsed = createArticleSchema.parse(req.body);

    const paragraphs = parsed.body
      .split(/\r?\n\s*\r?\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const content =
      paragraphs.length > 0
        ? paragraphs
        : parsed.body
            .split(/\r?\n+/)
            .map((p) => p.trim())
            .filter(Boolean);

    const keyTakeaways = parsed.keyTakeawaysText
      .split(/\r?\n+/)
      .map((item) => item.replace(/^[-•*\d.)\s]+/, '').trim())
      .filter(Boolean)
      .slice(0, 12);

    const tags = parsed.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);

    const wordCount = content.join(' ').split(/\s+/).filter(Boolean).length;
    const readingTimeMinutes = Math.max(1, Math.round(wordCount / 180));

    let publishedDate = new Date();
    if (parsed.publishedAt) {
      const candidate = new Date(parsed.publishedAt);
      if (!Number.isNaN(candidate.getTime())) {
        publishedDate = candidate;
      }
    }

    const baseSlug = slugifyTitle(parsed.title);
    let slug = baseSlug;
    let suffix = 2;
    while (await Article.exists({ slug })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const created = await Article.create({
      slug,
      title: parsed.title,
      excerpt: parsed.excerpt,
      content,
      keyTakeaways,
      examPaperRelevance: parsed.examPaperRelevance,
      category: parsed.category,
      tags,
      publishedAt: publishedDate,
      readingTimeMinutes,
      pdfUrl: parsed.pdfUrl || '',
      isSample: false,
      isPublished: true,
      authorName: parsed.authorName,
    });

    res.status(201).json({
      success: true,
      data: { article: created },
    });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteArticle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = String(req.params.id || '').trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid article identifier.', 400, 'INVALID_ARTICLE_ID');
    }

    const deleted = await Article.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError('Article not found.', 404, 'ARTICLE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: { id: deleted._id, slug: deleted.slug },
    });
  } catch (error) {
    next(error);
  }
};
