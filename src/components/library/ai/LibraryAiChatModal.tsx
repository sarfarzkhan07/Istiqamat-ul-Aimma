import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  Image as ImageIcon,
  Camera,
  Bot,
  Plus,
  Trash2,
  MessageSquare,
  History,
  BookMarked,
  BookOpen,
  Clock,
  ChevronLeft,
  ExternalLink,
  RotateCw,
  AlertCircle,
} from 'lucide-react';
import {
  useLibraryAiStore,
  ChatMessage,
  ChatMessageImage,
  LibraryAiConversation,
  LibraryAiSourceCitation,
} from '../../../stores/useLibraryAiStore';
import {
  generateMultilingualAiResponse,
  isUrduScript,
  resolveBookReaderUrl,
} from '../../../services/libraryAiLanguageService';

export type { ChatMessage, ChatMessageImage, LibraryAiConversation, LibraryAiSourceCitation };

export interface AttachedImage {
  id: string;
  url: string;
  name: string;
}

interface LibraryAiChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const formatRelativeTime = (timestamp: number): string => {
  const diffMs = Date.now() - timestamp;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export const LibraryAiChatModal: React.FC<LibraryAiChatModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const {
    conversations,
    activeConversationId,
    isSidebarOpen,
    createNewChat,
    selectConversation,
    deleteConversation,
    addMessage,
    getActiveConversation,
    setSidebarOpen,
    toggleSidebar,
  } = useLibraryAiStore();

