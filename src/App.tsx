import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { BookOpen, Clock, Database, Music, RotateCcw, ScrollText, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  AUTHOR_NAME,
  AWARDING_COIN_TARGET,
  BASE_CHARACTER_INCOME,
  BOBOKO_COST,
  BOBOKO_WAIT_SECONDS,
  CHAT_COOLDOWN_SECONDS,
  CHAT_REWARD,
  FREE_RESCUE_COINS,
  GOLD_CHANCE,
  INITIAL_COINS,
  MAX_SLOTS,
  SELL_REWARD,
  SESSION_DURATION_MS,
  createInitialState,
  formatCoins,
  formatDurationMMSS,
  getCharacterIncomePerSec,
  getDailyEditionLabel,
  getDailyPack,
  getPlayerLevel,
  getRankForLevel,
  getSlotUnlockCost,
  getTodayDateKey,
  loadGameState,
  loadRankBoard,
  pickNextConversation,
  pickUniqueCharacterTemplate,
  saveGameState,
  upsertRankEntry,
  type CharacterSlotState,
  type RankEntry,
  type SavedGameState,
  type SlotItem,
  type SundaConversation,
} from './gameData';
import {
  createConversation,
  deleteConversation,
  listUserConversations,
  seedDefaultConversations,
  updateConversation,
  type ConversationInput,
} from './conversationDb';
import { auth, googleProvider } from './firebase';
import {
  playBuyBamboo,
  playCorrectAnswer,
  playOpenWobble,
  playReadyChime,
  playRevealPop,
  playSellCoin,
  playUnlockChime,
  playVictoryFanfare,
  playWrongAnswer,
  startKecapiSuling,
  stopKecapiSuling,
} from './sound';
import { VillageBackdrop } from './components/VillageBackdrop';
import { SlotCard, type FloatingPopup } from './components/SlotCard';
import { ChatModal, type ActiveChatState } from './components/ChatModal';
import { VictoryModal } from './components/VictoryModal';
import { PhrasebookModal } from './components/PhrasebookModal';
import { DatabaseModal } from './components/DatabaseModal';
import { TokenGateScreen } from './components/TokenGateScreen';
import { AwardingLontarModal } from './components/AwardingLontarModal';
import { RankModal } from './components/RankModal';

