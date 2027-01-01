import { NextFunction, Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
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

    const filter: FilterQuery<IArticle> = { isPublished: true };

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
        { $match: { isPublished: true } },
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
    const article = await Article.findOne({ slug, isPublished: true }).lean();

    if (!article) {
      throw new AppError('The requested Current Affairs article could not be found.', 404, 'ARTICLE_NOT_FOUND');
    }

    const relatedArticles = await Article.find({
      isPublished: true,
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
