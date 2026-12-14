import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Copy,
  Headphones,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Play,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Video,
  VideoOff,
  Wifi,
  X,
} from 'lucide-react';
import { Avatar, StatusBadge } from '../common/UI';

const PROVIDER_OPTIONS = [
  { id: 'daily', label: 'Daily.co WebRTC', quality: 'HD 720p • 24ms' },
  { id: 'agora', label: 'Agora RTC SDK', quality: 'HD Audio/Video • 28ms' },
  { id: '100ms', label: '100ms Live API', quality: 'E2EE Room • 22ms' },
];

export function ConsultationRoomModal({
  open,
  appointment,
  therapist,
  customer,
  viewerRole = 'customer', // 'customer' | 'therapist' | 'admin'
  messages = [],
  onSendMessage,
  onStartLive,
  onCompleteSession,
  onChangeProvider,
  onClose,
  onNotify,
}) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(appointment?.mode !== 'Audio');
  const [screenSharing, setScreenSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [elapsedSecs, setElapsedSecs] = useState(0);
  const [localCamActive, setLocalCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const isLive = appointment?.status === 'Live Now';
  const isCompleted = appointment?.status === 'Completed';
  const roomCode =
    appointment?.roomId || `SC-ROOM-${appointment?.id || 'SESSION'}`;
  const providerId = appointment?.providerId || 'daily';
  const activeProvider =
    PROVIDER_OPTIONS.find((p) => p.id === providerId) || PROVIDER_OPTIONS[0];

  // Live call duration ticker while session is Live Now
  useEffect(() => {
    if (!open || !isLive) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSecs((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, isLive]);

  // Clean up browser camera/mic stream when modal closes
  useEffect(() => {
    if (!open && streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open]);

  if (!open || !appointment) return null;

  const mins = String(Math.floor(elapsedSecs / 60)).padStart(2, '0');
  const secs = String(elapsedSecs % 60).padStart(2, '0');

  const isTherapistViewer = viewerRole === 'therapist';
  const remoteName = isTherapistViewer
    ? customer?.name || appointment.customerName
    : therapist?.name || appointment.therapistName;
  const remoteAvatar = isTherapistViewer
    ? customer?.avatarUrl
    : therapist?.avatarUrl;
  const remoteColor = isTherapistViewer
    ? '#0F766E'
    : therapist?.avatarColor || '#0F766E';
  const remoteSub = isTherapistViewer
    ? customer?.primaryConcern || 'Client Consultation'
    : therapist?.qualifications?.[0] || 'RCI Verified Psychologist';

  const selfName = isTherapistViewer
    ? therapist?.name || appointment.therapistName
    : customer?.name || appointment.customerName;
  const selfAvatar = isTherapistViewer
    ? therapist?.avatarUrl
    : customer?.avatarUrl;

  const handleToggleRealCamera = async () => {
    setCamError('');
    if (localCamActive && streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setLocalCamActive(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('Camera preview unavailable in this browser context.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      streamRef.current = stream;
      setLocalCamActive(true);
      setCamOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCamError('Camera permission declined — continuing with avatar studio mode.');
    }
  };

  const handleCopyRoomLink = () => {
    const link = `https://meet.serenecare.in/room/${roomCode}`;
    navigator.clipboard?.writeText(link);
    onNotify?.(`Copied encrypted room link: ${roomCode}`);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    onSendMessage?.(appointment.id, {
      id: `MSG-${Date.now()}`,
      sender: isTherapistViewer ? 'Therapist' : 'Client',
      senderName: selfName,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      text: clean,
    });
    setChatInput('');
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 animate-backdrop-in">
      <div
        className="fixed inset-0 bg-[#071816]/80 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-6xl h-[92vh] bg-[#0B1F1D] text-white rounded-3xl border border-[#1E4440] shadow-2xl overflow-hidden flex flex-col animate-modal-pop">
        {/* Top Studio Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#091917] border-b border-[#193B37] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center shrink-0">
              {appointment.mode === 'Audio' ? (
                <Headphones className="w-4.5 h-4.5 text-white" />
              ) : (
                <Video className="w-4.5 h-4.5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold truncate">
                  {appointment.topic}
                </h3>
                <StatusBadge status={appointment.status} />
                {isLive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-mono font-bold">
                    <Radio className="w-3 h-3 animate-pulse" /> {mins}:{secs}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#9CCAC4] flex flex-wrap items-center gap-2 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" /> 256-bit Encrypted
                </span>
                <span>• Room: {roomCode}</span>
                {appointment.startedAt && (
                  <span>• Started: {appointment.startedAt}</span>
                )}
                {appointment.endedAt && (
                  <span>• Ended: {appointment.endedAt}</span>
                )}
              </p>
            </div>
          </div>

          {/* Third-Party Provider & Share Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#112E2B] border border-[#204D48] text-[11px]">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <select
                value={providerId}
                onChange={(e) =>
                  onChangeProvider?.(appointment.id, e.target.value)
                }
                aria-label="WebRTC Provider"
                className="bg-transparent text-[#CCFBF1] font-semibold focus:outline-none cursor-pointer"
              >
                {PROVIDER_OPTIONS.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    className="bg-[#0B1F1D] text-white"
                  >
                    {p.label}
                  </option>
                ))}
              </select>
              <span className="text-[#7DB3AC] hidden xl:inline">
                ({activeProvider.quality})
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyRoomLink}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#112E2B] hover:bg-[#173D39] border border-[#204D48] text-xs font-semibold text-[#CCFBF1] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Room Link
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-[#112E2B] hover:bg-[#1A4742] text-[#9CCAC4] cursor-pointer"
              title="Minimize / Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Video / Audio Stage + In-Call Sidebar */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
          {/* Call Stage */}
          <div className="flex-1 min-h-0 p-4 sm:p-6 flex flex-col justify-between gap-4 relative bg-gradient-to-b from-[#0E2825] to-[#081917]">
            {/* Status Overlay / Waiting Lobby Notice */}
            {!isLive && !isCompleted && (
              <div className="p-3.5 rounded-2xl bg-[#133834] border border-[#245A54] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#5EEAD4] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-white">
                      {isTherapistViewer
                        ? 'Ready to initiate scheduled session'
                        : 'Waiting Room — Therapist will start the live session shortly'}
                    </p>
                    <p className="text-[#A8D6D0]">
                      Scheduled: {appointment.date} at {appointment.time} •{' '}
                      {appointment.mode} Consultation
                    </p>
                  </div>
                </div>
                {isTherapistViewer && (
                  <button
                    type="button"
                    onClick={() => onStartLive?.(appointment.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#05201D] text-xs font-bold cursor-pointer shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" /> Start Consultation Now
                  </button>
                )}
              </div>
            )}

            {isCompleted && (
              <div className="p-3.5 rounded-2xl bg-emerald-950/70 border border-emerald-700/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Consultation Completed • Duration:{' '}
                  {appointment.actualDurationMins || 50} mins
                </span>
                <span className="text-emerald-300/80">
                  Started: {appointment.startedAt || 'Recorded'} • Ended:{' '}
                  {appointment.endedAt || 'Completed'}
                </span>
              </div>
            )}

            {/* Dual Video / Audio Tiles */}
            <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {/* Remote Participant Main Stage */}
              <div className="md:col-span-8 rounded-3xl bg-[#102B28] border border-[#1E4742] relative overflow-hidden flex flex-col items-center justify-center p-6 min-h-[240px]">
                <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-black/35 backdrop-blur-xs text-[11px] font-semibold">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  {isLive ? 'Connected' : 'In Lobby'}
                </div>

                {screenSharing && (
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-teal-500/25 border border-teal-400/40 text-[11px] font-semibold text-teal-200">
                    Sharing CBT Worksheet / Screen
                  </div>
                )}

                <div className="text-center space-y-3">
                  <div className="relative inline-block">
                    <Avatar
                      name={remoteName}
                      src={remoteAvatar}
                      color={remoteColor}
                      size="xl"
                    />
                    {isLive && (
                      <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-[#0F766E] border border-[#14B8A6] text-[10px] font-bold">
                        HD
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-lg font-bold text-white">{remoteName}</p>
                    <p className="text-xs text-[#9CCAC4]">{remoteSub}</p>
                  </div>
                  {appointment.mode === 'Audio' && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#153935] text-[#5EEAD4] text-xs font-medium">
                      <Headphones className="w-3.5 h-3.5" /> Encrypted Audio
                      Channel
                    </div>
                  )}
                </div>

                <div className="absolute bottom-4 left-4 text-xs text-[#A8D6D0] bg-black/35 px-3 py-1 rounded-xl">
                  {isTherapistViewer ? 'Client' : 'Therapist'}: {remoteName}
                </div>
              </div>

              {/* Self Preview Tile */}
              <div className="md:col-span-4 rounded-3xl bg-[#0D2320] border border-[#1E4742] relative overflow-hidden flex flex-col items-center justify-center p-5 min-h-[200px]">
                {localCamActive && camOn ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover rounded-2xl absolute inset-0"
                  />
                ) : (
                  <div className="text-center space-y-2.5 z-10">
                    <Avatar
                      name={selfName}
                      src={selfAvatar}
                      color="#14B8A6"
                      size="lg"
                    />
                    <p className="text-sm font-bold text-white">
                      {selfName} (You)
                    </p>
                    <p className="text-[11px] text-[#8BBAB4]">
                      {camOn
                        ? 'Camera Ready (Studio Avatar)'
                        : 'Camera Turned Off'}
                    </p>
                  </div>
                )}

                <div className="absolute top-3 right-3 z-20">
                  <button
                    type="button"
                    onClick={handleToggleRealCamera}
                    className="px-2.5 py-1 rounded-lg bg-black/45 hover:bg-black/65 border border-white/15 text-[10px] font-semibold text-[#CCFBF1] cursor-pointer"
                  >
                    {localCamActive ? 'Stop Webcam' : 'Test Webcam'}
                  </button>
                </div>

                {camError && (
                  <div className="absolute bottom-10 left-3 right-3 z-20 text-[10px] text-amber-200 bg-black/60 px-2.5 py-1 rounded-lg text-center">
                    {camError}
                  </div>
                )}

                <div className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/45 text-[11px]">
                  {micOn ? (
                    <Mic className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <MicOff className="w-3 h-3 text-rose-400" />
                  )}
                  <span>{micOn ? 'Mic Active' : 'Muted'}</span>
                </div>
              </div>
            </div>

            {/* Bottom Call Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#183B37]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMicOn((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                    micOn
                      ? 'bg-[#143531] hover:bg-[#1B4641] text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {micOn ? (
                    <Mic className="w-4 h-4" />
                  ) : (
                    <MicOff className="w-4 h-4" />
                  )}
                  {micOn ? 'Mute' : 'Unmute'}
                </button>

                <button
                  type="button"
                  onClick={() => setCamOn((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                    camOn
                      ? 'bg-[#143531] hover:bg-[#1B4641] text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {camOn ? (
                    <Video className="w-4 h-4" />
                  ) : (
                    <VideoOff className="w-4 h-4" />
                  )}
                  {camOn ? 'Camera On' : 'Camera Off'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setScreenSharing((v) => !v);
                    onNotify?.(
                      !screenSharing
                        ? 'Screen / Worksheet sharing started'
                        : 'Screen sharing stopped'
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                    screenSharing
                      ? 'bg-[#14B8A6] text-[#05201D]'
                      : 'bg-[#143531] hover:bg-[#1B4641] text-white'
                  }`}
                >
                  <MonitorUp className="w-4 h-4" />
                  {screenSharing ? 'Stop Sharing' : 'Share Screen'}
                </button>

                <button
                  type="button"
                  onClick={() => setChatOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all ${
                    chatOpen
                      ? 'bg-[#1B4641] text-[#5EEAD4]'
                      : 'bg-[#143531] text-white'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" /> Chat ({messages.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isTherapistViewer && !isLive && !isCompleted && (
                  <button
                    type="button"
                    onClick={() => onStartLive?.(appointment.id)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#05201D] text-xs font-bold cursor-pointer"
                  >
                    <Play className="w-4 h-4" /> Start &amp; Track Session
                  </button>
                )}

                {isTherapistViewer && isLive && (
                  <button
                    type="button"
                    onClick={() =>
                      onCompleteSession?.(appointment.id, {
                        durationSecs: elapsedSecs,
                        quickNote: quickNote.trim(),
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-[#042115] text-xs font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> End &amp; Complete Session
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />{' '}
                  {isLive && !isTherapistViewer ? 'Leave Room' : 'Close'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Side Drawer: In-Call Chat & Therapist Quick Notes */}
          {chatOpen && (
            <div className="w-full lg:w-88 bg-[#091917] border-t lg:border-t-0 lg:border-l border-[#193B37] flex flex-col min-h-[240px]">
              <div className="px-4 py-3 border-b border-[#193B37] flex items-center justify-between">
                <span className="text-xs font-bold text-[#CCFBF1] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" /> In-Session
                  Chat &amp; Notes
                </span>
                <span className="text-[10px] text-[#7DB3AC]">Encrypted</span>
              </div>

              {isTherapistViewer && (
                <div className="p-3 border-b border-[#193B37] space-y-1.5 bg-[#0D2320]">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                    Therapist In-Call Observation (Private)
                  </label>
                  <textarea
                    rows={2}
                    value={quickNote}
                    onChange={(e) => setQuickNote(e.target.value)}
                    placeholder="Jot observations during this call (saved when session ends)..."
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#091917] border border-[#1E4742] text-xs text-white placeholder-[#6B9690] focus:outline-none focus:border-[#14B8A6]"
                  />
                </div>
              )}

              <div className="flex-1 p-3.5 overflow-y-auto space-y-2.5">
                {messages.length === 0 ? (
                  <p className="text-xs text-[#6B9690] text-center py-8">
                    Send a confidential message or breathing cue during the call.
                  </p>
                ) : (
                  messages.map((m) => {
                    const isSelf =
                      (isTherapistViewer && m.sender === 'Therapist') ||
                      (!isTherapistViewer && m.sender === 'Client');
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${
                          isSelf ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs ${
                            isSelf
                              ? 'bg-[#0F766E] text-white rounded-br-xs'
                              : 'bg-[#143531] text-[#E6F7F4] rounded-bl-xs'
                          }`}
                        >
                          <p className="text-[10px] opacity-75 font-semibold mb-0.5">
                            {m.senderName} • {m.time}
                          </p>
                          <p>{m.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleChatSubmit}
                className="p-3 border-t border-[#193B37] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type message in session..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#112E2B] border border-[#204D48] text-xs text-white placeholder-[#6B9690] focus:outline-none focus:border-[#14B8A6]"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#05201D] cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
