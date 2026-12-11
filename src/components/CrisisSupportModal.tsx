import React from 'react';
import { Phone, X } from 'lucide-react';
import { AgeGroup } from '../types/wellness';

interface CrisisSupportModalProps {
  open: boolean;
  ageGroup: AgeGroup;
  onClose: () => void;
}

export const CrisisSupportModal: React.FC<CrisisSupportModalProps> = ({
  open,
  ageGroup,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crisis-support-title"
    >
      <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-[#151D20] border border-[#E2E8E5] dark:border-[#243035] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#1F5E52] dark:text-[#4DA693]">
              Confidential India Support Lines · Free &amp; Available 24/7
            </p>
            <h2
              id="crisis-support-title"
              className="font-display text-2xl font-semibold text-[#172022] dark:text-[#EDF2F3] mt-1"
            >
              Immediate Care &amp; Crisis Resources
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support resources"
            className="p-1.5 rounded-lg text-[#4C5B5E] dark:text-[#9AAAB0] hover:bg-[#EFF4F2] dark:hover:bg-[#1C262A]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
          Self-help exercises are meant for everyday growth and support — never for moments of acute distress or feeling unsafe. If you are hurting or thinking about self-harm, please connect with real people right away:
        </p>

        <div className="space-y-3 text-sm">
          <div className="p-4 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] space-y-1.5">
            <p className="font-semibold text-[#172022] dark:text-[#EDF2F3] flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#1F5E52] dark:text-[#4DA693]" aria-hidden="true" />
              <span>Tele-MANAS (Government of India)</span>
            </p>
            <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
              Call{' '}
              <a
                href="tel:14416"
                className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                14416
              </a>{' '}
              or{' '}
              <a
                href="tel:18008914416"
                className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                1800-891-4416
              </a>{' '}
              · Toll-free 24/7 in 20 regional languages.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] space-y-1.5">
            <p className="font-semibold text-[#172022] dark:text-[#EDF2F3]">
              KIRAN Mental Health Helpline (Ministry of Social Justice)
            </p>
            <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
              Call{' '}
              <a
                href="tel:18005990019"
                className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                1800-599-0019
              </a>{' '}
              · 24/7 toll-free crisis &amp; rehabilitation support.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] space-y-1.5">
            <p className="font-semibold text-[#172022] dark:text-[#EDF2F3]">
              Vandrevala Foundation &amp; iCALL (TISS)
            </p>
            <p className="text-xs leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
              Vandrevala (24/7 call or WhatsApp):{' '}
              <a
                href="tel:+919999666555"
                className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                +91 9999 666 555
              </a>
              <br />
              iCALL Psychosocial Helpline (TISS):{' '}
              <a
                href="tel:02225521111"
                className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                022-25521111
              </a>
            </p>
          </div>

          {ageGroup === 'teen' && (
            <div className="p-4 rounded-xl bg-[#ECF4F1] dark:bg-[#132925] border border-[#C6DCD5] dark:border-[#244941] space-y-1.5">
              <p className="font-semibold text-[#172022] dark:text-[#EDF2F3]">
                For Teenagers &amp; Students in India
              </p>
              <p className="text-xs leading-relaxed text-[#4C5B5E] dark:text-[#A4B3B6]">
                Reach out to a trusted parent, guardian, relative, or school counselor — or call CHILDLINE India (for under 18) toll-free 24/7 at{' '}
                <a
                  href="tel:1098"
                  className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
                >
                  1098
                </a>
                .
              </p>
            </div>
          )}

          <div className="p-4 rounded-xl bg-[#F7F9F8] dark:bg-[#0E1416] border border-[#E2E8E5] dark:border-[#243035] space-y-1">
            <p className="font-semibold text-[#172022] dark:text-[#EDF2F3]">
              Emergency &amp; International Directory
            </p>
            <p className="text-xs text-[#4C5B5E] dark:text-[#A4B3B6]">
              For immediate medical or safety emergencies in India, dial{' '}
              <a
                href="tel:112"
                className="font-mono-tabular font-semibold underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                112
              </a>
              . Outside India, find local free support at{' '}
              <a
                href="https://findahelpline.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#1F5E52] dark:text-[#4DA693]"
              >
                findahelpline.com
              </a>
              .
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#1F5E52] text-white dark:bg-[#4DA693] dark:text-[#071A16]"
          >
            Return to MindSpace
          </button>
        </div>
      </div>
    </div>
  );
};