  const [inputText, setInputText] = useState('');
  const [selectedImages, setSelectedImages] = useState<AttachedImage[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // Live Camera state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Voice recognition state
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const speechRecognitionRef = useRef<any>(null);

  const activeConversation = getActiveConversation();
  const currentMessages: ChatMessage[] = activeConversation ? activeConversation.messages : [];

  // Stop camera tracks cleanly
  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
    setCameraError(null);
  }, []);

  // Stop speech recognition cleanly
  const stopSpeechRecognition = useCallback(() => {
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (err) {
        // ignore
      }
      speechRecognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  // Reset sidebar to hidden when opening modal, without creating any empty conversations
  useEffect(() => {
    if (isOpen) {
      setSidebarOpen(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    } else {
      stopCameraStream();
      stopSpeechRecognition();
    }
  }, [isOpen, stopCameraStream, stopSpeechRecognition, setSidebarOpen]);

  // Clean up media streams and speech listeners on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
      stopSpeechRecognition();
    };
  }, [stopCameraStream, stopSpeechRecognition]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, isTyping, selectedImages]);

  // Attach camera stream when camera view opens
  useEffect(() => {
    if (!isCameraOpen) return;

    let mounted = true;

    const startCamera = async () => {
      setCameraError(null);
      try {
        if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
          throw new Error('Camera stream is not supported in this browser. Switching to file camera...');
        }

        // Stop previous stream if any
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: cameraFacingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err: any) {
        if (!mounted) return;
        console.warn('getUserMedia error:', err);
        setCameraError(
          err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
            ? 'Camera access permission was denied. Please allow camera access in browser settings.'
            : 'Direct camera stream unavailable. You can capture or pick a photo using file selector.'
        );
      }
    };

    startCamera();

    return () => {
      mounted = false;
    };
  }, [isCameraOpen, cameraFacingMode]);

  if (!isOpen) return null;

  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = () => {
        const newImage: AttachedImage = {
          id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          url: reader.result as string,
          name: file.name || 'Book_Page_Photo.jpg',
        };
        setSelectedImages((prev) => [...prev, newImage]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  const handleCameraCaptureFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  // Trigger camera button click
  const handleCameraBtnClick = () => {
    // If getUserMedia is available, open live camera viewfinder
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      setIsCameraOpen(true);
      setCameraError(null);
    } else {
      // Fallback directly to native camera capture input
      cameraInputRef.current?.click();
    }
  };

  // Snap photo from live video feed
  const handleSnapPhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    const newImage: AttachedImage = {
      id: `img_cam_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      url: dataUrl,
      name: `Camera_Capture_${new Date().toISOString().slice(0, 10)}.jpg`,
    };

    setSelectedImages((prev) => [...prev, newImage]);
    stopCameraStream();
  };

  // Switch front / rear camera
  const handleFlipCamera = () => {
    setCameraFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Toggle Voice Input / Web Speech Recognition
  const handleToggleVoice = () => {
    if (isListening) {
      stopSpeechRecognition();
      return;
    }

    setSpeechError(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please type your query.');
      setTimeout(() => setSpeechError(null), 4000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      // Language recognition: support Urdu / Pakistani English / multilingual
      recognition.lang = 'ur-PK';

      recognition.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript;
          }
        }
        if (transcript.trim()) {
          setInputText((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setSpeechError('Microphone permission was denied. Please allow microphone access.');
        } else if (event.error !== 'no-speech') {
          setSpeechError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.warn('Failed to start speech recognition:', err);
      setSpeechError('Could not start voice recognition. Please try typing.');
      setIsListening(false);
    }
  };

  const handleRemoveImage = (idToRemove: string) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== idToRemove));
  };

  // NEW CHAT: Sets temporary unsaved chat state, closes sidebar, does NOT persist anything
  const handleNewChatClick = () => {
    createNewChat();
    setInputText('');
    setSelectedImages([]);
    setIsTyping(false);
    setSidebarOpen(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // OLD CHAT: Selects saved conversation, shows previous messages, closes sidebar
  const handleSelectChat = (id: string) => {
    selectConversation(id);
    setInputText('');
    setSelectedImages([]);
    setIsTyping(false);
    setSidebarOpen(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // DELETE CHAT: Prompts confirmation, deletes selected conversation
  const handleDeleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const targetConv = conversations.find((c: LibraryAiConversation) => c.id === id);
    const titleText = targetConv ? `"${targetConv.title}"` : 'this conversation';

    const confirmed = window.confirm(`Are you sure you want to permanently delete ${titleText}?`);
    if (confirmed) {
      deleteConversation(id);
    }
  };

  const handleSend = (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : inputText).trim();
    const currentImages = [...selectedImages];

    if (!text && currentImages.length === 0) return;

    // Stop voice if listening
    if (isListening) {
      stopSpeechRecognition();
    }

    // Default fallback text if only images were attached
    const defaultImagePrompt = isUrduScript(text)
      ? 'اس تصویر / صفحے کا حوالہ سنی اسلامک لائبریری سے تلاش کریں۔'
      : 'Is image / page ka hawala Islamic Library se dhoondhein.';

    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      sender: 'user',
      text: text || (currentImages.length > 0 ? defaultImagePrompt : ''),
      images:
        currentImages.length > 0
          ? currentImages.map((img) => ({ id: img.id, url: img.url, name: img.name }))
          : undefined,
      timestamp: Date.now(),
    };

    // addMessage converts the temporary unsaved chat into a saved conversation ONLY upon sending
    const savedConvId = addMessage(activeConversationId, userMsg);
    setInputText('');
    setSelectedImages([]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);

      // Multilingual AI language engine generates authentic response in English, Urdu, or Roman Urdu
      // Structure: Complete Answer FIRST, then authentic clickable sources below
      const aiResult = generateMultilingualAiResponse(text, currentImages.length);

      const assistantMsg: ChatMessage = {
        id: `msg_asst_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        sender: 'assistant',
        text: aiResult.responseText,
        timestamp: Date.now(),
        sources: aiResult.sources,
      };

      addMessage(savedConvId, assistantMsg);
    }, 950);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isSendDisabled = !inputText.trim() && selectedImages.length === 0;

  return (
    <div
      className="library-ai-chat-container"
      style={{
        position: 'fixed',
        bottom: 'calc(var(--mobile-nav-height, 64px) + 20px)',
        right: 20,
        width: 'min(500px, calc(100vw - 32px))',
        maxHeight: 'min(640px, calc(100vh - 120px))',
        height: 600,
        backgroundColor: 'var(--bg-surface, #0e221e)',
        borderRadius: 'var(--radius-xl, 16px)',
        border: '1.5px solid rgba(245, 158, 11, 0.4)',
        boxShadow: '0 20px 45px -10px rgba(0, 0, 0, 0.6), 0 0 25px rgba(245, 158, 11, 0.15)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 100,
        overflow: 'hidden',
        backdropFilter: 'blur(16px)',
        animation: 'modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      role="dialog"
      aria-label="Islamic Library AI Assistant"
    >
      <style>{`
        @keyframes modalSlideUp {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes dotPulse {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes micPulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
        .library-ai-history-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: var(--radius-md, 8px);
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast, 150ms);
          background-color: rgba(245, 158, 11, 0.12);
          border: 1px solid rgba(245, 158, 11, 0.4);
          color: var(--brand-gold, #f59e0b);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
        }
        .library-ai-history-btn:hover {
          background-color: rgba(245, 158, 11, 0.22);
          border-color: rgba(245, 158, 11, 0.6);
        }
        .library-ai-sidebar-item {
          transition: background-color var(--transition-fast, 150ms), border-color var(--transition-fast, 150ms);
        }
        .library-ai-sidebar-item:hover {
          background-color: rgba(245, 158, 11, 0.08) !important;
        }
        .library-ai-sidebar-item.active {
          background-color: rgba(6, 78, 59, 0.6) !important;
          border-left: 3px solid var(--brand-gold, #f59e0b) !important;
        }
        .library-ai-trash-btn {
          opacity: 0.6;
          transition: opacity var(--transition-fast, 150ms), color var(--transition-fast, 150ms);
        }
        .library-ai-sidebar-item:hover .library-ai-trash-btn,
        .library-ai-trash-btn:focus {
          opacity: 1;
        }
        .library-ai-trash-btn:hover {
          color: #ef4444 !important;
        }
        .library-ai-salam-arabic {
          color: var(--brand-gold, #f59e0b);
          transition: color var(--transition-fast, 150ms);
        }
        html[data-theme="dark"] .library-ai-salam-arabic {
          color: #f59e0b;
        }
        html[data-theme="light"] .library-ai-salam-arabic {
          color: #000000;
        }
        .library-ai-urdu-text {
          font-family: var(--font-urdu, 'Noto Nastaliq Urdu', 'Scheherazade New', serif);
          direction: rtl;
          text-align: right;
          line-height: 1.85;
          letter-spacing: 0.01em;
        }
        .library-ai-source-pill {
          transition: all var(--transition-fast, 150ms);
        }
        .library-ai-source-pill:hover {
          background-color: rgba(245, 158, 11, 0.26) !important;
          border-color: rgba(245, 158, 11, 0.75) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
        }
        .library-ai-mic-listening {
          animation: micPulse 1.4s infinite;
        }
        @media (max-width: 640px) {
          .library-ai-chat-container {
            right: 12px !important;
            left: 12px !important;
            width: auto !important;
            bottom: calc(var(--mobile-nav-height, 64px) + 10px) !important;
            height: calc(100vh - var(--mobile-nav-height, 64px) - 80px) !important;
            max-height: 600px !important;
          }
        }
      `}</style>

      {/* Hidden File Input for Gallery Selection */}
      <input
        ref={galleryInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleGallerySelect}
        style={{ display: 'none' }}
        aria-hidden="true"
      />

      {/* Hidden File Input for Direct Camera Fallback */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCameraCaptureFileInput}
        style={{ display: 'none' }}
        aria-hidden="true"
      />

      {/* ============================================================ */}
      {/* HISTORY DRAWER / SIDEBAR (Hidden by default, overlay slide)  */}
      {/* ============================================================ */}

      {/* Backdrop for History Drawer */}
      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            zIndex: 50,
            backdropFilter: 'blur(3px)',
            transition: 'opacity 0.2s ease',
          }}
          aria-hidden="true"
        />
      )}

      {/* Slide-in History Sidebar Panel */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: 'min(300px, 86%)',
          backgroundColor: 'var(--bg-app, #081512)',
          borderRight: '1.5px solid rgba(245, 158, 11, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 60,
          boxShadow: isSidebarOpen ? '8px 0 25px rgba(0, 0, 0, 0.65)' : 'none',
          transform: isSidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          pointerEvents: isSidebarOpen ? 'auto' : 'none',
          visibility: isSidebarOpen ? 'visible' : 'hidden',
        }}
      >
        {/* Drawer Header with Title and Close Button */}
        <div
          style={{
            padding: '12px 14px',
            borderBottom: '1px solid rgba(245, 158, 11, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background:
              'linear-gradient(135deg, rgba(6, 78, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <History size={16} color="var(--brand-gold, #f59e0b)" />
            <span
              style={{
                fontSize: '0.84rem',
                fontWeight: 700,
                color: '#f0fdf4',
                letterSpacing: '0.02em',
              }}
            >
              Chat History
            </span>
          </div>

          <button
            type="button"
            className="btn-icon btn-icon-sm"
            onClick={() => setSidebarOpen(false)}
            title="Close History"
            aria-label="Close History"
            style={{
              color: 'var(--text-secondary, #94a3b8)',
              padding: 5,
              borderRadius: 'var(--radius-sm, 6px)',
            }}
          >
            <ChevronLeft size={18} />
          </button>
        </div>

        {/* Top: "+ New Chat" Button */}
        <div style={{ padding: '12px 12px 6px 12px' }}>
          <button
            type="button"
            onClick={handleNewChatClick}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              padding: '9px 12px',
              borderRadius: 'var(--radius-md, 8px)',
              background:
                'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(245, 158, 11, 0.22) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.45)',
              color: 'var(--brand-gold, #f59e0b)',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all var(--transition-fast, 150ms)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
            }}
          >
            <Plus size={16} />
            <span>New Chat</span>
          </button>
        </div>

        {/* Recent Chats Section Heading */}
        <div
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            color: 'var(--brand-gold, #f59e0b)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            padding: '10px 14px 4px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <span>Recent</span>
        </div>

        {/* Scrollable Conversation List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '4px 10px 12px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {conversations.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '36px 12px',
                color: 'var(--text-muted, #64748b)',
                gap: 8,
              }}
            >
              <MessageSquare size={24} style={{ opacity: 0.4 }} />
              <p style={{ fontSize: '0.76rem', margin: 0, lineHeight: 1.4 }}>
                No conversations yet.
                <br />
                Click <strong>New Chat</strong> to begin.
              </p>
            </div>
          ) : (
            conversations.map((conv: LibraryAiConversation) => {
              const isActive = conv.id === activeConversationId;
              const isTitleUrdu = isUrduScript(conv.title);
              return (
                <div
                  key={conv.id}
                  onClick={() => handleSelectChat(conv.id)}
                  className={`library-ai-sidebar-item ${isActive ? 'active' : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md, 8px)',
                    cursor: 'pointer',
                    backgroundColor: isActive ? 'rgba(6, 78, 59, 0.5)' : 'transparent',
                    border: '1px solid',
                    borderColor: isActive ? 'rgba(245, 158, 11, 0.35)' : 'transparent',
                    gap: 6,
                  }}
                  title={conv.title}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden',
                      flex: 1,
                      gap: 2,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        color: isActive
                          ? 'var(--brand-gold, #f59e0b)'
                          : 'var(--text-primary, #f0fdf4)',
                        fontSize: '0.80rem',
                        fontWeight: isActive ? 600 : 400,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        direction: isTitleUrdu ? 'rtl' : 'ltr',
                      }}
                    >
                      <MessageSquare
                        size={13}
                        style={{ flexShrink: 0, opacity: isActive ? 1 : 0.6 }}
                      />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {conv.title || 'New Chat'}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.66rem',
                        color: 'var(--text-muted, #64748b)',
                        paddingLeft: 19,
                      }}
                    >
                      <Clock size={10} />
                      <span>{formatRelativeTime(conv.updatedAt || conv.createdAt)}</span>
                      <span>•</span>
                      <span>{conv.messages.length} msg</span>
                    </div>
                  </div>

                  {/* Delete Conversation Button */}
                  <button
                    type="button"
                    className="library-ai-trash-btn btn-icon"
                    onClick={(e) => handleDeleteChat(e, conv.id)}
                    title="Delete conversation"
                    aria-label={`Delete conversation ${conv.title}`}
                    style={{
                      color: 'var(--text-muted, #64748b)',
                      padding: 4,
                      borderRadius: 'var(--radius-sm, 6px)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* LIVE CAMERA VIEWFINDER OVERLAY                               */}
      {/* ============================================================ */}
      {isCameraOpen && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            zIndex: 70,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Viewfinder Header */}
          <div
            style={{
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#f59e0b' }}>
              <Camera size={18} />
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fff' }}>
                Snap Book Page / Photo
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {/* Flip camera front/back */}
              <button
                type="button"
                onClick={handleFlipCamera}
                title="Switch Camera (Flip)"
                aria-label="Switch Camera"
                style={{
                  color: '#fff',
                  background: 'rgba(255, 255, 255, 0.18)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: 6,
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <RotateCw size={16} />
              </button>

              {/* Close Viewfinder */}
              <button
                type="button"
                onClick={stopCameraStream}
                title="Close Camera"
                aria-label="Close Camera"
                style={{
                  color: '#fff',
                  background: 'rgba(255, 255, 255, 0.18)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: 6,
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Video Stream Element */}
          <div
            style={{
              flex: 1,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#050c0a',
            }}
          >
            {cameraError ? (
              <div
                style={{
                  padding: 20,
                  textAlign: 'center',
                  color: '#fca5a5',
                  maxWidth: 320,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <AlertCircle size={32} color="#ef4444" />
                <span style={{ fontSize: '0.82rem', lineHeight: 1.4 }}>{cameraError}</span>
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    cameraInputRef.current?.click();
                  }}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 8,
                    background: 'var(--brand-gold, #f59e0b)',
                    color: '#000',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Use Device Camera / File Picker
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            )}
          </div>

          {/* Viewfinder Controls / Shutter */}
          <div
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              gap: 24,
              zIndex: 10,
            }}
          >
            <button
              type="button"
              onClick={stopCameraStream}
              style={{
                color: 'var(--text-secondary, #94a3b8)',
                background: 'transparent',
                border: 'none',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>

            {/* Shutter Capture Button */}
            <button
              type="button"
              onClick={handleSnapPhoto}
              disabled={Boolean(cameraError)}
              title="Snap Photo"
              aria-label="Snap Photo"
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                border: '4px solid var(--brand-gold, #f59e0b)',
                boxShadow: '0 0 20px rgba(245, 158, 11, 0.6)',
                cursor: cameraError ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: cameraError ? 0.4 : 1,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  backgroundColor: 'var(--brand-gold, #f59e0b)',
                }}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                cameraInputRef.current?.click();
              }}
              style={{
                color: 'var(--brand-gold, #f59e0b)',
                background: 'transparent',
                border: 'none',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              Native
            </button>
          </div>
        </div>
      )}

      {/* Modal Header */}
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid var(--border-subtle, rgba(16, 185, 129, 0.15))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background:
            'linear-gradient(135deg, rgba(6, 78, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Chat History Drawer Toggle Button */}
          <button
            type="button"
            className="library-ai-history-btn"
            onClick={() => toggleSidebar()}
            title="Chat History"
            aria-label="Open Chat History"
          >
            <History size={14} />
            <span>History</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={16} color="var(--brand-gold, #f59e0b)" />
            <h3
              style={{
                margin: 0,
                fontSize: '0.92rem',
                fontWeight: 700,
                color: '#f0fdf4',
                letterSpacing: '0.01em',
              }}
            >
              Library AI
            </h3>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {/* New Chat Top Shortcut */}
          <button
            type="button"
            className="btn-icon btn-icon-sm"
            onClick={handleNewChatClick}
            title="Start New Chat"
            aria-label="Start New Chat"
            style={{
              color: 'var(--brand-gold, #f59e0b)',
              padding: 5,
              borderRadius: 'var(--radius-sm, 6px)',
            }}
          >
            <Plus size={18} />
          </button>

          <button
            type="button"
            className="btn-icon btn-icon-sm"
            onClick={onClose}
            title="Close Assistant"
            aria-label="Close Assistant"
            style={{
              color: 'var(--text-secondary, #94a3b8)',
              padding: 5,
              borderRadius: 'var(--radius-sm, 6px)',
            }}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Voice Error Notification Banner */}
      {speechError && (
        <div
          style={{
            padding: '6px 12px',
            backgroundColor: 'rgba(239, 68, 68, 0.18)',
            borderBottom: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#fca5a5',
            fontSize: '0.72rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <AlertCircle size={13} color="#ef4444" />
            <span>{speechError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSpeechError(null)}
            style={{ background: 'transparent', border: 'none', color: '#fca5a5', cursor: 'pointer', padding: 0 }}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Voice Listening Active Indicator Banner */}
      {isListening && (
        <div
          style={{
            padding: '6px 12px',
            backgroundColor: 'rgba(245, 158, 11, 0.16)',
            borderBottom: '1px solid rgba(245, 158, 11, 0.45)',
            color: 'var(--brand-gold, #f59e0b)',
            fontSize: '0.74rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Mic size={14} className="library-ai-mic-listening" color="#ef4444" />
            <span>Listening... Speak your question now (Urdu / English / Roman Urdu)</span>
          </div>
          <button
            type="button"
            onClick={stopSpeechRecognition}
            style={{
              background: 'rgba(239, 68, 68, 0.25)',
              border: '1px solid rgba(239, 68, 68, 0.45)',
              borderRadius: 4,
              color: '#fca5a5',
              fontSize: '0.68rem',
              padding: '2px 6px',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            Done
          </button>
        </div>
      )}

      {/* Messages List Area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          backgroundColor: 'var(--bg-app, #081512)',
        }}
      >
        {currentMessages.length === 0 ? (
          /* Empty / Initial State Welcome Card */
          <div
            style={{
              margin: 'auto 0',
              padding: '18px 14px',
              backgroundColor: 'var(--bg-surface-elevated, #132d27)',
              borderRadius: 'var(--radius-lg, 12px)',
              border: '1px solid var(--border-default, rgba(16, 185, 129, 0.2))',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                color: 'var(--brand-gold, #f59e0b)',
              }}
            >
              <Bot size={24} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div
                className="library-ai-salam-arabic"
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-arabic, serif)',
                  letterSpacing: '0.02em',
                }}
              >
                السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
              </div>
              <p
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary, #94a3b8)',
                  margin: 0,
                  lineHeight: 1.45,
                }}
              >
                Answers strictly from verified content on this website (Kanzul Iman, Holy Quran,
                Sahih al-Bukhari, Azkar &amp; Duas, Asma-ul-Husna, Library Books &amp; Prayer Tools).
              </p>
            </div>

            {/* Quick suggested prompt chips grounded strictly in this website */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                marginTop: 4,
              }}
            >
              <button
                type="button"
                onClick={() => handleSend('سورۃ یٰسین کنز الایمان میں کس صفحے پر ہے؟')}
                style={{
                  padding: '7px 10px',
                  borderRadius: 'var(--radius-md, 8px)',
                  backgroundColor: 'rgba(245, 158, 11, 0.08)',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  color: 'var(--brand-gold, #f59e0b)',
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                  textAlign: 'right',
                  fontFamily: 'var(--font-urdu, serif)',
                  transition: 'all var(--transition-fast, 150ms)',
                }}
              >
                سورۃ یٰسین کنز الایمان میں کس صفحے پر ہے؟
              </button>

              <button
                type="button"
                onClick={() => handleSend('Durood-e-Taj aur 20 Qurani Duain dikhayein')}
                style={{
                  padding: '7px 10px',
                  borderRadius: 'var(--radius-md, 8px)',
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  color: '#34d399',
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition-fast, 150ms)',
                }}
              >
                Durood-e-Taj aur 20 Qurani Duain dikhayein (Roman Urdu)
              </button>

              <button
                type="button"
                onClick={() => handleSend('Show Sahih Bukhari Hadith on intentions or Qaza rules')}
                style={{
                  padding: '7px 10px',
                  borderRadius: 'var(--radius-md, 8px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'var(--text-primary, #f0fdf4)',
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition-fast, 150ms)',
                }}
              >
                Show Sahih Bukhari Hadith on intentions (English)
              </button>
            </div>
          </div>
        ) : (
          /* Render Active Conversation Chat Messages */
          <>
            {currentMessages.map((msg: ChatMessage) => {
              const isUser = msg.sender === 'user';
              const isMsgUrdu = isUrduScript(msg.text);

              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '100%',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '92%',
                      padding: '10px 14px',
                      borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                      backgroundColor: isUser
                        ? 'var(--brand-primary, #10b981)'
                        : 'var(--bg-surface-elevated, #132d27)',
                      color: isUser ? '#ffffff' : 'var(--text-primary, #f0fdf4)',
                      border: isUser
                        ? 'none'
                        : '1px solid var(--border-subtle, rgba(16, 185, 129, 0.15))',
                      fontSize: isMsgUrdu ? '0.92rem' : '0.84rem',
                      lineHeight: isMsgUrdu ? 1.8 : 1.5,
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                      wordBreak: 'break-word',
                      direction: isMsgUrdu ? 'rtl' : 'ltr',
                      textAlign: isMsgUrdu ? 'right' : 'left',
                    }}
                  >
                    {/* Attached Images */}
                    {msg.images && msg.images.length > 0 && (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns:
                            msg.images.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(100px, 1fr))',
                          gap: 6,
                          marginBottom: msg.text ? 8 : 0,
                          maxWidth: msg.images.length === 1 ? 220 : 280,
                        }}
                      >
                        {msg.images.map((img: ChatMessageImage) => (
                          <div
                            key={img.id}
                            style={{
                              borderRadius: 'var(--radius-md, 8px)',
                              overflow: 'hidden',
                              border: '1px solid rgba(245, 158, 11, 0.4)',
                              backgroundColor: '#000',
                            }}
                          >
                            <img
                              src={img.url}
                              alt={img.name || 'Book page reference'}
                              style={{
                                width: '100%',
                                height: msg.images!.length === 1 ? 'auto' : 90,
                                maxHeight: 160,
                                objectFit: msg.images!.length === 1 ? 'contain' : 'cover',
                                display: 'block',
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 1. Complete AI Answer (Rendered first) */}
                    {msg.text && (
                      <div
                        className={isMsgUrdu ? 'library-ai-urdu-text' : ''}
                        style={{ whiteSpace: 'pre-line' }}
                      >
                        {msg.text}
                      </div>
                    )}

                    {/* 2. Clickable Authentic Source Citations (Rendered Below Answer) */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div
                        style={{
                          marginTop: 10,
                          paddingTop: 8,
                          borderTop: '1px solid rgba(245, 158, 11, 0.2)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                          direction: isMsgUrdu ? 'rtl' : 'ltr',
                          textAlign: isMsgUrdu ? 'right' : 'left',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: 'var(--brand-gold, #f59e0b)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            letterSpacing: '0.01em',
                          }}
                        >
                          <BookMarked size={14} />
                          <span>
                            {isMsgUrdu
                              ? '📚 حوالہ (مستند صفحہ براہِ راست کھولنے کے لیے کلک کریں):'
                              : '📚 Hawala / Source (Click to open exact page):'}
                          </span>
                        </div>

                        {/* List of Clickable Source Badges */}
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          {msg.sources.map((src: LibraryAiSourceCitation, sIdx: number) => {
                            const printedNum = src.printedPage || src.page;
                            const targetUrl = resolveBookReaderUrl(src);
                            const labelParts = [
                              src.bookTitle,
                              src.volume ? `Jild ${src.volume}` : null,
                              src.sectionLabel || null,
                              printedNum ? `Printed Page ${printedNum}` : null,
                            ].filter(Boolean);

                            return (
                              <button
                                key={sIdx}
                                type="button"
                                onClick={() => {
                                  navigate(targetUrl);
                                  onClose();
                                }}
                                className="library-ai-source-pill"
                                title={`Open ${labelParts.join(' - ')}`}
                                aria-label={`Open ${labelParts.join(' - ')}`}
                                style={{
                                  fontSize: '0.74rem',
                                  fontWeight: 600,
                                  padding: '6px 10px',
                                  borderRadius: 'var(--radius-md, 8px)',
                                  backgroundColor: 'rgba(245, 158, 11, 0.12)',
                                  color: 'var(--brand-gold, #f59e0b)',
                                  border: '1px solid rgba(245, 158, 11, 0.38)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                  cursor: 'pointer',
                                  textDecoration: 'none',
                                  width: '100%',
                                }}
                              >
                                <span
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textAlign: 'left' }}
                                >
                                  <BookOpen size={13} style={{ flexShrink: 0 }} />
                                  <span>{labelParts.join(' • ')}</span>
                                </span>
                                <span
                                  style={{
                                    fontSize: '0.66rem',
                                    padding: '2px 7px',
                                    borderRadius: 4,
                                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                    color: '#34d399',
                                    border: '1px solid rgba(16, 185, 129, 0.35)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 3,
                                    flexShrink: 0,
                                  }}
                                >
                                  <span>{printedNum ? `Open Page ${printedNum}` : 'Open'}</span>
                                  <ExternalLink size={10} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: '0.62rem',
                      color: 'var(--text-muted, #64748b)',
                      marginTop: 3,
                      padding: '0 4px',
                    }}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              );
            })}

            {/* Typing visual placeholder */}
            {isTyping && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: '14px 14px 14px 2px',
                  backgroundColor: 'var(--bg-surface-elevated, #132d27)',
                  border: '1px solid var(--border-subtle, rgba(16, 185, 129, 0.15))',
                  alignSelf: 'flex-start',
                }}
              >
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: 'var(--brand-gold, #f59e0b)',
                      animation: 'dotPulse 1.2s infinite ease-in-out',
                    }}
                  />
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: 'var(--brand-gold, #f59e0b)',
                      animation: 'dotPulse 1.2s infinite ease-in-out 0.2s',
                    }}
                  />
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: 'var(--brand-gold, #f59e0b)',
                      animation: 'dotPulse 1.2s infinite ease-in-out 0.4s',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary, #94a3b8)',
                    marginLeft: 4,
                  }}
                >
                  Searching verified website content...
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Selected Images Preview Horizontal Strip */}
      {selectedImages.length > 0 && (
        <div
          style={{
            padding: '8px 14px',
            backgroundColor: 'var(--bg-surface-elevated, #132d27)',
            borderTop: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            overflowX: 'auto',
            scrollbarWidth: 'thin',
            flexShrink: 0,
          }}
        >
          {selectedImages.map((img: AttachedImage, idx: number) => (
            <div
              key={img.id}
              style={{
                position: 'relative',
                width: 50,
                height: 50,
                borderRadius: 'var(--radius-md, 8px)',
                overflow: 'hidden',
                border: '1.5px solid var(--brand-gold, #f59e0b)',
                backgroundColor: '#000',
                flexShrink: 0,
              }}
            >
              <img
                src={img.url}
                alt={img.name || `Attached ${idx + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(img.id)}
                title="Remove image"
                aria-label="Remove image"
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(0, 0, 0, 0.75)',
                  color: '#fff',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X size={11} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            title="Add another image"
            aria-label="Add another image"
            style={{
              width: 50,
              height: 50,
              borderRadius: 'var(--radius-md, 8px)',
              border: '1.5px dashed rgba(245, 158, 11, 0.4)',
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              color: 'var(--brand-gold, #f59e0b)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              gap: 2,
            }}
          >
            <Plus size={15} />
            <span style={{ fontSize: '0.58rem', fontWeight: 600 }}>Add</span>
          </button>

          <div
            style={{
              fontSize: '0.70rem',
              color: 'var(--brand-gold, #f59e0b)',
              fontWeight: 600,
              marginLeft: 4,
              whiteSpace: 'nowrap',
            }}
          >
            {selectedImages.length} {selectedImages.length === 1 ? 'image' : 'images'} ready
          </div>
        </div>
      )}

      {/* Input Controls */}
      <div
        style={{
          padding: '10px 14px',
          backgroundColor: 'var(--bg-surface, #0e221e)',
          borderTop: '1px solid var(--border-subtle, rgba(16, 185, 129, 0.15))',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          flexShrink: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            backgroundColor: 'var(--bg-surface-elevated, #132d27)',
            border:
              selectedImages.length > 0
                ? '1px solid rgba(245, 158, 11, 0.5)'
                : isListening
                ? '1.5px solid rgba(239, 68, 68, 0.7)'
                : '1px solid var(--border-default, rgba(16, 185, 129, 0.2))',
            borderRadius: 'var(--radius-lg, 12px)',
            padding: '4px 6px 4px 8px',
            transition: 'border-color var(--transition-fast, 150ms)',
          }}
        >
          {/* Direct Camera Capture */}
          <button
            type="button"
            className="btn-icon btn-icon-sm"
            title="Open Camera to Snap Photo"
            aria-label="Open Camera to Snap Photo"
            onClick={handleCameraBtnClick}
            style={{
              color: 'var(--brand-gold, #f59e0b)',
              padding: 6,
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              transition: 'all var(--transition-fast, 150ms)',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            <Camera size={17} />
          </button>

          {/* Gallery Upload */}
          <button
            type="button"
            className="btn-icon btn-icon-sm"
            title="Upload Image from Gallery"
            aria-label="Upload Image from Gallery"
            onClick={() => galleryInputRef.current?.click()}
            style={{
              color: 'var(--text-secondary, #94a3b8)',
              padding: 6,
              borderRadius: 'var(--radius-md, 8px)',
              transition: 'all var(--transition-fast, 150ms)',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          >
            <ImageIcon size={17} />
          </button>

          {/* Text Input */}
          <input
            ref={inputRef}
            type="text"
            className="input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Listening... Speak now'
                : selectedImages.length > 0
                ? `${selectedImages.length} image(s) attached. Sawal likhein...`
                : 'Ask in English, Urdu (اردو), or Roman Urdu...'
            }
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              padding: '6px 4px',
              fontSize: '0.86rem',
              color: 'var(--text-primary, #f0fdf4)',
              outline: 'none',
              boxShadow: 'none',
              direction: isUrduScript(inputText) ? 'rtl' : 'ltr',
              textAlign: isUrduScript(inputText) ? 'right' : 'left',
            }}
          />

          {/* Voice Input Button */}
          <button
            type="button"
            className={`btn-icon btn-icon-sm ${isListening ? 'library-ai-mic-listening' : ''}`}
            title={isListening ? 'Stop Listening' : 'Voice Input (Click to speak)'}
            aria-label={isListening ? 'Stop Listening' : 'Voice Input'}
            onClick={handleToggleVoice}
            style={{
              color: isListening ? '#ef4444' : 'var(--text-secondary, #94a3b8)',
              backgroundColor: isListening ? 'rgba(239, 68, 68, 0.18)' : 'transparent',
              border: isListening ? '1px solid rgba(239, 68, 68, 0.5)' : 'none',
              padding: 6,
              borderRadius: 'var(--radius-md, 8px)',
              flexShrink: 0,
              cursor: 'pointer',
              transition: 'all var(--transition-fast, 150ms)',
            }}
          >
            {isListening ? <MicOff size={17} /> : <Mic size={17} />}
          </button>

          {/* Send Button */}
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={isSendDisabled}
            title="Send Query"
            aria-label="Send Query"
            style={{
              width: 34,
              height: 34,
              borderRadius: 'var(--radius-md, 8px)',
              backgroundColor: !isSendDisabled
                ? 'var(--brand-primary, #10b981)'
                : 'rgba(255, 255, 255, 0.08)',
              color: !isSendDisabled ? '#ffffff' : 'var(--text-muted, #64748b)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: !isSendDisabled ? 'pointer' : 'not-allowed',
              transition: 'all var(--transition-fast, 150ms)',
              flexShrink: 0,
            }}
          >
            <Send size={16} />
          </button>
        </div>

        <div
          style={{
            fontSize: '0.64rem',
            color: 'var(--text-muted, #64748b)',
            textAlign: 'center',
            lineHeight: 1.2,
          }}
        >
          Local search grounded strictly in this website&apos;s verified books &amp; data (no external AI API). For formal Fatwa, consult Sunni scholars.
        </div>
      </div>
    </div>
  );
};
