import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { useLibraryAiStore } from '../stores/useLibraryAiStore';

// In-memory mock for localStorage in Node test environment
const createLocalStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
};

describe('Library AI Conversation History Store (Lazy Persistence Lifecycle)', () => {
  beforeAll(() => {
    const mockStorage = createLocalStorageMock();
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
    Object.defineProperty(globalThis, 'window', {
      value: globalThis,
      writable: true,
    });
  });

  beforeEach(() => {
    globalThis.localStorage.clear();
    useLibraryAiStore.getState().clearAllConversations();
  });

  it('starts with empty conversations and null active ID when cleared', () => {
    const state = useLibraryAiStore.getState();
    expect(state.conversations).toEqual([]);
    expect(state.activeConversationId).toBeNull();
  });

  it('does NOT save or add empty conversation when createNewChat is called', () => {
    useLibraryAiStore.getState().createNewChat();
    const state = useLibraryAiStore.getState();

    expect(state.activeConversationId).toBeNull();
    expect(state.conversations.length).toBe(0);
    expect(globalThis.localStorage.getItem('islamic_library_ai_conversations_v1')).toBeNull();
  });

  it('saves conversation only after first message is sent, with auto-generated title', () => {
    const convId = useLibraryAiStore.getState().addMessage(null, {
      id: 'msg_1',
      sender: 'user',
      text: 'Wudu ke kitne faraiz hain?',
      timestamp: Date.now(),
    });

    const state = useLibraryAiStore.getState();
    expect(convId).toBeDefined();
    expect(state.conversations.length).toBe(1);
    expect(state.conversations[0].id).toBe(convId);
    expect(state.conversations[0].title).toBe('Wudu ke kitne faraiz hain?');
    expect(state.conversations[0].messages.length).toBe(1);
    expect(state.activeConversationId).toBe(convId);

    // Verify localStorage persistence
    const stored = globalThis.localStorage.getItem('islamic_library_ai_conversations_v1');
    expect(stored).not.toBeNull();
    const parsed = JSON.parse(stored!);
    expect(parsed.length).toBe(1);
    expect(parsed[0].title).toBe('Wudu ke kitne faraiz hain?');
  });

  it('supports image query fallback title if user sends image without text', () => {
    const convId = useLibraryAiStore.getState().addMessage(null, {
      id: 'msg_img',
      sender: 'user',
      text: '',
      images: [{ id: 'img1', url: 'data:image/png;base64,123' }],
      timestamp: Date.now(),
    });

    const activeConv = useLibraryAiStore.getState().getActiveConversation();
    expect(activeConv?.id).toBe(convId);
    expect(activeConv?.title).toBe('Image Reference Query');
  });

  it('saves subsequent messages in the same active conversation', () => {
    const convId = useLibraryAiStore.getState().addMessage(null, {
      id: 'msg_u1',
      sender: 'user',
      text: 'Namaz ke sharaait',
      timestamp: 1000,
    });

    useLibraryAiStore.getState().addMessage(convId, {
      id: 'msg_a1',
      sender: 'assistant',
      text: 'Namaz ke 6 sharaait hain.',
      timestamp: 2000,
      sources: [{ bookTitle: 'Bahar-e-Shariat', volume: 1, printedPage: 100 }],
    });

    useLibraryAiStore.getState().addMessage(convId, {
      id: 'msg_u2',
      sender: 'user',
      text: 'Tafseel batayein',
      timestamp: 3000,
    });

    const conv = useLibraryAiStore.getState().getActiveConversation();
    expect(conv?.messages.length).toBe(3);
    expect(conv?.messages[0].sender).toBe('user');
    expect(conv?.messages[1].sender).toBe('assistant');
    expect(conv?.messages[1].sources?.[0].bookTitle).toBe('Bahar-e-Shariat');
    expect(conv?.messages[2].sender).toBe('user');
  });

  it('allows switching between different saved conversations', () => {
    const id1 = useLibraryAiStore.getState().addMessage(null, {
      id: 'u1',
      sender: 'user',
      text: 'First Conversation',
      timestamp: Date.now(),
    });

    const id2 = useLibraryAiStore.getState().addMessage(null, {
      id: 'u2',
      sender: 'user',
      text: 'Second Conversation',
      timestamp: Date.now(),
    });

    expect(useLibraryAiStore.getState().activeConversationId).toBe(id2);
    expect(useLibraryAiStore.getState().conversations.length).toBe(2);

    // Select the first conversation
    useLibraryAiStore.getState().selectConversation(id1);
    expect(useLibraryAiStore.getState().activeConversationId).toBe(id1);
    expect(useLibraryAiStore.getState().getActiveConversation()?.title).toBe('First Conversation');
  });

  it('deletes a conversation without affecting other conversations', () => {
    const id1 = useLibraryAiStore.getState().addMessage(null, {
      id: 'u1',
      sender: 'user',
      text: 'Chat To Keep',
      timestamp: Date.now(),
    });

    const id2 = useLibraryAiStore.getState().addMessage(null, {
      id: 'u2',
      sender: 'user',
      text: 'Chat To Delete',
      timestamp: Date.now(),
    });

    expect(useLibraryAiStore.getState().conversations.length).toBe(2);

    // Delete id2
    useLibraryAiStore.getState().deleteConversation(id2);
    const state = useLibraryAiStore.getState();
    expect(state.conversations.length).toBe(1);
    expect(state.conversations[0].id).toBe(id1);
    expect(state.activeConversationId).toBe(id1);
  });
});
