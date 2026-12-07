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
      <div className="p-8 sm:p-12 border border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111]">
        <div className="w-11 h-11 border border-[#E5E5E3] dark:border-white/15 flex items-center justify-center mb-5 text-[#0A0A0A] dark:text-white">
          <Lock aria-hidden="true" className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-white mb-2">
          Belum Ada Ruang Chat Proyek Aktif
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-xl leading-relaxed">
          {role === 'freelancer'
            ? 'Fitur chat hanya terbuka setelah Anda berhasil direkrut ke sebuah proyek, baik melalui proposal bid yang diterima maupun undangan rekrut instan yang Anda setujui.'
            : 'Ruang chat otomatis terbuka setelah Anda menerima bid freelancer pada proyek Anda atau setelah freelancer menyetujui tawaran rekrut langsung.'}
        </p>
      </div>
    );
  }

  return (
    <div className="border border-[#E5E5E3] dark:border-white/[0.12] bg-white dark:bg-[#0A0A0A] grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
      {/* Left Thread List */}
      <div
        className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E5E3] dark:border-white/[0.12] flex flex-col ${
          activeChat ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-[#E5E5E3] dark:border-white/[0.12] bg-[#F7F7F5] dark:bg-[#111111]">
          <div className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
            Percakapan Proyek ({myProjectChats.length + uninitializedPartnerships.length})
          </div>
        </div>

        <div className="divide-y divide-[#E5E5E3] dark:divide-white/[0.12] overflow-y-auto flex-1">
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
                    ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A]'
                    : 'bg-white dark:bg-[#0A0A0A] text-[#0A0A0A] dark:text-white hover:bg-[#F7F7F5] dark:hover:bg-[#111111]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-medium text-sm truncate">{counterpartName}</span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isSelected
                        ? 'text-neutral-300 dark:text-neutral-600'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {sourceLabel}
                  </span>
                </div>
                <div
                  className={`font-mono text-[11px] truncate mb-1 ${
                    isSelected
                      ? 'text-neutral-300 dark:text-neutral-700'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {chat.projectTitle}
                </div>
                <p
                  className={`text-xs truncate ${
                    isSelected
                      ? 'text-neutral-400 dark:text-neutral-600'
                      : 'text-neutral-500 dark:text-neutral-400'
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
              <div key={item.chatId} className="p-4 space-y-2.5 bg-[#F7F7F5]/60 dark:bg-[#111111]/60">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-[#0A0A0A] dark:text-white truncate">
                    {counterpartName}
                  </span>
                  <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                    Siap Kickoff
                  </span>
                </div>
                <div className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400 truncate">
                  {item.projectTitle}
                </div>
                <button
                  type="button"
                  onClick={() => void handleOpenEligibleChat(item)}
                  disabled={openingId === item.chatId}
                  className="min-h-[38px] w-full px-3 py-1.5 border border-[#0A0A0A] dark:border-white font-mono text-xs text-[#0A0A0A] dark:text-white hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] transition-colors inline-flex items-center justify-center gap-1.5"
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
            <div className="p-4 border-b border-[#E5E5E3] dark:border-white/[0.12] flex items-center justify-between gap-3 bg-[#F7F7F5] dark:bg-[#111111]">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveChatId(null)}
                  aria-label="Kembali ke daftar percakapan"
                  className="lg:hidden min-h-[38px] min-w-[38px] border border-[#E5E5E3] dark:border-white/15 inline-flex items-center justify-center text-[#0A0A0A] dark:text-white"
                >
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="font-medium text-sm text-[#0A0A0A] dark:text-white truncate">
                    {firebaseUser?.uid === activeChat.ownerId
                      ? activeChat.freelancerName
                      : activeChat.ownerName}
                  </div>
                  <div className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                    Proyek: {activeChat.projectTitle}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-1 border border-[#E5E5E3] dark:border-white/15 text-neutral-600 dark:text-neutral-300 shrink-0">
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
                    className="w-7 h-7 text-neutral-400 mb-3"
                  />
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm">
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
                        className={`max-w-[82%] p-3.5 border text-sm leading-relaxed ${
                          isMine
                            ? 'bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] border-[#0A0A0A] dark:border-white'
                            : 'bg-[#F7F7F5] dark:bg-[#111111] text-[#0A0A0A] dark:text-white border-[#E5E5E3] dark:border-white/[0.12]'
                        }`}
                      >
                        <div
                          className={`font-mono text-[10px] mb-1 ${
                            isMine
                              ? 'text-neutral-400 dark:text-neutral-600'
                              : 'text-neutral-500 dark:text-neutral-400'
                          }`}
                        >
                          {msg.senderName} ({msg.senderRole === 'creator' ? 'Pembuat Proyek' : 'Freelancer'})
                        </div>
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        <div
                          className={`font-mono text-[10px] mt-1.5 text-right ${
                            isMine
                              ? 'text-neutral-400 dark:text-neutral-600'
                              : 'text-neutral-400 dark:text-neutral-500'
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
              className="p-4 border-t border-[#E5E5E3] dark:border-white/[0.12] flex items-center gap-2.5"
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
                className="flex-1 min-h-[44px] px-3.5 py-2 border border-[#E5E5E3] dark:border-white/15 bg-white dark:bg-[#0A0A0A] text-sm text-[#0A0A0A] dark:text-white focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white"
              />
              <button
                type="submit"
                disabled={sending || !draftText.trim()}
                className="min-h-[44px] px-5 py-2 bg-[#0A0A0A] dark:bg-white text-white dark:text-[#0A0A0A] hover:opacity-90 disabled:opacity-40 font-mono text-xs font-medium inline-flex items-center gap-2 shrink-0"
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
            <MessageSquare aria-hidden="true" className="w-7 h-7 text-neutral-400 mb-3" />
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Pilih percakapan proyek di sebelah kiri untuk mulai berkirim pesan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
