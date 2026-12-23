import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  CONVERSATIONS,
  type CharacterId,
  type SundaConversation,
} from './gameData';

export const VALID_CHARACTER_IDS: readonly CharacterId[] = [
  'mang_ujang',
  'ceu_entin',
  'pa_guru',
  'neng_lilis',
  'jang_asep',
  'nini_iroh',
];

export const CONVERSATION_LIMITS = {
  questionMax: 160,
  answerMax: 120,
  meaningMax: 200,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMax: 128,
} as const;

export interface ConversationInput {
  characterId: CharacterId;
  question: string;
  correct: string;
  wrong1: string;
  wrong2: string;
  meaning: string;
  isCore?: boolean;
}

export function validateConversationInput(input: ConversationInput): {
  valid: boolean;
  error?: string;
  sanitized?: ConversationInput;
} {
  if (!VALID_CHARACTER_IDS.includes(input.characterId)) {
    return { valid: false, error: 'Karakter tidak valid.' };
  }

  const question = input.question.trim().slice(0, CONVERSATION_LIMITS.questionMax);
  const correct = input.correct.trim().slice(0, CONVERSATION_LIMITS.answerMax);
  const wrong1 = input.wrong1.trim().slice(0, CONVERSATION_LIMITS.answerMax);
  const wrong2 = input.wrong2.trim().slice(0, CONVERSATION_LIMITS.answerMax);
  const meaning = input.meaning.trim().slice(0, CONVERSATION_LIMITS.meaningMax);

  if (!question || !correct || !wrong1 || !wrong2 || !meaning) {
    return { valid: false, error: 'Semua kolom percakapan wajib diisi.' };
  }

  return {
    valid: true,
    sanitized: {
      characterId: input.characterId,
      question,
      correct,
      wrong1,
      wrong2,
      meaning,
      isCore: Boolean(input.isCore),
    },
  };
}

function getCollectionPath(uid: string): string {
  return `users/${uid}/conversations`;
}

function isSafeDocId(id: string): boolean {
  return id.length >= 1 && id.length <= CONVERSATION_LIMITS.idMax && CONVERSATION_LIMITS.idPattern.test(id);
}

export async function listUserConversations(uid: string): Promise<SundaConversation[]> {
  const path = getCollectionPath(uid);
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const rows: SundaConversation[] = [];

    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (
        typeof d.characterId === 'string' &&
        VALID_CHARACTER_IDS.includes(d.characterId as CharacterId) &&
        typeof d.question === 'string' &&
        typeof d.correct === 'string' &&
        typeof d.wrong1 === 'string' &&
        typeof d.wrong2 === 'string' &&
        typeof d.meaning === 'string'
      ) {
        rows.push({
          id: docSnap.id,
          characterId: d.characterId as CharacterId,
          question: d.question,
          correct: d.correct,
          wrong1: d.wrong1,
          wrong2: d.wrong2,
          meaning: d.meaning,
          isCore: Boolean(d.isCore),
          source: 'firestore',
        });
      }
    });

    rows.sort((a, b) => {
      if (a.isCore !== b.isCore) return a.isCore ? -1 : 1;
      return a.id.localeCompare(b.id);
    });

    return rows;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedDefaultConversations(
  uid: string,
  items: SundaConversation[] = CONVERSATIONS
): Promise<void> {
  const path = getCollectionPath(uid);
  try {
    const batch = writeBatch(db);
    items.slice(0, 10).forEach((conv) => {
      const docId = conv.id;
      if (!isSafeDocId(docId)) return;
      const ref = doc(db, path, docId);
      batch.set(ref, {
        ownerId: uid,
        characterId: conv.characterId,
        question: conv.question.slice(0, CONVERSATION_LIMITS.questionMax),
        correct: conv.correct.slice(0, CONVERSATION_LIMITS.answerMax),
        wrong1: conv.wrong1.slice(0, CONVERSATION_LIMITS.answerMax),
        wrong2: conv.wrong2.slice(0, CONVERSATION_LIMITS.answerMax),
        meaning: conv.meaning.slice(0, CONVERSATION_LIMITS.meaningMax),
        isCore: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createConversation(
  uid: string,
  input: ConversationInput
): Promise<SundaConversation> {
  const check = validateConversationInput(input);
  if (!check.valid || !check.sanitized) {
    throw new Error(check.error ?? 'Data tidak valid.');
  }

  const docId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = getCollectionPath(uid);

  try {
    const ref = doc(db, path, docId);
    await setDoc(ref, {
      ownerId: uid,
      characterId: check.sanitized.characterId,
      question: check.sanitized.question,
      correct: check.sanitized.correct,
      wrong1: check.sanitized.wrong1,
      wrong2: check.sanitized.wrong2,
      meaning: check.sanitized.meaning,
      isCore: Boolean(check.sanitized.isCore),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: docId,
      ...check.sanitized,
      isCore: Boolean(check.sanitized.isCore),
      source: 'firestore',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docId}`);
  }
}

export async function updateConversation(
  uid: string,
  conversationId: string,
  input: ConversationInput
): Promise<void> {
  if (!isSafeDocId(conversationId)) {
    throw new Error('ID percakapan tidak valid.');
  }
  const check = validateConversationInput(input);
  if (!check.valid || !check.sanitized) {
    throw new Error(check.error ?? 'Data tidak valid.');
  }

  const path = getCollectionPath(uid);
  try {
    const ref = doc(db, path, conversationId);
    await updateDoc(ref, {
      characterId: check.sanitized.characterId,
      question: check.sanitized.question,
      correct: check.sanitized.correct,
      wrong1: check.sanitized.wrong1,
      wrong2: check.sanitized.wrong2,
      meaning: check.sanitized.meaning,
      isCore: Boolean(check.sanitized.isCore),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${path}/${conversationId}`);
  }
}

export async function deleteConversation(uid: string, conversationId: string): Promise<void> {
  if (!isSafeDocId(conversationId)) {
    throw new Error('ID percakapan tidak valid.');
  }
  const path = getCollectionPath(uid);
  try {
    await deleteDoc(doc(db, path, conversationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${path}/${conversationId}`);
  }
}
