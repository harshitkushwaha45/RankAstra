import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { api } from '@/services/api';
import { TestimonialData } from '@/types';
import { SectionHeading } from '@/components/ui/SectionHeading';

/**
 * Student Testimonials Carousel
 * Strictly hidden in production until genuine, verified testimonials are supplied.
 */
export const TestimonialsSection: React.FC = () => {
  const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .getTestimonials()
      .then((items) => {
        if (active && Array.isArray(items)) {
          setTestimonials(items);
        }
      })
      .catch(() => {
        // Keep hidden when unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  if (testimonials.length === 0) {
    return null;
  }

  const current = testimonials[currentIndex] || testimonials[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Aspirant testimonials"
      className="border-b border-[#071D3B]/10 bg-[#F4F7FB] py-16 sm:py-20"
    >
      <div className="container-shell">
        <SectionHeading
          eyebrow="Aspirant Perspectives"
          title="Mentorship Experiences"
        />

        <div className="mx-auto mt-10 max-w-3xl rounded-[20px] border border-[#071D3B]/12 bg-white p-6 sm:p-10 shadow-institutional">
          <Quote className="h-8 w-8 text-[#C9972B]" aria-hidden="true" />
          <blockquote className="mt-4 font-serif text-lg leading-relaxed text-[#071D3B] sm:text-xl">
            &ldquo;{current.feedback}&rdquo;
          </blockquote>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#071D3B]/10 pt-5">
            <div className="flex items-center gap-3.5">
              {current.photoUrl ? (
                <img
                  src={current.photoUrl}
                  alt={current.studentName}
                  className="h-12 w-12 rounded-full border border-[#C9972B]/50 object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#071D3B] font-serif text-base font-bold text-[#E3B752]">
                  {current.studentName.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-sm font-bold text-[#071D3B]">{current.studentName}</p>
                <p className="text-xs font-medium text-[#596579]">{current.preparationStage}</p>
              </div>
            </div>

            {testimonials.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] text-[#071D3B] transition hover:border-[#C9972B]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#071D3B]/15 bg-[#FFFCF5] text-[#071D3B] transition hover:border-[#C9972B]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
