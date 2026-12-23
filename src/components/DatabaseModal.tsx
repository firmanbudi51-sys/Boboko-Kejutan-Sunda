import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Database, LogIn, LogOut, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  CONVERSATIONS,
  CHARACTERS,
  getCharacterTemplate,
  type CharacterId,
  type SundaConversation,
} from '../gameData';
import { CONVERSATION_LIMITS, type ConversationInput } from '../conversationDb';

interface DatabaseModalProps {
  user: User | null;
  authReady: boolean;
  isUsingCloud: boolean;
  loading: boolean;
  conversations: SundaConversation[];
  errorMsg: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSeedDefaults: () => Promise<void>;
  onCreate: (input: ConversationInput) => Promise<void>;
  onUpdate: (id: string, input: ConversationInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}

const EMPTY_FORM: ConversationInput = {
  characterId: 'mang_ujang',
  question: '',
  correct: '',
  wrong1: '',
  wrong2: '',
  meaning: '',
  isCore: false,
};

export function DatabaseModal({
  user,
  authReady,
  isUsingCloud,
  loading,
  conversations,
  errorMsg,
  onSignIn,
  onSignOut,
  onSeedDefaults,
  onCreate,
  onUpdate,
  onDelete,
  onClose,
}: DatabaseModalProps) {
  const [filterChar, setFilterChar] = useState<'all' | CharacterId>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ConversationInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered =
    filterChar === 'all'
      ? conversations
      : conversations.filter((c) => c.characterId === filterChar);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      characterId: filterChar === 'all' ? 'mang_ujang' : filterChar,
    });
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (item: SundaConversation) => {
    setEditingId(item.id);
    setForm({
      characterId: item.characterId,
      question: item.question,
      correct: item.correct,
      wrong1: item.wrong1,
      wrong2: item.wrong2,
      meaning: item.meaning,
      isCore: Boolean(item.isCore),
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !form.question.trim() ||
      !form.correct.trim() ||
      !form.wrong1.trim() ||
      !form.wrong2.trim() ||
      !form.meaning.trim()
    ) {
      setFormError('Semua kolom percakapan wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdate(editingId, form);
      } else {
        await onCreate(form);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan percakapan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async (id: string) => {
    setSubmitting(true);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menghapus percakapan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSeedClick = async () => {
    setSubmitting(true);
    setFormError(null);
    try {
      await onSeedDefaults();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal mengisi data awal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1e140b]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="db-modal-title"
    >
      <div className="animate-modal-rise flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border-2 border-[#6b451c] bg-[#fbf7ee] shadow-2xl sm:rounded-[28px]">
        {/* Header */}
        <div className="bamboo-weave-dark flex items-center justify-between gap-3 px-5 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <Database className="h-5 w-5 shrink-0 text-amber-200" />
            <div className="min-w-0">
              <h2 id="db-modal-title" className="truncate font-display text-lg font-extrabold">
                Database Percakapan Karakter
              </h2>
              <p className="text-xs text-[#fef3c7] tabular-nums">
                {isUsingCloud
                  ? `Tersimpan di Firebase (${conversations.length} data)`
                  : `Data bawaan (${conversations.length} percakapan · belum masuk)`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#4d2f12]/40 text-lg font-bold text-white hover:bg-[#4d2f12]/65"
            aria-label="Tutup database"
          >
            ✕
          </button>
        </div>

        {/* Bar Akun Firebase */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e0c89f] bg-[#f5ebd4] px-5 py-3">
          {!authReady ? (
            <span className="text-xs font-semibold text-[#6b4824]">Memeriksa akun...</span>
          ) : user ? (
            <>
              <div className="min-w-0 text-xs text-[#4f3214]">
                <span className="font-bold">{user.displayName ?? 'Pengguna Google'}</span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#724e28]">{user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSeedClick}
                  disabled={submitting || loading}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-700/40 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-60 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Simpan {CONVERSATIONS.length} Edisi Hari Ini</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#8f6632]/40 bg-[#fffaf0] px-3 py-1.5 text-xs font-bold text-[#5a3917] hover:bg-[#efe0c2] whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="min-w-0 flex-1 text-xs font-medium text-[#5c3f24]">
                Masuk dengan Google untuk menyimpan, menambah, atau mengubah percakapan tiap karakter di Firebase.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#c85527] px-4 py-2 text-xs font-bold text-white shadow-[0_3px_0_#8a3212] hover:bg-[#b5491e] whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Masuk dengan Google</span>
              </button>
            </>
          )}
        </div>

        {/* Filter Karakter */}
        <div className="border-b border-[#e5d2b0] bg-[#fbf7ee] px-5 py-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilterChar('all')}
              className={`min-h-[38px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                filterChar === 'all'
                  ? 'bg-[#3d2610] text-white'
                  : 'bg-[#efe2c6] text-[#5c3d1e] hover:bg-[#e4d0a6]'
              }`}
            >
              Semua ({conversations.length})
            </button>
            {CHARACTERS.map((char) => {
              const count = conversations.filter((c) => c.characterId === char.id).length;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => setFilterChar(char.id)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    filterChar === char.id
                      ? 'bg-[#3d2610] text-white'
                      : 'bg-[#efe2c6] text-[#5c3d1e] hover:bg-[#e4d0a6]'
                  }`}
                >
                  <span aria-hidden="true">{char.emoji}</span>
                  <span>{char.name}</span>
                  <span className="opacity-75 tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Area Konten */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {(errorMsg || formError) && (
            <div className="mb-3 rounded-xl border border-amber-700/40 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950">
              {formError ?? errorMsg}
            </div>
          )}

          {/* Form Tambah / Edit */}
          {user && showForm && (
            <form
              onSubmit={handleSubmit}
              className="mb-4 space-y-3 rounded-2xl border-2 border-[#c79d5e] bg-[#fffdf8] p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-extrabold text-[#2b1d12]">
                  {editingId ? 'Ubah Percakapan' : 'Tambah Percakapan Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormError(null);
                  }}
                  className="text-xs font-bold text-[#7c5328] hover:text-[#3d2610]"
                >
                  Batal
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5a3917]">
                  Karakter
                </label>
                <select
                  value={form.characterId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, characterId: e.target.value as CharacterId }))
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#c79d5e] bg-white px-3 text-sm font-medium text-[#2b1d12] focus:border-[#c85527] focus:outline-none"
                >
                  {CHARACTERS.map((char) => (
                    <option key={char.id} value={char.id}>
                      {char.name} — {char.roleLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5a3917]">
                  Pertanyaan / Kalimat Sunda
                </label>
                <input
                  type="text"
                  maxLength={CONVERSATION_LIMITS.questionMax}
                  value={form.question}
                  onChange={(e) => setForm((prev) => ({ ...prev, question: e.target.value }))}
                  placeholder="Contoh: Kumaha damang?"
                  className="min-h-[44px] w-full rounded-xl border border-[#c79d5e] bg-white px-3 text-sm text-[#2b1d12] focus:border-[#c85527] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold text-emerald-800">
                    Jawaban Benar
                  </label>
                  <input
                    type="text"
                    maxLength={CONVERSATION_LIMITS.answerMax}
                    value={form.correct}
                    onChange={(e) => setForm((prev) => ({ ...prev, correct: e.target.value }))}
                    placeholder="Contoh: Pangésto, saé."
                    className="min-h-[44px] w-full rounded-xl border border-emerald-700/40 bg-emerald-50/40 px-3 text-sm text-[#2b1d12] focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5a3917]">
                    Pilihan Salah 1
                  </label>
                  <input
                    type="text"
                    maxLength={CONVERSATION_LIMITS.answerMax}
                    value={form.wrong1}
                    onChange={(e) => setForm((prev) => ({ ...prev, wrong1: e.target.value }))}
                    placeholder="Contoh: Tabuh tilu."
                    className="min-h-[44px] w-full rounded-xl border border-[#c79d5e] bg-white px-3 text-sm text-[#2b1d12] focus:border-[#c85527] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5a3917]">
                    Pilihan Salah 2
                  </label>
                  <input
                    type="text"
                    maxLength={CONVERSATION_LIMITS.answerMax}
                    value={form.wrong2}
                    onChange={(e) => setForm((prev) => ({ ...prev, wrong2: e.target.value }))}
                    placeholder="Contoh: Sami-sami."
                    className="min-h-[44px] w-full rounded-xl border border-[#c79d5e] bg-white px-3 text-sm text-[#2b1d12] focus:border-[#c85527] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5a3917]">
                  Arti (Bahasa Indonesia)
                </label>
                <input
                  type="text"
                  maxLength={CONVERSATION_LIMITS.meaningMax}
                  value={form.meaning}
                  onChange={(e) => setForm((prev) => ({ ...prev, meaning: e.target.value }))}
                  placeholder="Contoh: Apa kabar? Baik."
                  className="min-h-[44px] w-full rounded-xl border border-[#c79d5e] bg-white px-3 text-sm text-[#2b1d12] focus:border-[#c85527] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#14532d] hover:bg-emerald-800 disabled:opacity-60"
              >
                {submitting
                  ? 'Menyimpan...'
                  : editingId
                  ? 'Simpan Perubahan'
                  : 'Simpan ke Database'}
              </button>
            </form>
          )}

          {/* Tombol Tambah Percakapan */}
          {user && !showForm && (
            <button
              type="button"
              onClick={openAddForm}
              className="mb-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#a67c41] bg-[#f6ebd4] px-4 py-2.5 text-sm font-bold text-[#4e3113] transition-colors hover:bg-[#eee0c0]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Percakapan untuk Karakter</span>
            </button>
          )}

          {/* Daftar Percakapan */}
          {loading ? (
            <div className="py-10 text-center text-sm font-semibold text-[#6f4f2b]">
              Memuat database percakapan...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#dfc8a0] bg-[#fffdf8] p-6 text-center text-sm text-[#6b4b28]">
              Belum ada percakapan untuk karakter ini.
              {user && ' Klik tombol Tambah Percakapan di atas untuk membuatnya.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((item) => {
                const char = getCharacterTemplate(item.characterId);
                const canEdit = Boolean(user) && item.source === 'firestore';
                const confirmingDelete = confirmDeleteId === item.id;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#dcc397] bg-[#fffdf8] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#755027]">
                          <span aria-hidden="true">{char.emoji}</span>
                          <span>{char.name}</span>
                          <span aria-hidden="true">·</span>
                          <span>{char.roleLabel}</span>
                          {item.source === 'firestore' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-800">Tersimpan</span>
                            </>
                          )}
                        </div>
                        <div className="mt-1 font-display text-base font-bold text-[#2b1d12]">
                          “{item.question}”
                        </div>
                        <div className="mt-1 text-sm font-semibold text-emerald-800">
                          Benar: {item.correct}
                        </div>
                        <div className="mt-0.5 text-xs text-[#6d5030]">
                          Salah: {item.wrong1} · {item.wrong2}
                        </div>
                        <div className="mt-1 text-xs text-[#543a1f]">
                          <span className="font-bold">Arti:</span> {item.meaning}
                        </div>
                      </div>

                      {canEdit && (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c79d5e] bg-[#fbf5e8] text-[#5a3917] hover:bg-[#efe0c0]"
                            aria-label={`Ubah ${item.question}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(confirmingDelete ? null : item.id)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                            aria-label={`Hapus ${item.question}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {confirmingDelete && (
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#ebd9b8] pt-2.5 text-xs">
                        <span className="font-semibold text-red-800">Hapus percakapan ini?</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] rounded-lg bg-[#efe2c6] px-3 font-bold text-[#4f3214]"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDeleteConfirm(item.id)}
                            className="min-h-[36px] rounded-lg bg-red-700 px-3 font-bold text-white disabled:opacity-60"
                          >
                            Ya, Hapus
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
