import { NextFunction, Request, Response } from 'express';
import { Testimonial } from '../models/Testimonial.js';

export const getTestimonials = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Only genuine, verified and published testimonials are ever returned.
    const testimonials = await Testimonial.find({ isPublished: true, isVerified: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: testimonials,
    });
  } catch (error) {
    next(error);
  }
};
