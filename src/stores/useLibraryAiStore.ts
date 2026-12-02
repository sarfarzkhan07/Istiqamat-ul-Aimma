import { create } from 'zustand';

export interface LibraryAiSourceCitation {
  bookTitle: string;
  sectionLabel?: string;
  volume?: string | number;
  page?: number;
  printedPage?: number;
  readerUrl?: string;
}

export interface ChatMessageImage {
  id: string;
  url: string;
  name?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  images?: ChatMessageImage[];
  timestamp: number;
  sources?: LibraryAiSourceCitation[];
}

export interface LibraryAiConversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

const STORAGE_KEY = 'islamic_library_ai_conversations_v1';
const ACTIVE_ID_KEY = 'islamic_library_ai_active_id_v1';

const isLocalStorageAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
};

const generateId = (prefix: string = 'conv') => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
};

const createTitleFromText = (text: string, hasImages?: boolean): string => {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean) {
    return clean.length > 36 ? `${clean.substring(0, 36)}...` : clean;
  }
  if (hasImages) {
    return 'Image Reference Query';
  }
  return 'New Chat';
};

const loadInitialConversations = (): { conversations: LibraryAiConversation[]; activeId: string | null } => {
  if (!isLocalStorageAvailable()) {
    return { conversations: [], activeId: null };
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed: LibraryAiConversation[] = saved ? JSON.parse(saved) : [];
    // Strictly load only non-empty conversations with actual messages
    const validConversations = Array.isArray(parsed)
      ? parsed.filter(
          (c) =>
            c &&
            typeof c.id === 'string' &&
            Array.isArray(c.messages) &&
            c.messages.length > 0
        )
      : [];
    const savedActiveId = localStorage.getItem(ACTIVE_ID_KEY);

    let activeId: string | null = null;
    if (savedActiveId && validConversations.some((c) => c.id === savedActiveId)) {
      activeId = savedActiveId;
    }

    return { conversations: validConversations, activeId };
  } catch (err) {
    console.error('Failed to load AI conversations from localStorage:', err);
    return { conversations: [], activeId: null };
  }
};

const persistState = (conversations: LibraryAiConversation[], activeId: string | null) => {
  if (!isLocalStorageAvailable()) return;
  try {
    // Only persist conversations that have at least one message
    const toPersist = conversations.filter((c) => c.messages && c.messages.length > 0);
    if (toPersist.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }

    if (activeId && toPersist.some((c) => c.id === activeId)) {
      localStorage.setItem(ACTIVE_ID_KEY, activeId);
    } else {
      localStorage.removeItem(ACTIVE_ID_KEY);
    }
  } catch (err) {
    console.error('Failed to persist AI conversations to localStorage:', err);
  }
};

interface LibraryAiState {
  conversations: LibraryAiConversation[];
  activeConversationId: string | null;
  isSidebarOpen: boolean;

  // Actions
  createNewChat: () => void;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string | null, message: ChatMessage) => string;
  getActiveConversation: () => LibraryAiConversation | undefined;
  setSidebarOpen: (isOpen: boolean) => void;
  toggleSidebar: () => void;
  clearAllConversations: () => void;
}

const initialData = loadInitialConversations();

export const useLibraryAiStore = create<LibraryAiState>((set, get) => ({
  conversations: initialData.conversations,
  activeConversationId: initialData.activeId,
  isSidebarOpen: false,

  // 1. Create a fresh, temporary/unsaved active chat state
  // DO NOT add to conversations, DO NOT show in Recent list, DO NOT persist
  createNewChat: () => {
    set({ activeConversationId: null });
    if (isLocalStorageAvailable()) {
      localStorage.removeItem(ACTIVE_ID_KEY);
    }
  },

  selectConversation: (id: string) => {
    set((state) => {
      const exists = state.conversations.some((c) => c.id === id);
      if (!exists) return state;
      persistState(state.conversations, id);
      return { activeConversationId: id };
    });
  },

  deleteConversation: (id: string) => {
    set((state) => {
      const updated = state.conversations.filter((c) => c.id !== id);
      let nextActiveId = state.activeConversationId;

      if (state.activeConversationId === id) {
        nextActiveId = updated.length > 0 ? updated[0].id : null;
      }

      persistState(updated, nextActiveId);
      return {
        conversations: updated,
        activeConversationId: nextActiveId,
      };
    });
  },

  // 2. Only after first message is sent: convert temporary chat into saved conversation with title
  addMessage: (conversationId: string | null, message: ChatMessage): string => {
    const state = get();
    const existingIndex = conversationId
      ? state.conversations.findIndex((c) => c.id === conversationId)
      : -1;

    let targetConvId: string;
    let updatedConversations: LibraryAiConversation[];

    if (existingIndex === -1) {
      // First message in a new conversation: generate ID, create conversation, and add to History
      targetConvId = conversationId || generateId('conv');
      const newTitle =
        message.sender === 'user'
          ? createTitleFromText(message.text, !!message.images?.length)
          : 'New Chat';

      const newConv: LibraryAiConversation = {
        id: targetConvId,
        title: newTitle,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [message],
      };

      updatedConversations = [newConv, ...state.conversations];
    } else {
      targetConvId = conversationId!;
      const target = state.conversations[existingIndex];
      const newMessages = [...target.messages, message];

      let newTitle = target.title;
      if ((!newTitle || newTitle === 'New Chat') && message.sender === 'user') {
        newTitle = createTitleFromText(message.text, !!message.images?.length);
      }

      const updatedConv: LibraryAiConversation = {
        ...target,
        title: newTitle,
        updatedAt: Date.now(),
        messages: newMessages,
      };

      updatedConversations = [
        updatedConv,
        ...state.conversations.filter((c) => c.id !== targetConvId),
      ];
    }

    persistState(updatedConversations, targetConvId);
    set({
      conversations: updatedConversations,
      activeConversationId: targetConvId,
    });

    return targetConvId;
  },

  getActiveConversation: () => {
    const { conversations, activeConversationId } = get();
    if (!activeConversationId) return undefined;
    return conversations.find((c) => c.id === activeConversationId);
  },

  setSidebarOpen: (isOpen: boolean) => {
    set({ isSidebarOpen: isOpen });
  },

  toggleSidebar: () => {
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen }));
  },

  clearAllConversations: () => {
    set({
      conversations: [],
      activeConversationId: null,
    });
    persistState([], null);
  },
}));
