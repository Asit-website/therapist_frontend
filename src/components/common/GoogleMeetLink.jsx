import React from 'react';
import { Video, Copy, ExternalLink } from 'lucide-react';
import {
  copyMeetLinkToClipboard,
  getAppointmentMeetLink,
} from '../../utils/meet';

export function GoogleMeetActions({
  appointment,
  label = 'Join Google Meet',
  variant = 'primary', // 'primary' | 'soft' | 'white'
  compact = false,
  showUrl = true,
  onLaunch,
  onCopied,
}) {
  if (!appointment) return null;
  const meetLink = getAppointmentMeetLink(appointment);

  const btnStyle =
    variant === 'white'
      ? 'bg-white text-[#0F766E] hover:bg-[#CCFBF1] border border-white'
      : variant === 'soft'
      ? 'bg-[#E6F4F1] hover:bg-[#D5ECE6] text-[#0F766E] border border-[#CBE3DC]'
      : 'bg-[#0F766E] hover:bg-[#115E59] text-white border border-[#0F766E]';

  const padClass = compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs';

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <a
        href={meetLink}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onLaunch?.(appointment)}
        className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${padClass} ${btnStyle}`}
      >
        <Video className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
        <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
      </a>
      <button
        type="button"
        title={`Copy Google Meet link (${meetLink})`}
        onClick={(e) => {
          e.stopPropagation();
          copyMeetLinkToClipboard(meetLink, onCopied);
        }}
        className={`inline-flex items-center gap-1 rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#F3F7F5] text-[#4A5D55] font-medium cursor-pointer ${
          compact ? 'px-2 py-1.5 text-[11px]' : 'px-2.5 py-1.5 text-xs'
        }`}
      >
        <Copy className="w-3 h-3" />
        {showUrl && (
          <span className="font-mono text-[10px] hidden sm:inline">
            {meetLink.replace('https://', '')}
          </span>
        )}
      </button>
    </div>
  );
}
