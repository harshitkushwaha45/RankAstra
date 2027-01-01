import { NextFunction, Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
import {
  IStudyResource,
  RESOURCE_CATEGORIES,
  ResourceCategory,
  StudyResource,
} from '../models/StudyResource.js';
import { AppError } from '../middleware/errorHandler.js';

export const getResources = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    const filter: FilterQuery<IStudyResource> = { isPublished: true };

    if (category && category !== 'All' && (RESOURCE_CATEGORIES as readonly string[]).includes(category)) {
      filter.category = category as ResourceCategory;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { description: regex }, { examRelevance: regex }, { category: regex }];
    }

    const [resources, categoryStats] = await Promise.all([
      StudyResource.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean(),
      StudyResource.aggregate([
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
        resources,
        total: resources.length,
        categoryCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getResourceBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { slug } = req.params;
    const resource = await StudyResource.findOne({ slug, isPublished: true }).lean();

    if (!resource) {
      throw new AppError('The requested study resource could not be found.', 404, 'RESOURCE_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: resource,
    });
  } catch (error) {
    next(error);
  }
};
