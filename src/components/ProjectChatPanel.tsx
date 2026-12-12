import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccountRole,
  DirectRecruitmentOffer,
  FirestoreProjectRecord,
  ProjectChatMessage,
  ProjectChatThread,
} from '../types/prolab';
import { buildProjectChatId } from '../utils/marketplaceLogic';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { ArrowLeft, Loader2, Lock, MessageSquare, Send } from 'lucide-react';

interface ProjectChatPanelProps {
  role: AccountRole;
  initialChatId?: string | null;
  myOwnedProjects: FirestoreProjectRecord[];
  assignedProjects: FirestoreProjectRecord[];
  myRecruitmentsSent: DirectRecruitmentOffer[];
  myRecruitmentsReceived: DirectRecruitmentOffer[];
  onFlashMessage: (msg: string) => void;
}

interface EligiblePartnership {
  chatId: string;
  projectId: string;
  projectTitle: string;
  ownerId: string;
  ownerName: string;
  freelancerId: string;
  freelancerName: string;
  sourceType: 'bid_project' | 'direct_recruitment';
  recruitmentId?: string;
}

export const ProjectChatPanel: React.FC<ProjectChatPanelProps> = ({
  role,
  initialChatId,
  myOwnedProjects,
  assignedProjects,
  myRecruitmentsSent,
  myRecruitmentsReceived,
  onFlashMessage,
}) => {
  const {
    firebaseUser,
    myProjectChats,
    ensureProjectChatThread,
    subscribeChatMessages,
    sendProjectChatMessage,
  } = useFirebaseAuth();

  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId || null);
  const [messages, setMessages] = useState<ProjectChatMessage[]>([]);
  const [draftText, setDraftText] = useState('');
  const [sending, setSending] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialChatId) {
      setActiveChatId(initialChatId);
    }
  }, [initialChatId]);

  useEffect(() => {
    if (!activeChatId && myProjectChats.length > 0) {
      setActiveChatId(myProjectChats[0].id);
    }
  }, [activeChatId, myProjectChats]);

  const activeChat = useMemo(
    () => myProjectChats.find((c) => c.id === activeChatId) || null,
    [myProjectChats, activeChatId]
  );

  // Eligible recruited partnerships that do not yet have a thread initialized
  const uninitializedPartnerships = useMemo(() => {
    const existingIds = new Set(myProjectChats.map((c) => c.id));
    const items: EligiblePartnership[] = [];
    const seen = new Set<string>();

    const pushIfNew = (item: EligiblePartnership) => {
      if (existingIds.has(item.chatId) || seen.has(item.chatId)) return;
      seen.add(item.chatId);
      items.push(item);
    };

    if (role === 'creator') {
      myOwnedProjects.forEach((p) => {
        if (p.assignedFreelancerId && p.assignedFreelancerName) {
          pushIfNew({
            chatId: buildProjectChatId(p.id, p.assignedFreelancerId),
            projectId: p.id,
            projectTitle: p.title,
            ownerId: p.ownerId,
            ownerName: p.ownerName,
            freelancerId: p.assignedFreelancerId,
            freelancerName: p.assignedFreelancerName,
            sourceType: 'bid_project',
          });
        }
      });
      myRecruitmentsSent
        .filter((r) => r.status === 'accepted' || r.status === 'completed')
        .forEach((r) => {
          pushIfNew({
            chatId: buildProjectChatId(r.projectId, r.freelancerId),
            projectId: r.projectId,
            projectTitle: r.projectTitle,
            ownerId: r.ownerId,
            ownerName: r.ownerName,
            freelancerId: r.freelancerId,
            freelancerName: r.freelancerName,
            sourceType: 'direct_recruitment',
            recruitmentId: r.id,
          });
        });
    } else {
      assignedProjects.forEach((p) => {
        if (p.assignedFreelancerId && p.assignedFreelancerName) {
          pushIfNew({
            chatId: buildProjectChatId(p.id, p.assignedFreelancerId),
            projectId: p.id,
            projectTitle: p.title,
            ownerId: p.ownerId,
            ownerName: p.ownerName,
            freelancerId: p.assignedFreelancerId,
            freelancerName: p.assignedFreelancerName,
            sourceType: 'bid_project',
          });
        }
      });
      myRecruitmentsReceived
        .filter((r) => r.status === 'accepted' || r.status === 'completed')
        .forEach((r) => {
          pushIfNew({
            chatId: buildProjectChatId(r.projectId, r.freelancerId),
            projectId: r.projectId,
            projectTitle: r.projectTitle,
            ownerId: r.ownerId,
            ownerName: r.ownerName,
            freelancerId: r.freelancerId,
            freelancerName: r.freelancerName,
            sourceType: 'direct_recruitment',
            recruitmentId: r.id,
          });
        });
    }

    return items;
  }, [
    role,
    myProjectChats,
    myOwnedProjects,
    assignedProjects,
    myRecruitmentsSent,
    myRecruitmentsReceived,
  ]);

  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      return;
    }
    const unsub = subscribeChatMessages(activeChat, (list) => {
      setMessages(list);
    });
    return () => unsub();
  }, [activeChat, subscribeChatMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const handleOpenEligibleChat = async (item: EligiblePartnership) => {
    setErrorMsg(null);
    setOpeningId(item.chatId);
    try {
      const chatId = await ensureProjectChatThread({
        projectId: item.projectId,
        projectTitle: item.projectTitle,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        freelancerId: item.freelancerId,
        freelancerName: item.freelancerName,
        sourceType: item.sourceType,
        recruitmentId: item.recruitmentId,
      });
      setActiveChatId(chatId);
      onFlashMessage(`Ruang chat untuk proyek "${item.projectTitle}" siap digunakan.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuka ruang chat proyek.');
    } finally {
      setOpeningId(null);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !draftText.trim()) return;
    setSending(true);
    setErrorMsg(null);
    try {
      await sendProjectChatMessage(activeChat, draftText);
      setDraftText('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSending(false);
    }
  };

  const hasAnyThreads = myProjectChats.length > 0 || uninitializedPartnerships.length > 0;

  if (!hasAnyThreads) {
    return (
      <div className="p-8 sm:p-12 rounded-[24px] border border-[var(--line)] bg-[var(--bg)]">
        <div className="w-11 h-11 rounded-full border border-[var(--line)] bg-[var(--surface)] flex items-center justify-center mb-5 text-[#ff6a3d]">
          <Lock aria-hidden="true" className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)] mb-2">
          Belum Ada Ruang Chat Proyek Aktif
        </h3>
        <p className="text-sm text-[var(--mute)] max-w-xl leading-relaxed">
          {role === 'freelancer'
            ? 'Fitur chat hanya terbuka setelah Anda berhasil direkrut ke sebuah proyek, baik melalui proposal bid yang diterima maupun undangan rekrut instan yang Anda setujui.'
            : 'Ruang chat otomatis terbuka setelah Anda menerima bid freelancer pada proyek Anda atau setelah freelancer menyetujui tawaran rekrut langsung.'}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] grid grid-cols-1 lg:grid-cols-12 min-h-[540px] overflow-hidden">
      {/* Left Thread List */}
      <div
        className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--line)] flex flex-col ${
          activeChat ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-[var(--line)] bg-[var(--bg)]">
          <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--mute)]">
            Percakapan Proyek ({myProjectChats.length + uninitializedPartnerships.length})
          </div>
        </div>

        <div className="divide-y divide-[var(--line)] overflow-y-auto flex-1">
          {myProjectChats.map((chat) => {
            const isSelected = chat.id === activeChat?.id;
            const counterpartName =
              firebaseUser?.uid === chat.ownerId ? chat.freelancerName : chat.ownerName;
            const sourceLabel =
              chat.sourceType === 'direct_recruitment' ? 'Rekrut Langsung' : 'Bid Diterima';

            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => setActiveChatId(chat.id)}
                className={`w-full text-left p-4 transition-colors ${
                  isSelected
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-medium text-sm truncate">{counterpartName}</span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isSelected ? 'opacity-70' : 'text-[var(--mute)]'
                    }`}
                  >
                    {sourceLabel}
                  </span>
                </div>
                <div
                  className={`font-mono text-[11px] truncate mb-1 ${
                    isSelected ? 'opacity-80' : 'text-[var(--mute)]'
                  }`}
                >
                  {chat.projectTitle}
                </div>
                <p
                  className={`text-xs truncate ${
                    isSelected ? 'opacity-70' : 'text-[var(--mute)]'
                  }`}
                >
                  {chat.lastMessageText || 'Belum ada pesan.'}
                </p>
              </button>
            );
          })}

          {uninitializedPartnerships.map((item) => {
            const counterpartName =
              firebaseUser?.uid === item.ownerId ? item.freelancerName : item.ownerName;
            return (
              <div key={item.chatId} className="p-4 space-y-2.5 bg-[var(--bg)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-[var(--ink)] truncate">
                    {counterpartName}
                  </span>
                  <span className="font-mono text-[10px] text-[#ff6a3d]">
                    Siap Kickoff
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[var(--mute)] truncate">
                  {item.projectTitle}
                </div>
                <button
                  type="button"
                  onClick={() => void handleOpenEligibleChat(item)}
                  disabled={openingId === item.chatId}
                  className="min-h-[38px] w-full px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  {openingId === item.chatId ? (
                    <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MessageSquare aria-hidden="true" className="w-3.5 h-3.5" />
                  )}
                  <span>Mulai Chat Proyek</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Active Conversation */}
      <div
        className={`lg:col-span-8 flex flex-col min-h-[540px] ${
          activeChat ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {activeChat ? (
          <>
            <div className="p-4 border-b border-[var(--line)] flex items-center justify-between gap-3 bg-[var(--bg)]">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveChatId(null)}
                  aria-label="Kembali ke daftar percakapan"
                  className="lg:hidden w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface)] inline-flex items-center justify-center text-[var(--ink)]"
                >
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="font-medium text-sm text-[var(--ink)] truncate">
                    {firebaseUser?.uid === activeChat.ownerId
                      ? activeChat.freelancerName
                      : activeChat.ownerName}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--mute)] truncate">
                    Proyek: {activeChat.projectTitle}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-medium px-3 py-1 rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--mute)] shrink-0">
                {activeChat.sourceType === 'direct_recruitment'
                  ? 'Rekrut Instan'
                  : 'Bid Diterima'}
              </span>
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[390px]">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <MessageSquare
                    aria-hidden="true"
                    className="w-7 h-7 text-[var(--mute)] mb-3"
                  />
                  <p className="text-sm text-[var(--mute)] max-w-sm">
                    Ruang chat proyek sudah aktif. Kirim pesan pertama untuk memulai kickoff, ruang lingkup, dan jadwal kerja.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderId === firebaseUser?.uid;
                  const timeStr = new Intl.DateTimeFormat('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: 'short',
                  }).format(new Date(msg.createdAtMs));

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] p-3.5 rounded-[18px] border text-sm leading-relaxed ${
                          isMine
                            ? 'bg-[var(--ink)] text-[var(--bg)] border-transparent'
                            : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)]'
                        }`}
                      >
                        <div
                          className={`font-mono text-[10px] mb-1 ${
                            isMine ? 'opacity-70' : 'text-[var(--mute)]'
                          }`}
                        >
                          {msg.senderName} ({msg.senderRole === 'creator' ? 'Pembuat Proyek' : 'Freelancer'})
                        </div>
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        <div
                          className={`font-mono text-[10px] mt-1.5 text-right ${
                            isMine ? 'opacity-65' : 'text-[var(--mute)]'
                          }`}
                        >
                          {timeStr}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {errorMsg && (
              <div className="px-4 py-2 bg-red-50 dark:bg-red-950/30 border-t border-red-600/30 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <form
              onSubmit={handleSend}
              className="p-4 border-t border-[var(--line)] flex items-center gap-2.5 bg-[var(--bg)]"
            >
              <label htmlFor="project-chat-input" className="sr-only">
                Tulis pesan proyek
              </label>
              <input
                id="project-chat-input"
                type="text"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Tulis pesan untuk memulai atau koordinasi proyek..."
                className="flex-1 min-h-[44px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:border-[var(--ink)]"
              />
              <button
                type="submit"
                disabled={sending || !draftText.trim()}
                className="min-h-[44px] px-5 py-2 rounded-full bg-[var(--btn)] text-[var(--btnink)] hover:opacity-90 disabled:opacity-40 text-xs font-medium inline-flex items-center gap-2 shrink-0 transition-opacity"
              >
                {sending ? (
                  <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                ) : (
                  <Send aria-hidden="true" className="w-4 h-4" />
                )}
                <span>Kirim</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <MessageSquare aria-hidden="true" className="w-7 h-7 text-[var(--mute)] mb-3" />
            <p className="text-sm text-[var(--mute)]">
              Pilih percakapan proyek di sebelah kiri untuk mulai berkirim pesan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
