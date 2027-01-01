import { NextFunction, Request, Response } from 'express';
import { MentorshipPlan } from '../models/MentorshipPlan.js';

export const getPlans = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const plans = await MentorshipPlan.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};
