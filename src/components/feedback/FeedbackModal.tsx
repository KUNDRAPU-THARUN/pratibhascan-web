import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import type { UserRole } from '@/types';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  roleContext?: UserRole | 'public';
}

const FEEDBACK_CATEGORIES: Record<UserRole | 'public', string[]> = {
  athlete: [
    'Registration Experience',
    'Dashboard Usability',
    'Sports Arena Experience',
    'Camera & Pose Detection',
    'Assessment Experience',
    'Performance Reports',
    'The Vault / Athletic Passport',
  ],
  academy: [
    'Academy Onboarding',
    'Dashboard Usability',
    'Athlete Management & Affiliations',
    'Available Reports',
    'Operational Difficulty',
  ],
  institution: [
    'Institution Onboarding',
    'Dashboard Usability',
    'Student Management & Affiliations',
    'Reporting & Analytics',
    'Operational Difficulty',
  ],
  public: [
    'Website Navigation & Clarity',
    'Registration & Login',
    'Product Showcase',
    'Accessibility / Mobile Layout',
    'Other Feedback',
  ],
};

export function FeedbackModal({
  isOpen,
  onClose,
  roleContext = 'public',
}: FeedbackModalProps) {
  const categories = FEEDBACK_CATEGORIES[roleContext] || FEEDBACK_CATEGORIES.public;
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    setError(null);
    setSubmitted(false);
    setDescription('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = description.trim();
    if (trimmed.length < 10) {
      setError('Please enter at least 10 characters describing your feedback.');
      return;
    }
    if (trimmed.length > 1000) {
      setError('Feedback must not exceed 1000 characters.');
      return;
    }

    setSubmitted(true);
  };

  const mailtoHref = `mailto:support@pratibhascan.com?subject=${encodeURIComponent(
    `[PratibhaScan Feedback - ${roleContext.toUpperCase()}] ${category}`
  )}&body=${encodeURIComponent(description.trim())}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Share Product Feedback"
      description="Help us improve PratibhaScan. Do not include passwords or sensitive personal records."
      footerActions={
        submitted ? (
          <Button variant="primary" size="sm" onClick={handleClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" form="pratibhascan-feedback-form" variant="primary" size="sm">
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Submit Feedback
            </Button>
          </>
        )
      }
    >
      {submitted ? (
        <div className="space-y-3 py-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h4 className="text-sm font-bold text-navy-900">Thank you for your feedback</h4>
          <p className="text-xs text-navy-600 leading-relaxed">
            Your <strong className="text-navy-900">{category}</strong> feedback has been prepared without storing personal identifiers. You can also send it directly to our support team via email:
          </p>
          <a
            href={mailtoHref}
            className="inline-flex items-center justify-center rounded-lg border border-navy-200 bg-navy-50 px-3 py-2 text-xs font-semibold text-primary-700 hover:bg-navy-100"
          >
            Email to support@pratibhascan.com
          </a>
        </div>
      ) : (
        <form id="pratibhascan-feedback-form" onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 flex items-start gap-2 text-rose-800 text-xs"
              role="alert"
            >
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="feedback-category" className="block text-xs font-semibold text-navy-700">
              Category
            </label>
            <select
              id="feedback-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-lg border border-navy-200 bg-white px-3 text-xs sm:text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="feedback-description" className="block text-xs font-semibold text-navy-700">
              Description
            </label>
            <textarea
              id="feedback-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what worked well or what issue you encountered..."
              className="w-full rounded-lg border border-navy-200 bg-white p-3 text-xs sm:text-sm text-navy-900 placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
            <p className="text-[11px] text-navy-500">
              {description.trim().length}/1000 characters
            </p>
          </div>
        </form>
      )}
    </Modal>
  );
}
