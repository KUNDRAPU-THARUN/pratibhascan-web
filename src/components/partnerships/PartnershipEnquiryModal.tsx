import React, { useState } from 'react';
import { z } from 'zod';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { INDIAN_STATE_NAMES } from '@/lib/indiaRegions';
import { AlertCircle, Building2, CheckCircle2, Send } from 'lucide-react';

export const ORGANISATION_CATEGORIES = [
  'School',
  'College',
  'University',
  'Sports Academy',
  'Sports Training Centre',
  'Private Sports Club',
  'District Sports Organisation',
  'State Sports Association',
  'National Sports Organisation',
  'Sports Development Programme',
] as const;

export const partnershipEnquirySchema = z.object({
  organisationName: z.string().trim().min(3, 'Organisation name must be at least 3 characters').max(150),
  category: z.enum(ORGANISATION_CATEGORIES),
  contactPerson: z.string().trim().min(2, 'Contact person name is required').max(100),
  officialEmail: z.string().trim().email('Please enter a valid official email address'),
  contactPhone: z.string().trim().min(7, 'Please enter a valid contact number').max(20),
  state: z.string().trim().min(2, 'Please select a State or Union Territory'),
  district: z.string().trim().min(2, 'District is required').max(100),
  objective: z.string().trim().min(15, 'Please describe your partnership objective (min 15 characters)').max(1000),
});

export type PartnershipEnquiryData = z.infer<typeof partnershipEnquirySchema>;

interface PartnershipEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PartnershipEnquiryModal({ isOpen, onClose }: PartnershipEnquiryModalProps) {
  const [organisationName, setOrganisationName] = useState('');
  const [category, setCategory] = useState<(typeof ORGANISATION_CATEGORIES)[number]>('School');
  const [contactPerson, setContactPerson] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('');
  const [objective, setObjective] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    setErrors({});
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = partnershipEnquirySchema.safeParse({
      organisationName,
      category,
      contactPerson,
      officialEmail,
      contactPhone,
      state,
      district,
      objective,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          nextErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(nextErrors);
      return;
    }

    const dedupeKey = `ps_enquiry_${parsed.data.officialEmail.toLowerCase()}_${parsed.data.organisationName.toLowerCase()}`;
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(dedupeKey)) {
      setErrors({
        officialEmail:
          'An enquiry for this organisation and email was already submitted in this session.',
      });
      return;
    }
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(dedupeKey, new Date().toISOString());
    }

    setSubmitted(true);
  };

  const mailtoHref = `mailto:support@pratibhascan.com?subject=${encodeURIComponent(
    `[PratibhaScan Institutional Enquiry] ${organisationName.trim()} (${category})`
  )}&body=${encodeURIComponent(
    `Organisation: ${organisationName.trim()}\nCategory: ${category}\nContact Person: ${contactPerson.trim()}\nOfficial Email: ${officialEmail.trim()}\nPhone: ${contactPhone.trim()}\nLocation: ${district.trim()}, ${state}\n\nObjective:\n${objective.trim()}`
  )}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Institutional Partnership Enquiry"
      description="Submit an enquiry for Schools, Colleges, Universities, Academies, or Sports Organisations."
      size="lg"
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
            <Button type="submit" form="pratibhascan-partnership-form" variant="primary" size="sm">
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Submit Enquiry
            </Button>
          </>
        )
      }
    >
      {submitted ? (
        <div className="space-y-3 py-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h4 className="text-sm font-bold text-navy-900">Enquiry Prepared for Review</h4>
          <p className="text-xs text-navy-600 leading-relaxed max-w-md mx-auto">
            Submitting an enquiry does not automatically verify or affiliate an organisation. Send your enquiry to our institutional onboarding desk:
          </p>
          <a
            href={mailtoHref}
            className="inline-flex items-center justify-center rounded-lg border border-navy-200 bg-navy-50 px-4 py-2 text-xs font-semibold text-primary-700 hover:bg-navy-100"
          >
            Send to support@pratibhascan.com
          </a>
        </div>
      ) : (
        <form id="pratibhascan-partnership-form" onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="enquiry-org-name"
              label="Organisation Name"
              placeholder="e.g. National Public School"
              value={organisationName}
              onChange={(e) => setOrganisationName(e.target.value)}
              error={errors.organisationName}
              leftIcon={<Building2 className="h-4 w-4" />}
              required
            />

            <div className="space-y-1.5">
              <label htmlFor="enquiry-category" className="block text-xs font-semibold text-navy-700">
                Organisation Category
              </label>
              <select
                id="enquiry-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as (typeof ORGANISATION_CATEGORIES)[number])}
                className="w-full h-10 rounded-lg border border-navy-200 bg-white px-3 text-xs sm:text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {ORGANISATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="enquiry-contact-person"
              label="Official Contact Person"
              placeholder="e.g. Dr. Ramesh Kumar"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              error={errors.contactPerson}
              required
            />
            <Input
              id="enquiry-email"
              type="email"
              label="Official Business Email"
              placeholder="sports@institution.edu.in"
              value={officialEmail}
              onChange={(e) => setOfficialEmail(e.target.value)}
              error={errors.officialEmail}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              id="enquiry-phone"
              label="Contact Number"
              placeholder="+91 98..."
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              error={errors.contactPhone}
              required
            />

            <div className="space-y-1.5">
              <label htmlFor="enquiry-state" className="block text-xs font-semibold text-navy-700">
                State / Union Territory
              </label>
              <select
                id="enquiry-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full h-10 rounded-lg border border-navy-200 bg-white px-3 text-xs sm:text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {INDIAN_STATE_NAMES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <Input
              id="enquiry-district"
              label="District"
              placeholder="e.g. Bengaluru Urban"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              error={errors.district}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="enquiry-objective" className="block text-xs font-semibold text-navy-700">
              Partnership Objective &amp; Programme Requirements
            </label>
            <textarea
              id="enquiry-objective"
              rows={3}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Describe your athlete assessment goals, sports, and expected cohort size..."
              className="w-full rounded-lg border border-navy-200 bg-white p-3 text-xs sm:text-sm text-navy-900 placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
            {errors.objective && (
              <p className="text-xs font-medium text-rose-600 flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.objective}
              </p>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}