export default function App() {
  const [game, setGame] = useState<SavedGameState>(() => loadGameState());
  const [now, setNow] = useState(() => Date.now());
  const [dailyDateKey, setDailyDateKey] = useState(() => getTodayDateKey());
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [confettiBySlot, setConfettiBySlot] = useState<Record<number, { seed: number; isGold: boolean }>>({});
  const [activeChat, setActiveChat] = useState<ActiveChatState | null>(null);
  const [showPhrasebook, setShowPhrasebook] = useState(false);
  const [showDatabase, setShowDatabase] = useState(false);
  const [showAwarding, setShowAwarding] = useState(false);
  const [showRank, setShowRank] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [rankBoard, setRankBoard] = useState<RankEntry[]>(() => loadRankBoard());

  // Firebase Auth & Conversation Database state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudConversations, setCloudConversations] = useState<SundaConversation[]>([]);
  const [dbLoading, setDbLoading] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const popupIdRef = useRef(1);
  const toastTimerRef = useRef<number | null>(null);
  const notifiedReadyRef = useRef<Set<string>>(new Set());
  const openingTimersRef = useRef<number[]>([]);
  const soundEnabledRef = useRef(game.soundEnabled);
  const musicStartedByGestureRef = useRef(false);
  const coinAwardNotifiedRef = useRef(game.coins >= AWARDING_COIN_TARGET);
  const timeExpiredHandledRef = useRef(game.timeExpired);
  const latestSlotsRef = useRef<SlotItem[]>(game.slots);

  const dailyPack = useMemo(() => getDailyPack(dailyDateKey), [dailyDateKey]);
  const dailyEditionLabel = useMemo(() => getDailyEditionLabel(dailyDateKey), [dailyDateKey]);

  useEffect(() => {
    soundEnabledRef.current = game.soundEnabled;
  }, [game.soundEnabled]);

  useEffect(() => {
    latestSlotsRef.current = game.slots;
  }, [game.slots]);

  // Simpan otomatis progres permainan ke localStorage
  useEffect(() => {
    saveGameState(game);
  }, [game]);

  // Pastikan musik kecapi suling berhenti saat unmount
  useEffect(() => {
    return () => {
      stopKecapiSuling();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      openingTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const showToast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToast({ id, text });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  }, []);

  // Pembaruan pertanyaan otomatis setiap 1 jam sekali
  useEffect(() => {
    const checker = window.setInterval(() => {
      const currentHour = getTodayDateKey();
      if (currentHour !== dailyDateKey) {
        if (game.timeExpired || (game.sessionEndsAt !== null && Date.now() >= game.sessionEndsAt)) {
          return;
        }
        setDailyDateKey(currentHour);
        setGame((prev) => {
          if (prev.timeExpired || (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt)) {
            return prev;
          }
          return {
            ...prev,
            lastDailyDate: currentHour,
            masteredIds: [],
            hasWon: false,
            victoryDismissed: false,
            completedAt: null,
          };
        });
        showToast(
          `Pembaruan tiap jam aktif! Pertanyaan baru edisi ${getDailyEditionLabel(currentHour)} siap.`
        );
      }
    }, 15_000);
    return () => window.clearInterval(checker);
  }, [dailyDateKey, game.sessionEndsAt, game.timeExpired, showToast]);

  // Mulai/hentikan musik kecapi suling sesuai preferensi (setelah interaksi pengguna)
  useEffect(() => {
    if (game.tokenUnlocked && game.musicEnabled && musicStartedByGestureRef.current) {
      startKecapiSuling();
    } else if (!game.musicEnabled) {
      stopKecapiSuling();
    }
  }, [game.tokenUnlocked, game.musicEnabled]);

  // Pastikan musik mulai otomatis pada sentuhan pertama bagi pemain lama yang sudah unlock
  useEffect(() => {
    if (!game.tokenUnlocked || !game.musicEnabled) return;
    const unlockAudio = () => {
      if (!musicStartedByGestureRef.current) {
        musicStartedByGestureRef.current = true;
        startKecapiSuling();
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, [game.tokenUnlocked, game.musicEnabled]);

  // Pantau status autentikasi Google
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setCloudConversations([]);
        setDbError(null);
      }
    });
    return unsubscribe;
  }, []);

  const refreshCloudConversations = useCallback(async (uid: string) => {
    setDbLoading(true);
    setDbError(null);
    try {
      const rows = await listUserConversations(uid);
      setCloudConversations(rows);
    } catch {
      setDbError('Gagal memuat database percakapan dari Firebase.');
    } finally {
      setDbLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    void refreshCloudConversations(user.uid);
  }, [authReady, user, refreshCloudConversations]);

  const isUsingCloud = Boolean(user) && cloudConversations.length > 0;
  const activeConversations = useMemo<SundaConversation[]>(
    () => (isUsingCloud ? cloudConversations : dailyPack.conversations),
    [isUsingCloud, cloudConversations, dailyPack.conversations]
  );

  const activeMasteredCount = useMemo(() => {
    const masteredSet = new Set(game.masteredIds);
    return activeConversations.filter((c) => masteredSet.has(c.id)).length;
  }, [activeConversations, game.masteredIds]);

  const sessionRemainingMs =
    game.sessionEndsAt !== null ? Math.max(0, game.sessionEndsAt - now) : SESSION_DURATION_MS;
  const isTimeUp =
    game.tokenUnlocked &&
    (game.timeExpired || (game.sessionEndsAt !== null && now >= game.sessionEndsAt));

  const playerLevel = useMemo(() => getPlayerLevel(game.totalCorrect), [game.totalCorrect]);
  const currentRank = useMemo(() => getRankForLevel(playerLevel), [playerLevel]);
  const awardingUnlockedByCoins = game.coins >= AWARDING_COIN_TARGET;
  const awardingUnlocked = awardingUnlockedByCoins;

  // Catat & perbarui papan rank pemain setiap level/mastery/milestone berubah
  const syncRankBoard = useCallback(() => {
    if (!game.tokenUnlocked || !game.playerName.trim()) return;
    const updated = upsertRankEntry({
      playerName: game.playerName.trim(),
      level: playerLevel,
      rankTitle: currentRank.title,
      rankEmoji: currentRank.emoji,
      coins: Math.floor(game.coins),
      masteredCount: activeMasteredCount,
      totalConversations: activeConversations.length,
      updatedAt: dailyEditionLabel,
    });
    setRankBoard(updated);
  }, [
    activeConversations.length,
    activeMasteredCount,
    currentRank.emoji,
    currentRank.title,
    dailyEditionLabel,
    game.coins,
    game.playerName,
    game.tokenUnlocked,
    playerLevel,
  ]);

  useEffect(() => {
    if (!game.tokenUnlocked || !game.playerName.trim()) return;
    syncRankBoard();
  }, [game.totalCorrect, activeMasteredCount, game.tokenUnlocked, game.playerName]);

  // Beri notifikasi saat koin pertama kali mencapai 7.000
  useEffect(() => {
    if (!game.tokenUnlocked) return;
    if (game.coins >= AWARDING_COIN_TARGET && !coinAwardNotifiedRef.current) {
      coinAwardNotifiedRef.current = true;
      playVictoryFanfare(soundEnabledRef.current);
      syncRankBoard();
      showToast(
        `Selamat! Koin mencapai ${formatCoins(AWARDING_COIN_TARGET)} — Awarding Kertas Lontar siap diunduh!`
      );
    }
  }, [game.coins, game.tokenUnlocked, showToast, syncRankBoard]);

  // Kunci semua jawaban & skor tepat saat waktu 30 menit habis
  useEffect(() => {
    if (!game.tokenUnlocked) return;
    if (isTimeUp && !timeExpiredHandledRef.current) {
      timeExpiredHandledRef.current = true;
      openingTimersRef.current.forEach((id) => window.clearTimeout(id));
      openingTimersRef.current = [];
      setActiveChat(null);
      setShowPhrasebook(false);
      setShowDatabase(false);
      setShowVictory(false);
      setGame((prev) => ({
        ...prev,
        timeExpired: true,
        completedAt: prev.completedAt ?? getDailyEditionLabel(getTodayDateKey()),
      }));
      syncRankBoard();
      if (game.coins >= AWARDING_COIN_TARGET) {
        playVictoryFanfare(soundEnabledRef.current);
      }
      setShowAwarding(true);
      showToast(
        game.coins >= AWARDING_COIN_TARGET
          ? 'Waktu 30 menit habis! Skor & jawaban terkunci — silakan unduh Awarding.'
          : `Waktu 30 menit habis! Skor terkunci — Awarding terkunci karena koin belum mencapai ${formatCoins(AWARDING_COIN_TARGET)}.`
      );
    }
  }, [game.coins, game.tokenUnlocked, isTimeUp, showToast, syncRankBoard]);

  const handleUnlockGame = useCallback(
    (playerName: string) => {
      musicStartedByGestureRef.current = true;
      timeExpiredHandledRef.current = false;
      coinAwardNotifiedRef.current = false;
      const newEndsAt = Date.now() + SESSION_DURATION_MS;
      setNow(Date.now());
      setGame((prev) => ({
        ...prev,
        playerName,
        tokenUnlocked: true,
        lastDailyDate: getTodayDateKey(),
        sessionEndsAt: prev.tokenUnlocked && prev.sessionEndsAt ? prev.sessionEndsAt : newEndsAt,
        timeExpired: false,
      }));
      playUnlockChime(soundEnabledRef.current);
      if (game.musicEnabled) {
        startKecapiSuling();
      }
      showToast(`Wilujeng sumping, ${playerName}! Waktu pengerjaan 30 menit dimulai.`);
    },
    [game.musicEnabled, showToast]
  );

  const handleSignIn = useCallback(async () => {
    setDbError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk dengan Google.');
    } catch {
      setDbError('Login Google dibatalkan atau gagal. Silakan coba lagi.');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      showToast('Kamu sudah keluar dari akun Google.');
    } catch {
      setDbError('Gagal keluar dari akun.');
    }
  }, [showToast]);

  const handleSeedDefaults = useCallback(async () => {
    if (!user) return;
    await seedDefaultConversations(user.uid, dailyPack.conversations);
    await refreshCloudConversations(user.uid);
    showToast(`Berhasil menyimpan ${dailyPack.conversations.length} percakapan edisi jam ini ke Firebase.`);
  }, [user, dailyPack.conversations, refreshCloudConversations, showToast]);

  const handleCreateConversation = useCallback(
    async (input: ConversationInput) => {
      if (!user) return;
      const created = await createConversation(user.uid, input);
      setCloudConversations((prev) => [...prev, created]);
      showToast('Percakapan baru ditambahkan ke database.');
    },
    [user, showToast]
  );

  const handleUpdateConversation = useCallback(
    async (id: string, input: ConversationInput) => {
      if (!user) return;
      await updateConversation(user.uid, id, input);
      setCloudConversations((prev) =>
        prev.map((row) =>
          row.id === id
            ? {
                ...row,
                characterId: input.characterId,
                question: input.question.trim(),
                correct: input.correct.trim(),
                wrong1: input.wrong1.trim(),
                wrong2: input.wrong2.trim(),
                meaning: input.meaning.trim(),
                isCore: Boolean(input.isCore),
              }
            : row
        )
      );
      showToast('Percakapan berhasil diperbarui.');
    },
    [user, showToast]
  );

  const handleDeleteConversation = useCallback(
    async (id: string) => {
      if (!user) return;
      await deleteConversation(user.uid, id);
      setCloudConversations((prev) => prev.filter((row) => row.id !== id));
      setGame((prev) => ({
        ...prev,
        masteredIds: prev.masteredIds.filter((m) => m !== id),
      }));
      showToast('Percakapan dihapus dari database.');
    },
    [user, showToast]
  );

  const addPopup = useCallback(
    (slotIndex: number, text: string, tone: FloatingPopup['tone']) => {
      const id = popupIdRef.current++;
      setPopups((prev) => [...prev.slice(-18), { id, slotIndex, text, tone }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 1100);
    },
    []
  );

  // Detak waktu cepat (250ms) untuk hitung mundur boboko & jeda karakter
  useEffect(() => {
    if (!game.tokenUnlocked) return;
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 250);
    return () => window.clearInterval(timer);
  }, [game.tokenUnlocked]);

  // Bunyi lonceng lembut saat boboko siap dibuka
  useEffect(() => {
    if (!game.tokenUnlocked) return;
    game.slots.forEach((slot) => {
      if (
        slot &&
        slot.kind === 'boboko' &&
        !slot.opening &&
        slot.readyAt <= now &&
        !notifiedReadyRef.current.has(slot.id)
      ) {
        notifiedReadyRef.current.add(slot.id);
        playReadyChime(soundEnabledRef.current);
      }
    });
  }, [game.slots, game.tokenUnlocked, now]);

  // Penghasilan pasif koin setiap 1 detik dari semua karakter (berhenti jika waktu habis)
  useEffect(() => {
    if (!game.tokenUnlocked || isTimeUp) return;
    const timer = window.setInterval(() => {
      setGame((prev) => {
        if (prev.timeExpired || (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt)) {
          return prev;
        }
        let gained = 0;
        const gainsBySlot: { index: number; amount: number; isGold: boolean }[] = [];

        prev.slots.forEach((slot, index) => {
          if (slot && slot.kind === 'character') {
            const amount = getCharacterIncomePerSec(slot);
            gained += amount;
            gainsBySlot.push({ index, amount, isGold: slot.isGold });
          }
        });

        if (gained <= 0) return prev;

        gainsBySlot.forEach(({ index, amount, isGold }) => {
          addPopup(index, `+${amount}`, isGold ? 'gold' : 'coin');
        });

        return {
          ...prev,
          coins: prev.coins + gained,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [addPopup, game.tokenUnlocked, isTimeUp]);

  // Aturan bantu otomatis: jika koin < 50 dan tidak ada karakter (serta tidak ada boboko aktif)
  useEffect(() => {
    if (!game.tokenUnlocked || isTimeUp) return;
    const hasCharacter = game.slots.some((s) => s?.kind === 'character');
    const hasBoboko = game.slots.some((s) => s?.kind === 'boboko');
    if (game.coins < BOBOKO_COST && !hasCharacter && !hasBoboko) {
      setGame((prev) => {
        const stillEmpty = !prev.slots.some((s) => s !== null);
        if (prev.timeExpired || prev.coins >= BOBOKO_COST || !stillEmpty) return prev;
        return { ...prev, coins: prev.coins + FREE_RESCUE_COINS };
      });
      showToast(`Rezeki kampung! +${FREE_RESCUE_COINS} koin gratis.`);
      playRevealPop(soundEnabledRef.current, false);
    }
  }, [game.coins, game.slots, game.tokenUnlocked, isTimeUp, showToast]);

  const totalIncomePerSec = useMemo(() => {
    return game.slots.reduce((sum, slot) => {
      if (slot && slot.kind === 'character') {
        return sum + getCharacterIncomePerSec(slot);
      }
      return sum;
    }, 0);
  }, [game.slots]);

  const unlockedSlots = Math.min(MAX_SLOTS, Math.max(1, game.unlockedSlots));
  const nextUnlockCost = unlockedSlots < MAX_SLOTS ? getSlotUnlockCost(unlockedSlots) : null;
  const canAffordNextUnlock = nextUnlockCost !== null && game.coins >= nextUnlockCost;

  const emptySlotIndex = useMemo(
    () => game.slots.findIndex((slot, index) => index < unlockedSlots && slot === null),
    [game.slots, unlockedSlots]
  );
  const occupiedCount = useMemo(
    () => game.slots.filter((slot) => slot !== null).length,
    [game.slots]
  );
  const canAffordBoboko = game.coins >= BOBOKO_COST;
  const canBuyBoboko = !isTimeUp && canAffordBoboko && emptySlotIndex !== -1;

  const handleUnlockSlot = useCallback(
    (slotIndex: number) => {
      if (isTimeUp) {
        showToast('Waktu habis! Skor & jawaban sudah terkunci.');
        return;
      }
      if (slotIndex !== unlockedSlots || unlockedSlots >= MAX_SLOTS) return;
      const cost = getSlotUnlockCost(slotIndex);
      if (game.coins < cost) {
        showToast(`Koin belum cukup untuk membuka Slot ${slotIndex + 1} (butuh ${formatCoins(cost)} koin).`);
        return;
      }

      setGame((prev) => {
        if (
          prev.timeExpired ||
          (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt) ||
          prev.unlockedSlots !== slotIndex ||
          prev.coins < cost
        ) {
          return prev;
        }
        return {
          ...prev,
          coins: prev.coins - cost,
          unlockedSlots: Math.min(MAX_SLOTS, prev.unlockedSlots + 1),
        };
      });

      playUnlockChime(soundEnabledRef.current);
      addPopup(slotIndex, `-${formatCoins(cost)}`, 'sell');
      const nextSlotCost =
        slotIndex + 1 < MAX_SLOTS ? getSlotUnlockCost(slotIndex + 1) : null;
      showToast(
        nextSlotCost !== null
          ? `Slot ${slotIndex + 1} terbuka! Harga Slot ${slotIndex + 2}: ${formatCoins(nextSlotCost)} koin (×3).`
          : `Slot ${slotIndex + 1} terbuka! Semua ${MAX_SLOTS} slot kini aktif.`
      );
    },
    [addPopup, game.coins, isTimeUp, showToast, unlockedSlots]
  );

  const handleBuyBoboko = useCallback(
    (preferredSlot?: number) => {
      if (isTimeUp) {
        showToast('Waktu habis! Skor & jawaban sudah terkunci.');
        return;
      }
      if (game.coins < BOBOKO_COST) {
        showToast(`Koin belum cukup (butuh ${BOBOKO_COST} koin).`);
        return;
      }

      const targetIndex =
        preferredSlot !== undefined &&
        preferredSlot < unlockedSlots &&
        game.slots[preferredSlot] === null
          ? preferredSlot
          : game.slots.findIndex((s, idx) => idx < unlockedSlots && s === null);

      if (targetIndex === -1) {
        if (unlockedSlots < MAX_SLOTS) {
          const cost = getSlotUnlockCost(unlockedSlots);
          showToast(
            `Semua slot terbuka penuh. Buka Slot ${unlockedSlots + 1} (${formatCoins(cost)} koin) atau jual warga dulu.`
          );
        } else {
          showToast(`Semua ${MAX_SLOTS} slot penuh. Jual warga dulu untuk ruang baru.`);
        }
        return;
      }

      const bobokoId = `boboko_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const readyAt = Date.now() + BOBOKO_WAIT_SECONDS * 1000;

      setGame((prev) => {
        if (
          prev.timeExpired ||
          (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt) ||
          targetIndex >= prev.unlockedSlots ||
          prev.coins < BOBOKO_COST ||
          prev.slots[targetIndex] !== null
        ) {
          return prev;
        }
        const nextSlots = [...prev.slots];
        nextSlots[targetIndex] = {
          kind: 'boboko',
          id: bobokoId,
          readyAt,
          opening: false,
        };
        return {
          ...prev,
          coins: prev.coins - BOBOKO_COST,
          slots: nextSlots,
        };
      });

      playBuyBamboo(soundEnabledRef.current);
      addPopup(targetIndex, `-${BOBOKO_COST}`, 'sell');
    },
    [addPopup, game.coins, game.slots, isTimeUp, showToast, unlockedSlots]
  );

  const handleOpenBoboko = useCallback(
    (slotIndex: number) => {
      if (isTimeUp) return;
      const slot = game.slots[slotIndex];
      if (!slot || slot.kind !== 'boboko' || slot.opening) return;
      if (slot.readyAt > Date.now()) return;

      setGame((prev) => {
        const current = prev.slots[slotIndex];
        if (!current || current.kind !== 'boboko' || current.opening) return prev;
        const nextSlots = [...prev.slots];
        nextSlots[slotIndex] = { ...current, opening: true };
        return { ...prev, slots: nextSlots };
      });

      playOpenWobble(soundEnabledRef.current);

      const timerId = window.setTimeout(() => {
        const template = pickUniqueCharacterTemplate(latestSlotsRef.current, slotIndex);
        const isGold = Math.random() < GOLD_CHANCE;
        const seed = Date.now() + slotIndex * 13;

        setConfettiBySlot((prev) => ({
          ...prev,
          [slotIndex]: { seed, isGold },
        }));

        const clearConfettiId = window.setTimeout(() => {
          setConfettiBySlot((prev) => {
            if (prev[slotIndex]?.seed !== seed) return prev;
            const copy = { ...prev };
            delete copy[slotIndex];
            return copy;
          });
        }, 1250);
        openingTimersRef.current.push(clearConfettiId);

        const newCharacter: CharacterSlotState = {
          kind: 'character',
          id: `char_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          templateId: template.id,
          name: template.name,
          isGold,
          level: 1,
          baseIncome: BASE_CHARACTER_INCOME,
          cooldownUntil: 0,
          justSpawnedAt: Date.now(),
        };

        // Perbarui ref secara sinkron agar boboko lain yang terbuka bersamaan tidak memunculkan karakter ganda
        const optimisticSlots = [...latestSlotsRef.current];
        optimisticSlots[slotIndex] = newCharacter;
        latestSlotsRef.current = optimisticSlots;

        setGame((prev) => {
          if (prev.timeExpired || (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt)) {
            return prev;
          }
          const alreadyUsed = prev.slots.some(
            (s, idx) => idx !== slotIndex && s?.kind === 'character' && s.templateId === template.id
          );
          const finalTemplate = alreadyUsed
            ? pickUniqueCharacterTemplate(prev.slots, slotIndex)
            : template;
          const nextSlots: SlotItem[] = [...prev.slots];
          nextSlots[slotIndex] = {
            ...newCharacter,
            templateId: finalTemplate.id,
            name: finalTemplate.name,
          };
          latestSlotsRef.current = nextSlots;
          return {
            ...prev,
            slots: nextSlots,
            totalBobokoOpened: prev.totalBobokoOpened + 1,
          };
        });

        playRevealPop(soundEnabledRef.current, isGold);
        if (isGold) {
          showToast(`Luar biasa! ${template.name} Emas muncul (penghasilan 3×)!`);
          addPopup(slotIndex, 'EMAS ×3!', 'gold');
        } else {
          showToast(`Sampurasun! ${template.name} siap diajak ngobrol.`);
        }
      }, 900);

      openingTimersRef.current.push(timerId);
    },
    [addPopup, game.slots, isTimeUp, showToast]
  );

  const handleChatCharacter = useCallback(
    (slotIndex: number) => {
      if (isTimeUp) {
        showToast('Waktu habis! Jawaban sudah terkunci.');
        return;
      }
      const slot = game.slots[slotIndex];
      if (!slot || slot.kind !== 'character') return;
      if (slot.cooldownUntil > Date.now()) {
        const waitSec = Math.ceil((slot.cooldownUntil - Date.now()) / 1000);
        showToast(`${slot.name} istirahat sebentar (${waitSec} dtk lagi).`);
        return;
      }

      const { conversation, options } = pickNextConversation(
        activeConversations,
        game.masteredIds,
        slot.templateId
      );

      setActiveChat({
        slotIndex,
        character: slot,
        conversation,
        options,
        selectedOption: null,
        isCorrect: null,
        isNewMastery: false,
      });
    },
    [activeConversations, game.masteredIds, game.slots, isTimeUp, showToast]
  );

  const handleSelectAnswer = useCallback(
    (option: string) => {
      if (isTimeUp || !activeChat || activeChat.selectedOption !== null) return;

      const isCorrect = option === activeChat.conversation.correct;
      const cooldownUntil = Date.now() + CHAT_COOLDOWN_SECONDS * 1000;
      const wasAlreadyMastered = game.masteredIds.includes(activeChat.conversation.id);

      setActiveChat((prev) =>
        prev
          ? {
              ...prev,
              selectedOption: option,
              isCorrect,
              isNewMastery: isCorrect && !wasAlreadyMastered,
            }
          : null
      );

      setGame((prev) => {
        if (prev.timeExpired || (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt)) {
          return prev;
        }
        const nextSlots = [...prev.slots];
        const target = nextSlots[activeChat.slotIndex];
        let nextMastered = prev.masteredIds;
        let nextCoins = prev.coins;
        let nextTotalCorrect = prev.totalCorrect;
        let nextHasWon = prev.hasWon;
        let nextCompletedAt = prev.completedAt;

        if (target && target.kind === 'character' && target.id === activeChat.character.id) {
          nextSlots[activeChat.slotIndex] = {
            ...target,
            cooldownUntil,
            ...(isCorrect
              ? {
                  level: target.level + 1,
                  baseIncome: target.baseIncome + 1,
                }
              : {}),
          };
        }

        if (isCorrect) {
          nextCoins += CHAT_REWARD;
          nextTotalCorrect += 1;
          if (!prev.masteredIds.includes(activeChat.conversation.id)) {
            nextMastered = [...prev.masteredIds, activeChat.conversation.id];
          }
          const masteredSet = new Set(nextMastered);
          const allDone =
            activeConversations.length > 0 &&
            activeConversations.every((c) => masteredSet.has(c.id));
          if (allDone) {
            nextHasWon = true;
            if (!nextCompletedAt) {
              nextCompletedAt = getDailyEditionLabel(getTodayDateKey());
            }
          }
        }

        return {
          ...prev,
          coins: nextCoins,
          slots: nextSlots,
          masteredIds: nextMastered,
          hasWon: nextHasWon,
          totalCorrect: nextTotalCorrect,
          completedAt: nextCompletedAt,
        };
      });

      if (isCorrect) {
        playCorrectAnswer(soundEnabledRef.current);
        addPopup(activeChat.slotIndex, `+${CHAT_REWARD}`, 'bonus');
      } else {
        playWrongAnswer(soundEnabledRef.current);
      }
    },
    [activeChat, activeConversations, addPopup, game.masteredIds, isTimeUp]
  );

  const handleCloseChat = useCallback(() => {
    setActiveChat(null);
    if (!isTimeUp && game.hasWon && !game.victoryDismissed) {
      setShowVictory(true);
      playVictoryFanfare(soundEnabledRef.current);
    }
  }, [game.hasWon, game.victoryDismissed, isTimeUp]);

  const handleSellCharacter = useCallback(
    (slotIndex: number) => {
      if (isTimeUp) return;
      const slot = game.slots[slotIndex];
      if (!slot || slot.kind !== 'character') return;

      setGame((prev) => {
        if (prev.timeExpired || (prev.sessionEndsAt !== null && Date.now() >= prev.sessionEndsAt)) {
          return prev;
        }
        const current = prev.slots[slotIndex];
        if (!current || current.kind !== 'character') return prev;
        const nextSlots = [...prev.slots];
        nextSlots[slotIndex] = null;
        return {
          ...prev,
          coins: prev.coins + SELL_REWARD,
          slots: nextSlots,
        };
      });

      playSellCoin(soundEnabledRef.current);
      addPopup(slotIndex, `+${SELL_REWARD}`, 'sell');
      showToast(`${slot.name} dijual (+${SELL_REWARD} koin). Slot kosong siap dipakai.`);
    },
    [addPopup, game.slots, isTimeUp, showToast]
  );

  const handleToggleSound = useCallback(() => {
    setGame((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleToggleMusic = useCallback(() => {
    musicStartedByGestureRef.current = true;
    setGame((prev) => {
      const next = !prev.musicEnabled;
      if (next) {
        startKecapiSuling();
      } else {
        stopKecapiSuling();
      }
      return { ...prev, musicEnabled: next };
    });
  }, []);

  const handleContinueAfterWin = useCallback(() => {
    setShowVictory(false);
    setGame((prev) => ({ ...prev, victoryDismissed: true }));
  }, []);

  const handleOpenAwardingFromVictory = useCallback(() => {
    setShowVictory(false);
    setGame((prev) => ({ ...prev, victoryDismissed: true }));
    setShowAwarding(true);
  }, []);

  const handleResetGame = useCallback(
    (switchPlayer = false) => {
      openingTimersRef.current.forEach((id) => window.clearTimeout(id));
      openingTimersRef.current = [];
      notifiedReadyRef.current.clear();
      coinAwardNotifiedRef.current = false;
      timeExpiredHandledRef.current = false;
      setActiveChat(null);
      setShowVictory(false);
      setShowAwarding(false);
      setConfirmReset(false);
      setPopups([]);
      setConfettiBySlot({});
      if (switchPlayer) {
        stopKecapiSuling();
        musicStartedByGestureRef.current = false;
      }
      setNow(Date.now());
      setGame((prev) =>
        createInitialState({
          soundEnabled: prev.soundEnabled,
          musicEnabled: prev.musicEnabled,
          playerName: switchPlayer ? '' : prev.playerName,
          tokenUnlocked: switchPlayer ? false : prev.tokenUnlocked,
          sessionEndsAt: switchPlayer ? null : Date.now() + SESSION_DURATION_MS,
        })
      );
      showToast(
        switchPlayer
          ? 'Silakan masukkan nama lengkap dan token untuk pemain baru.'
          : `Permainan direset. Modal awal ${INITIAL_COINS} koin siap!`
      );
    },
    [showToast]
  );

  // Tampilkan gerbang Nama Lengkap + Token sebelum game dimulai
  if (!game.tokenUnlocked || !game.playerName.trim()) {
    return (
      <TokenGateScreen
        initialName={game.playerName}
        onUnlock={handleUnlockGame}
      />
    );
  }

  const totalConversations = activeConversations.length;
  const masteryPct =
    totalConversations > 0 ? Math.round((activeMasteredCount / totalConversations) * 100) : 0;

  return (
    <div className="relative flex min-h-[100svh] flex-col">
      <VillageBackdrop />

      {/* Top Bar Ringkas + Tombol Reset di Kanan Atas */}
      <header className="sticky top-0 z-30 border-b border-[#6b451c]/25 bg-[#f7eed9]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
          <div className="min-w-0 truncate font-display text-base font-extrabold tracking-tight text-[#3d2610] whitespace-nowrap sm:text-xl">
            Boboko Kejutan
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Tombol Awarding Kertas Lontar */}
            <button
              type="button"
              onClick={() => setShowAwarding(true)}
              className={`lontar-paper flex min-h-[38px] items-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-bold transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 sm:px-3 sm:text-sm ${
                awardingUnlocked
                  ? 'border-amber-700 text-[#4b270b] shadow-[0_2px_0_#92400e]'
                  : 'border-[#9c7640]/60 text-[#5d3d1c]'
              }`}
              aria-label="Buka awarding kertas lontar"
            >
              <ScrollText className={`h-4 w-4 ${awardingUnlocked ? 'text-[#b45309]' : 'text-[#815c30]'}`} />
              <span className="hidden md:inline">Awarding</span>
            </button>

            <button
              type="button"
              onClick={() => {
                syncRankBoard();
                setShowRank(true);
              }}
              className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#8f6632]/35 bg-[#fffaf0] px-2 py-1.5 text-xs font-bold text-[#4a2f12] transition-colors hover:bg-[#f2e4c7] whitespace-nowrap shrink-0 sm:px-3 sm:text-sm"
              aria-label="Buka papan rank semua level"
            >
              <Trophy className="h-4 w-4 text-amber-600" />
              <span className="hidden lg:inline">Rank</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDatabase(true)}
              disabled={isTimeUp}
              className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#8f6632]/35 bg-[#fffaf0] px-2 py-1.5 text-xs font-bold text-[#4a2f12] transition-colors hover:bg-[#f2e4c7] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 sm:px-3 sm:text-sm"
              aria-label="Buka database percakapan"
            >
              <Database className="h-4 w-4 text-emerald-700" />
              <span className="hidden lg:inline">Database</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPhrasebook(true)}
              disabled={isTimeUp}
              className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#8f6632]/35 bg-[#fffaf0] px-2 py-1.5 text-xs font-bold text-[#4a2f12] transition-colors hover:bg-[#f2e4c7] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 sm:px-3 sm:text-sm"
              aria-label="Buka catatan percakapan"
            >
              <BookOpen className="h-4 w-4 text-[#c85527]" />
              <span className="tabular-nums">
                {activeMasteredCount}/{totalConversations}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleMusic}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors sm:h-10 sm:w-10 ${
                game.musicEnabled
                  ? 'border-emerald-700/45 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-[#8f6632]/35 bg-[#fffaf0] text-[#7c6142] hover:bg-[#f2e4c7]'
              }`}
              aria-label={game.musicEnabled ? 'Matikan musik kecapi suling' : 'Nyalakan musik kecapi suling'}
              title={game.musicEnabled ? 'Musik Kecapi Suling: Aktif' : 'Musik Kecapi Suling: Mati'}
            >
              <Music className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8f6632]/35 bg-[#fffaf0] text-[#4a2f12] transition-colors hover:bg-[#f2e4c7] sm:h-10 sm:w-10"
              aria-label={game.soundEnabled ? 'Matikan efek suara' : 'Nyalakan efek suara'}
              title={game.soundEnabled ? 'Efek Suara: Aktif' : 'Efek Suara: Mati'}
            >
              {game.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Tombol Reset di Kanan Atas */}
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[38px] items-center gap-1 rounded-xl border border-red-700/35 bg-red-50 px-2 py-1.5 text-xs font-bold text-red-800 transition-colors hover:bg-red-100 whitespace-nowrap shrink-0 sm:px-3 sm:text-sm"
              aria-label="Reset permainan"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-10">
        {/* Judul, Sisa Waktu 30 Menit & Tombol Awarding */}
        <section className="mb-4 flex flex-col gap-2.5 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold leading-tight text-[#253b16] text-balance sm:text-3xl">
              Boboko Kejutan: Ngobrol Sunda
            </h1>
            <p className="mt-1 text-xs font-semibold text-[#2f4d1c] sm:text-sm">
              Pemain: <strong>{game.playerName}</strong> · {dailyPack.title} ({dailyEditionLabel}) · Update tiap 1 jam
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timer 30 Menit */}
            <div
              role="timer"
              aria-live="off"
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold tabular-nums sm:text-sm ${
                isTimeUp
                  ? 'border-red-700 bg-red-100 text-red-900'
                  : sessionRemainingMs <= 60_000
                  ? 'border-red-600 bg-red-50 text-red-800'
                  : sessionRemainingMs <= 5 * 60_000
                  ? 'border-amber-600 bg-amber-50 text-amber-900'
                  : 'border-[#7b5228] bg-[#fbf7ee] text-[#3d2610]'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>
                {isTimeUp
                  ? '00:00 · Waktu Habis'
                  : `Sisa ${formatDurationMMSS(sessionRemainingMs)}`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowAwarding(true)}
              className={`lontar-paper rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-transform hover:-translate-y-0.5 whitespace-nowrap ${
                awardingUnlocked
                  ? 'border-amber-700 text-[#4b270b] shadow-[0_3px_0_#92400e]'
                  : 'border-[#8e6732]/60 text-[#5d3d1c]'
              }`}
            >
              {awardingUnlocked
                ? '📜 Unduh Awarding Kertas Lontar'
                : `📜 Awarding (${formatCoins(game.coins)}/${formatCoins(AWARDING_COIN_TARGET)} koin)`}
            </button>
          </div>
        </section>

        {/* Peringatan Waktu Habis */}
        {isTimeUp && (
          <div className="mb-4 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-red-700/60 bg-red-50/95 px-4 py-3 text-center shadow-sm sm:flex-row sm:text-left">
            <div>
              <div className="font-display text-base font-extrabold text-red-900">
                Waktu pengerjaan 30 menit telah habis
              </div>
              <p className="text-xs font-medium text-red-800">
                {awardingUnlocked
                  ? 'Seluruh jawaban dan skor sekarang terkunci. Kamu bisa mengunduh piagam Awarding Kertas Lontar.'
                  : `Seluruh jawaban dan skor sekarang terkunci. Awarding masih terkunci karena koin belum mencapai ${formatCoins(AWARDING_COIN_TARGET)}.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAwarding(true)}
              className={`btn-3d-primary min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-extrabold text-white whitespace-nowrap ${
                awardingUnlocked ? 'bg-[#c85527]' : 'bg-[#6f5a44]'
              }`}
            >
              {awardingUnlocked ? 'Unduh Awarding' : 'Status Awarding (Terkunci)'}
            </button>
          </div>
        )}

        {/* Papan Skor Bambu + Rank Semua Level */}
        <section
          aria-label="Statistik permainan"
          className="mb-5 grid grid-cols-2 overflow-hidden rounded-2xl border-2 border-[#7b5228] bg-[#fbf7ee]/95 shadow-[0_6px_0_rgba(123,82,40,0.22)] sm:grid-cols-4"
        >
          <div className="border-r border-b border-[#c9a870] px-3 py-3 text-center sm:border-b-0 sm:px-4 sm:py-3.5">
            <div className="text-[11px] font-semibold text-[#75512a] sm:text-xs">Koin</div>
            <div className="mt-0.5 font-display text-xl font-extrabold text-[#b45309] tabular-nums sm:text-2xl">
              {formatCoins(game.coins)}
            </div>
            <div className="mx-auto mt-1 h-1.5 w-full max-w-[110px] overflow-hidden rounded-full bg-[#e4d2b0]">
              <div
                className="h-full origin-left rounded-full bg-amber-600 transition-transform duration-300"
                style={{ transform: `scaleX(${Math.min(1, game.coins / AWARDING_COIN_TARGET)})` }}
              />
            </div>
            <div className="mt-0.5 text-[10px] font-semibold text-[#7a5429] tabular-nums">
              Target {formatCoins(AWARDING_COIN_TARGET)}
            </div>
          </div>

          <div className="border-b border-[#c9a870] px-3 py-3 text-center sm:border-r sm:border-b-0 sm:px-4 sm:py-3.5">
            <div className="text-[11px] font-semibold text-[#75512a] sm:text-xs">Penghasilan</div>
            <div className="mt-0.5 font-display text-xl font-extrabold text-emerald-800 tabular-nums sm:text-2xl">
              +{totalIncomePerSec}/dtk
            </div>
            <div className="mt-1 text-[10px] font-semibold text-[#6b4d2b]">
              Pasif tiap detik
            </div>
          </div>

          <div className="border-r border-[#c9a870] px-3 py-3 text-center sm:px-4 sm:py-3.5">
            <div className="text-[11px] font-semibold text-[#75512a] sm:text-xs">Ngobrol Benar</div>
            <div className="mt-0.5 font-display text-xl font-extrabold text-[#3d2610] tabular-nums sm:text-2xl">
              {activeMasteredCount}/{totalConversations}
            </div>
            <div className="mx-auto mt-1 h-1.5 w-full max-w-[110px] overflow-hidden rounded-full bg-[#e4d2b0]">
              <div
                className="h-full origin-left rounded-full bg-emerald-700 transition-transform duration-300"
                style={{ transform: `scaleX(${masteryPct / 100})` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              syncRankBoard();
              setShowRank(true);
            }}
            className="flex flex-col items-center justify-center px-3 py-3 text-center transition-colors hover:bg-amber-50/80 sm:px-4 sm:py-3.5"
            aria-label="Lihat semua tingkatan rank"
          >
            <div className="text-[11px] font-semibold text-[#75512a] sm:text-xs">Rank Pemain</div>
            <div className="mt-0.5 font-display text-sm font-extrabold leading-tight text-[#3d2610] sm:text-base">
              {currentRank.emoji} {currentRank.title}
            </div>
            <div className="mt-0.5 text-[11px] font-bold text-[#c85527] tabular-nums">
              Lv.{playerLevel} · Lihat Rank
            </div>
          </button>
        </section>

        {/* Panggung 3D Anyaman Bambu (6 Slot) */}
        <section aria-label="Pekarangan 6 slot boboko" className="stage-perspective relative flex-1">
          <div className="stage-board bamboo-deck-surface rounded-[26px] border-[3px] border-[#6b451c] p-3.5 sm:rounded-[30px] sm:p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#7a5022]/25 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#4e3113] tabular-nums sm:text-sm">
                <span>Pekarangan Saung</span>
                <span aria-hidden="true">·</span>
                <span>
                  {occupiedCount}/{unlockedSlots} slot terbuka (maks. {MAX_SLOTS})
                </span>
                {nextUnlockCost !== null && (
                  <>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden text-[#9a460b] sm:inline">
                      Slot baru {formatCoins(nextUnlockCost)} koin (×3)
                    </span>
                  </>
                )}
                <span className="hidden md:inline" aria-hidden="true">
                  ·
                </span>
                <span className="hidden text-[#7a4b15] md:inline">
                  Peluang Emas {Math.round(GOLD_CHANCE * 100)}% (3×)
                </span>
              </div>

              {isTimeUp ? (
                <button
                  type="button"
                  disabled
                  className="btn-3d-primary hidden min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#8a7d6f] px-5 py-2.5 text-sm font-extrabold text-[#fffaf0] whitespace-nowrap cursor-not-allowed sm:inline-flex"
                >
                  <span>Waktu Habis · Terkunci</span>
                </button>
              ) : emptySlotIndex === -1 && nextUnlockCost !== null ? (
                <button
                  type="button"
                  onClick={() => handleUnlockSlot(unlockedSlots)}
                  disabled={!canAffordNextUnlock}
                  className="btn-3d-primary hidden min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#b45309] px-5 py-2.5 text-sm font-extrabold text-[#fffaf0] whitespace-nowrap disabled:cursor-not-allowed disabled:bg-[#8a7d6f] sm:inline-flex"
                >
                  <span>Buka Slot {unlockedSlots + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatCoins(nextUnlockCost)} koin</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleBuyBoboko()}
                  disabled={!canBuyBoboko}
                  className="btn-3d-primary hidden min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#c85527] px-5 py-2.5 text-sm font-extrabold text-[#fffaf0] whitespace-nowrap disabled:cursor-not-allowed disabled:bg-[#8a7d6f] sm:inline-flex"
                >
                  <span>Beli Boboko</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{BOBOKO_COST} koin</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {game.slots.map((item, index) => {
                const isSlotUnlocked = index < unlockedSlots;
                const isNextToUnlock = index === unlockedSlots;
                const unlockCost = isSlotUnlocked ? 0 : getSlotUnlockCost(index);
                return (
                  <SlotCard
                    key={item ? item.id : `empty_${index}`}
                    index={index}
                    item={item}
                    now={now}
                    locked={isTimeUp}
                    isSlotUnlocked={isSlotUnlocked}
                    isNextToUnlock={isNextToUnlock}
                    unlockCost={unlockCost}
                    canAffordUnlock={game.coins >= unlockCost}
                    onUnlockSlot={() => handleUnlockSlot(index)}
                    popups={popups.filter((p) => p.slotIndex === index)}
                    confettiSeed={confettiBySlot[index]?.seed ?? null}
                    confettiGold={confettiBySlot[index]?.isGold ?? false}
                    onBuyHere={() => handleBuyBoboko(index)}
                    canAffordBoboko={canAffordBoboko}
                    onOpenBoboko={handleOpenBoboko}
                    onChatCharacter={handleChatCharacter}
                    onSellCharacter={handleSellCharacter}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* Footer ringkas & Nama Author */}
        <footer className="mt-6 space-y-1 text-center text-xs font-semibold text-[#eefce1] drop-shadow-[0_1px_2px_rgba(30,52,16,0.55)] sm:mt-8">
          <p>
            Tunggu 5 detik → ketuk boboko hingga meledak → ngobrol Sunda (+{CHAT_REWARD} koin &amp; naik level) → harga buka slot baru ×3.
          </p>
          <p className="text-[#fef9c3]">
            Boboko Kejutan: Ngobrol Sunda · Author: <strong>{AUTHOR_NAME}</strong>
          </p>
        </footer>
      </main>

      {/* Tombol Utama di Zona Jempol HP */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#6b451c]/25 bg-[#f7eed9]/92 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
        {isTimeUp ? (
          <button
            type="button"
            onClick={() => setShowAwarding(true)}
            className={`btn-3d-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-base font-extrabold text-[#fffaf0] ${
              awardingUnlocked ? 'bg-[#c85527]' : 'bg-[#6f5a44]'
            }`}
          >
            {awardingUnlocked
              ? '📜 Unduh Awarding Kertas Lontar'
              : `🔒 Awarding Terkunci (${formatCoins(game.coins)}/${formatCoins(AWARDING_COIN_TARGET)})`}
          </button>
        ) : emptySlotIndex === -1 && nextUnlockCost !== null ? (
          <button
            type="button"
            onClick={() => handleUnlockSlot(unlockedSlots)}
            disabled={!canAffordNextUnlock}
            className="btn-3d-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#b45309] px-5 py-3 text-base font-extrabold text-[#fffaf0] disabled:cursor-not-allowed disabled:bg-[#8a7d6f]"
          >
            {canAffordNextUnlock
              ? `Buka Slot ${unlockedSlots + 1} · ${formatCoins(nextUnlockCost)} Koin`
              : `Slot ${unlockedSlots + 1} (${formatCoins(nextUnlockCost)} koin)`}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleBuyBoboko()}
            disabled={!canBuyBoboko}
            className="btn-3d-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#c85527] px-5 py-3 text-base font-extrabold text-[#fffaf0] disabled:cursor-not-allowed disabled:bg-[#8a7d6f]"
          >
            {emptySlotIndex === -1
              ? 'Semua Slot Penuh (6/6)'
              : !canAffordBoboko
              ? `Koin Kurang (${BOBOKO_COST} koin)`
              : `Beli Boboko · ${BOBOKO_COST} Koin`}
          </button>
        )}
      </div>

      {/* Toast Pemberitahuan Singkat */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center px-4">
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="animate-modal-rise w-full max-w-sm rounded-2xl border-2 border-[#6b451c] bg-[#fffaf0] px-4 py-2.5 text-center text-sm font-bold text-[#3b250f] shadow-lg"
          >
            {toast.text}
          </div>
        </div>
      )}

      {/* Modal Ngobrol Sunda */}
      {activeChat && (
        <ChatModal
          chat={activeChat}
          masteredCount={activeMasteredCount}
          totalConversations={totalConversations}
          onSelectOption={handleSelectAnswer}
          onClose={handleCloseChat}
        />
      )}

      {/* Modal Catatan Ngobrol */}
      {showPhrasebook && (
        <PhrasebookModal
          conversations={activeConversations}
          masteredIds={game.masteredIds}
          onClose={() => setShowPhrasebook(false)}
        />
      )}

      {/* Modal Database Percakapan per Karakter */}
      {showDatabase && (
        <DatabaseModal
          user={user}
          authReady={authReady}
          isUsingCloud={isUsingCloud}
          loading={dbLoading}
          conversations={activeConversations}
          errorMsg={dbError}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onSeedDefaults={handleSeedDefaults}
          onCreate={handleCreateConversation}
          onUpdate={handleUpdateConversation}
          onDelete={handleDeleteConversation}
          onClose={() => setShowDatabase(false)}
        />
      )}

      {/* Modal Awarding Kertas Lontar */}
      {showAwarding && (
        <AwardingLontarModal
          unlocked={awardingUnlocked}
          unlockedByCoins={awardingUnlockedByCoins}
          timeExpired={isTimeUp}
          playerName={game.playerName}
          playerLevel={playerLevel}
          masteredCount={activeMasteredCount}
          totalConversations={totalConversations}
          coins={game.coins}
          totalCorrect={game.totalCorrect}
          totalBobokoOpened={game.totalBobokoOpened}
          editionLabel={dailyEditionLabel}
          completedAt={game.completedAt}
          onDownloaded={() => showToast('Awarding Kertas Lontar berhasil diunduh!')}
          onClose={() => setShowAwarding(false)}
        />
      )}

      {/* Modal Rank Semua Level */}
      {showRank && (
        <RankModal
          playerName={game.playerName}
          playerLevel={playerLevel}
          coins={game.coins}
          masteredCount={activeMasteredCount}
          totalConversations={totalConversations}
          rankBoard={rankBoard}
          onClose={() => setShowRank(false)}
        />
      )}

      {/* Modal Kemenangan */}
      {showVictory && (
        <VictoryModal
          coins={game.coins}
          totalCorrect={game.totalCorrect}
          totalBobokoOpened={game.totalBobokoOpened}
          totalConversations={totalConversations}
          onOpenAwarding={handleOpenAwardingFromVictory}
          onContinue={handleContinueAfterWin}
          onReset={() => handleResetGame(false)}
        />
      )}

      {/* Modal Konfirmasi Reset */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140b]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-title"
        >
          <div className="animate-modal-rise w-full max-w-sm rounded-[24px] border-2 border-[#6b451c] bg-[#fbf7ee] p-5 text-center shadow-2xl">
            <h2 id="reset-title" className="font-display text-xl font-extrabold text-[#2b1d12]">
              Reset permainan?
            </h2>
            <p className="mt-2 text-sm text-[#5c3f24]">
              Semua koin, warga kampung, dan progres hari ini akan dikembalikan ke modal awal {INITIAL_COINS} koin. Data percakapan di Firebase tetap aman.
            </p>
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={() => handleResetGame(false)}
                className="min-h-[46px] w-full rounded-xl bg-[#b91c1c] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#7f1d1d]"
              >
                Ya, Reset Permainan
              </button>
              <button
                type="button"
                onClick={() => handleResetGame(true)}
                className="min-h-[44px] w-full rounded-xl border-2 border-[#b88f54] bg-[#f4e7ce] px-4 py-2 text-sm font-bold text-[#4f3214]"
              >
                Reset &amp; Ganti Nama / Token
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] w-full rounded-xl px-4 py-1.5 text-sm font-bold text-[#6e4d29] hover:bg-[#efe3c8]"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
