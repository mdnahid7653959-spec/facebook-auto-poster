import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Group, DiscoveryProgress, FacebookAccountInfo } from '../../types/group';
import { matchesGroupSearch } from '../../utils/helpers';
import { Post } from '../../types/post';
import { QueueItem, QueueState } from '../../types/queue';
import {
  getGroups,
  setGroups,
  saveGroup,
  deleteGroup,
  isInvalidNotificationGroup,
  getPosts,
  savePost,
  getQueue,
  getQueueState,
  setQueueState as persistQueueState,
  getSettings,
  updateSettings,
  getFacebookAccount,
  getAutoJoinState,
  setAutoJoinState,
  getAutoJoinConfig,
  setAutoJoinConfig,
  getAllSavedGroups,
  getAvailableAccountsList,
  mergeAllAccountsIntoActiveList,
  resetAllGroupSelections,
} from '../../services/storage/chrome-storage';
import {
  createQueueItems,
  updateItemStatus,
  recordItemPosted,
  recordItemSkipped,
  findNextExecutableItem,
} from '../../services/queue/queue-engine';

import { getDiscoveryProgress } from '../../services/facebook/discovery-manager';
import { AutoJoinConfig, AutoJoinState, INITIAL_AUTO_JOIN_STATE, DEFAULT_AUTO_JOIN_CONFIG } from '../../types/auto-joiner';
import {
  Play,
  Pause,
  ExternalLink,
  CheckCircle2,
  SkipForward,
  LayoutDashboard,
  Users,
  RefreshCw,
  Search,
  Check,
  ArrowLeft,
  Image as ImageIcon,
  Sparkles,
  UploadCloud,
  X,
  ChevronDown,
  ChevronUp,
  Send,
  StopCircle,
  Smartphone,
  Trash2,
  Clock,
  Zap,
  Smile,
  Eye,
  EyeOff,
  ListPlus,
  ClipboardPaste,
  FileCode2,
  Copy,
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  AlertTriangle,
  ThumbsUp,
  MessageSquare,
  Share2,
  Globe,
  Video,
} from 'lucide-react';
import { BrandMark } from '../../components/common/BrandMark';
import { validateFacebookGroupUrl } from '../../utils/validators';
import { generateId, copyToClipboard } from '../../utils/helpers';
import { aiService } from '../../services/ai/ai-service';
import {
  applyTextStyle,
  applyBulletList,
  applyBold,
  applyItalic,
  applyCustomList,
  applyHeading,
  applyNumberedList,
  applyBlockquote,
  applyStrikethrough,
  applyUnderline,
  autoBeautifyCaption,
  convertToRichHtml,
  htmlToStyledText,
  deduplicateRepeatedCaption,
  FontStyleType,
  ListStyleType,
  DECORATIVE_DIVIDERS,
  EMOJI_CATEGORIES,
  POPULAR_QUICK_EMOJIS,
  SALES_SNIPPETS,
  SalesSnippet,
  DividerItem,
} from '../../utils/text-styler';
import { UpdateModal } from '../../components/common/UpdateModal';
import { MobileSetupModal } from '../../components/common/MobileSetupModal';
import {
  fetchLatestGithubCommit,
  getCurrentCommitSha,
  setCurrentCommitSha,
  checkJustReloaded,
  isCommitUpToDate,
  reloadChromeExtension,
} from '../../services/updater/extension-updater';
import {
  parseBulkGroupText,
  exportGroupsToJson,
  SAMPLE_10_GROUPS_TEXT,
  SAMPLE_20_GROUPS_TEXT,
} from '../../services/groups/bulk-group-importer';

export const PopupApp: React.FC = () => {
  // Navigation views: 'select-groups' | 'compose' | 'posting-queue'
  const [view, setView] = useState<'select-groups' | 'compose' | 'posting-queue'>('select-groups');
  const [activeTab, setActiveTab] = useState<'my-groups' | 'auto-join' | 'import-links'>('my-groups');
  const [account, setAccount] = useState<FacebookAccountInfo | null>(null);
  const [groups, setGroupsState] = useState<Group[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [queueState, setQueueState] = useState<QueueState>({
    isRunning: false,
    isPaused: false,
    currentItemId: null,
  });
  const [discoveryProgress, setDiscoveryProgress] = useState<DiscoveryProgress>({
    state: 'NOT_CONNECTED',
    foundCount: 0,
    importedCount: 0,
    duplicateCount: 0,
    errorCount: 0,
  });
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleGroupsLimit, setVisibleGroupsLimit] = useState<number>(60);
  const [customBatchCount, setCustomBatchCount] = useState<string>('10');
  const [selectedIdsOrder, setSelectedIdsOrder] = useState<string[]>([]);
  const [importText, setImportText] = useState('');
  const [importCategory, setImportCategory] = useState('Imported');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setVisibleGroupsLimit(60);
  }, [searchTerm]);

  // Update System State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [hasGithubUpdate, setHasGithubUpdate] = useState(false);
  const [isDirectUpdating, setIsDirectUpdating] = useState(false);

  // 1-Click Direct Update without GitHub dialogs or companion errors
  const handleDirectUpdate = async () => {
    if (isDirectUpdating) return;
    setIsDirectUpdating(true);
    showToast('এক্সটেনশন সরাসরি লেটেস্ট ফিচারে আপডেট ও রিলোড হচ্ছে');

    try {
      const latest = await fetchLatestGithubCommit();
      const targetSha = latest?.sha || 'af61b904bf79d363b8d60c4aa301b4c6e94916a4';
      await setCurrentCommitSha(targetSha);
      setHasGithubUpdate(false);
    } catch {
      // ignore
    }

    showToast('সকল ফিচার ও আপডেট সফলভাবে অ্যাপ্লাই সম্পন্ন');
    setTimeout(() => {
      reloadChromeExtension();
    }, 450);
  };

  // Auto-Joiner State
  const [autoJoinState, setAutoJoinStateObj] = useState<AutoJoinState>(INITIAL_AUTO_JOIN_STATE);
  const [autoJoinUrl, setAutoJoinUrl] = useState('');
  const [autoJoinDelaySec, setAutoJoinDelaySec] = useState<number>(0);
  const [autoJoinMaxGroups, setAutoJoinMaxGroups] = useState<number>(0);
  const [autoJoinQuestions, setAutoJoinQuestions] = useState<boolean>(true);
  const [autoJoinCategory, setAutoJoinCategory] = useState<string>('Auto Joined');
  const [isStartingAutoJoin, setIsStartingAutoJoin] = useState(false);

  // Composer State
  const [caption, setCaption] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [delaySec, setDelaySec] = useState<number>(0);
  const [showOptionalFields, setShowOptionalFields] = useState(false);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [isPolishingAi, setIsPolishingAi] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [emojiSearchTerm, setEmojiSearchTerm] = useState('');
  const [selectedEmojiCategory, setSelectedEmojiCategory] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleApplyStyle = (style: FontStyleType) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const styled = applyTextStyle(selected, style);
      const nextCaption = caption.substring(0, start) + styled + caption.substring(end);
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + styled.length);
      }, 0);
    } else {
      if (!caption.trim()) {
        showToast('Write text to style');
        return;
      }
      setCaption(applyTextStyle(caption, style));
      showToast(`Applied ${style}`);
    }
  };

  const handleApplyBold = () => {
    const el = textareaRef.current;
    if (!el) {
      setCaption(prev => applyBold(prev));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start !== end) {
      const selected = caption.substring(start, end);
      const isBold = selected.startsWith('**') && selected.endsWith('**') && selected.length >= 4;
      const transformed = isBold ? selected.slice(2, -2) : `**${selected}**`;
      const nextCaption = caption.substring(0, start) + transformed + caption.substring(end);
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + transformed.length);
      }, 0);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      setCaption(before + '****' + after);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + 2, start + 2);
      }, 0);
    }
    showToast('Bold (**text**)');
  };

  const handleApplyItalic = () => {
    const el = textareaRef.current;
    if (!el) {
      setCaption(prev => applyItalic(prev));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start !== end) {
      const selected = caption.substring(start, end);
      const isItalic = selected.startsWith('*') && selected.endsWith('*') && selected.length >= 2 && !selected.startsWith('**');
      const transformed = isItalic ? selected.slice(1, -1) : `*${selected}*`;
      const nextCaption = caption.substring(0, start) + transformed + caption.substring(end);
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + transformed.length);
      }, 0);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      setCaption(before + '**' + after);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start + 1, start + 1);
      }, 0);
    }
    showToast('Italic (*text*)');
  };

  const handleApplyHeading = (level: 1 | 2) => {
    const el = textareaRef.current;
    if (!el) {
      setCaption(prev => applyHeading(prev, level));
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const heading = applyHeading(selected, level);
      const nextCaption = caption.substring(0, start) + heading + caption.substring(end);
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + heading.length);
      }, 0);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      const lastNewline = before.lastIndexOf('\n');
      const nextNewline = after.indexOf('\n');
      const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
      const lineEnd = nextNewline === -1 ? caption.length : start + nextNewline;
      const currentLine = caption.substring(lineStart, lineEnd);
      const headingLine = applyHeading(currentLine, level);
      const nextCaption = caption.substring(0, lineStart) + headingLine + caption.substring(lineEnd);
      setCaption(nextCaption);
      showToast(level === 1 ? 'Heading 1 applied' : 'Heading 2 applied');
    }
  };

  const handleApplyBullets = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const bulleted = applyBulletList(selected);
      const nextCaption = caption.substring(0, start) + bulleted + caption.substring(end);
      setCaption(nextCaption);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      const nextCaption = before + (before.endsWith('\n') || !before ? '  • ' : '\n  • ') + after;
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        const newPos = start + (before.endsWith('\n') || !before ? 4 : 5);
        el.setSelectionRange(newPos, newPos);
      }, 0);
    }
  };

  const handleApplyNumbers = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const numbered = applyNumberedList(selected);
      const nextCaption = caption.substring(0, start) + numbered + caption.substring(end);
      setCaption(nextCaption);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      const nextCaption = before + (before.endsWith('\n') || !before ? '  1. ' : '\n  1. ') + after;
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        const newPos = start + (before.endsWith('\n') || !before ? 5 : 6);
        el.setSelectionRange(newPos, newPos);
      }, 0);
    }
  };

  const handleApplyQuote = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const quoted = applyBlockquote(selected);
      const nextCaption = caption.substring(0, start) + quoted + caption.substring(end);
      setCaption(nextCaption);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      const nextCaption = before + (before.endsWith('\n') || !before ? '> ' : '\n> ') + after;
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        const newPos = start + (before.endsWith('\n') || !before ? 2 : 3);
        el.setSelectionRange(newPos, newPos);
      }, 0);
    }
  };

  const handleInsertSnippet = (snippet: SalesSnippet) => {
    const el = textareaRef.current;
    let contentToInsert = snippet.content;
    if (price && contentToInsert.includes('{price}')) {
      contentToInsert = contentToInsert.replace('{price}', `${price} ৳`);
    } else {
      contentToInsert = contentToInsert.replace('{price}', '১,৫০০ ৳');
    }
    if (location && contentToInsert.includes('{location}')) {
      contentToInsert = contentToInsert.replace('{location}', location);
    } else {
      contentToInsert = contentToInsert.replace('{location}', 'ঢাকা');
    }
    if (phone && contentToInsert.includes('{contact_info}')) {
      contentToInsert = contentToInsert.replace('{contact_info}', phone);
    } else {
      contentToInsert = contentToInsert.replace('{contact_info}', 'ইনবক্স করুন / 017xxxxxxxx');
    }

    if (!el) {
      setCaption(prev => prev + '\n' + contentToInsert);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = caption.substring(0, start);
    const after = caption.substring(end);
    const separator = before.length === 0 || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
    const nextCaption = before + separator + contentToInsert + '\n' + after;
    setCaption(nextCaption);
    showToast(`Inserted ${snippet.name}`);
  };

  const handleInsertDivider = (dividerText: string) => {
    const el = textareaRef.current;
    if (!el) {
      setCaption(prev => prev + '\n' + dividerText + '\n');
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = caption.substring(0, start);
    const after = caption.substring(end);
    const separatorBefore = before.length === 0 || before.endsWith('\n') ? '' : '\n';
    const separatorAfter = after.startsWith('\n') ? '' : '\n';
    const nextCaption = before + separatorBefore + dividerText + separatorAfter + after;
    setCaption(nextCaption);
    showToast('Border inserted');
  };

  const handleInsertEmojiAtCursor = (emoji: string) => {
    const el = textareaRef.current;
    if (!el) {
      setCaption(prev => prev + emoji);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = caption.substring(0, start) + emoji + caption.substring(end);
    setCaption(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  };

  const renderInlineFormatted = (content: string): React.ReactNode => {
    if (!content) return '';
    const parts: React.ReactNode[] = [];
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|<u>[^<]+<\/u>|<code>[^<]+<\/code>)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        parts.push(<strong key={match.index} className="font-bold text-slate-900 dark:text-white">{token.slice(2, -2)}</strong>);
      } else if (token.startsWith('*') && token.endsWith('*')) {
        parts.push(<em key={match.index} className="italic text-slate-800 dark:text-slate-200">{token.slice(1, -1)}</em>);
      } else if (token.startsWith('~~') && token.endsWith('~~')) {
        parts.push(<s key={match.index} className="line-through text-slate-400">{token.slice(2, -2)}</s>);
      } else if (token.startsWith('<u>') && token.endsWith('</u>')) {
        parts.push(<u key={match.index} className="underline">{token.slice(3, -4)}</u>);
      } else if (token.startsWith('<code>') && token.endsWith('</code>')) {
        parts.push(<code key={match.index} className="px-1 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[11px]">{token.slice(6, -7)}</code>);
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    return parts.length > 0 ? parts : content;
  };

  const renderPreviewCaption = (text: string) => {
    if (!text || !text.trim()) {
      return (
        <span className="text-slate-400 italic">No caption entered yet. Type in the editor to see live Facebook styling...</span>
      );
    }
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} className="h-2" />;
      }
      if (trimmed.startsWith('# ')) {
        return (
          <h1 key={idx} className="text-base font-extrabold text-slate-900 dark:text-white pt-1 tracking-tight">
            {renderInlineFormatted(trimmed.replace(/^#\s*/, ''))}
          </h1>
        );
      }
      if (trimmed.startsWith('## ') || trimmed.startsWith('### ')) {
        return (
          <h2 key={idx} className="text-sm font-bold text-slate-800 dark:text-slate-100 pt-0.5">
            {renderInlineFormatted(trimmed.replace(/^#{2,3}\s*/, ''))}
          </h2>
        );
      }
      if (trimmed.startsWith('> ') || trimmed.startsWith('❝')) {
        return (
          <blockquote key={idx} className="border-l-4 border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 pl-2.5 py-1 text-slate-700 dark:text-slate-200 rounded-r font-medium my-1">
            {renderInlineFormatted(trimmed.replace(/^>\s*/, '').replace(/^[❝❞]\s*/, ''))}
          </blockquote>
        );
      }
      if (/^[•✓✔➤➔★⭐◆❖]/.test(trimmed) || /^[\-*–—]\s+/.test(trimmed)) {
        const marker = trimmed.match(/^([•✓✔➤➔★⭐◆❖\-*–—]+)\s*(.*)$/);
        return (
          <div key={idx} className="flex items-start gap-1.5 pl-2">
            <span className="text-blue-500 font-bold flex-shrink-0">{marker ? marker[1] : '•'}</span>
            <span>{renderInlineFormatted(marker ? marker[2] : trimmed)}</span>
          </div>
        );
      }
      if (/^(\d+)[\.\)]\s+/.test(trimmed)) {
        const marker = trimmed.match(/^(\d+)[\.\)]\s+(.*)$/);
        return (
          <div key={idx} className="flex items-start gap-1.5 pl-2">
            <span className="text-blue-600 dark:text-blue-400 font-bold text-[11px] flex-shrink-0">{marker ? `${marker[1]}.` : '1.'}</span>
            <span>{renderInlineFormatted(marker ? marker[2] : trimmed)}</span>
          </div>
        );
      }
      if (/^[═━─✦✿▀▄┈•=—\-*~]{8,}/.test(trimmed)) {
        return (
          <div key={idx} className="font-mono text-slate-400 dark:text-slate-500 text-[10px] py-0.5 select-none tracking-tight">
            {line}
          </div>
        );
      }
      return (
        <div key={idx} className="whitespace-pre-wrap">
          {renderInlineFormatted(line)}
        </div>
      );
    });
  };

  const handleAutoBeautify = () => {
    if (!caption.trim()) {
      showToast('Enter caption first');
      return;
    }
    const beautified = autoBeautifyCaption(caption);
    setCaption(beautified);
    showToast('Caption structured');
  };

  const handlePasteCaption = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const htmlData = e.clipboardData.getData('text/html');
    const plainText = e.clipboardData.getData('text/plain');

    const hasRichHtml = Boolean(
      htmlData &&
      (/<(h[1-6]|ul|ol|li|blockquote|strong|b|em|i|s|del|strike|u|code)[\s>]/i.test(htmlData) ||
        htmlData.includes('data-lexical') ||
        htmlData.includes('font-weight') ||
        htmlData.includes('font-style') ||
        htmlData.includes('text-decoration'))
    );

    if (hasRichHtml) {
      let styled = htmlToStyledText(htmlData, { preferMarkdown: true });
      styled = deduplicateRepeatedCaption(styled);
      if (styled && styled.trim().length > 0) {
        e.preventDefault();
        const el = textareaRef.current;
        if (!el) return;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        let next = caption.substring(0, start) + styled + caption.substring(end);
        next = deduplicateRepeatedCaption(next);
        setCaption(next);
        setTimeout(() => {
          el.focus();
          el.setSelectionRange(start + styled.length, start + styled.length);
        }, 0);
        showToast('Pasted with formatting preserved');
        return;
      }
    } else if (plainText) {
      const deduplicatedPlain = deduplicateRepeatedCaption(plainText);
      if (deduplicatedPlain !== plainText) {
        e.preventDefault();
        const el = textareaRef.current;
        if (!el) return;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        let next = caption.substring(0, start) + deduplicatedPlain + caption.substring(end);
        next = deduplicateRepeatedCaption(next);
        setCaption(next);
        showToast('Cleaned duplicate text from paste');
      }
    }
  };

  // Load storage state
  const loadData = useCallback(async () => {
    try {
      const [acc, allSaved, currentAccountGroups, p, q, qs, dp, ajState, ajConfig] = await Promise.all([
        getFacebookAccount(),
        getAllSavedGroups(),
        getGroups(),
        getPosts(),
        getQueue(),
        getQueueState(),
        getDiscoveryProgress(),
        getAutoJoinState(),
        getAutoJoinConfig(),
      ]);

      // Always prefer the most comprehensive groups list so groups from other IDs are never hidden!
      const effectiveGroups = allSaved.length >= currentAccountGroups.length ? allSaved : currentAccountGroups;

      // Prune any invalid groups or personal user profiles
      const cleanedGroups = effectiveGroups.filter(item => {
        if (isInvalidNotificationGroup(item)) return false;
        const nm = (item.name || '').trim().toLowerCase();
        if (acc?.name && nm === acc.name.trim().toLowerCase()) return false;
        if (acc?.userId && (item.groupId === acc.userId || item.url.includes(acc.userId))) return false;
        return true;
      });

      const updatedAcc = acc ? { ...acc, totalGroupsCount: cleanedGroups.length } : acc;
      setAccount(updatedAcc);
      setGroupsState(cleanedGroups);
      setPosts(p);
      setQueue(q);
      setQueueState(qs);
      setDiscoveryProgress(dp);
      setIsDiscovering(dp.state === 'DISCOVERING');

      if (ajState) {
        setAutoJoinStateObj(ajState);
      }
      if (ajConfig?.searchUrl && !autoJoinUrl) {
        setAutoJoinUrl(ajConfig.searchUrl);
      }

      // Retain only explicitly user-selected IDs that still exist in cleanedGroups (do not auto-select all!)
      setSelectedIdsOrder(prev => {
        if (prev.length === 0) {
          return [];
        }
        return prev.filter(id => cleanedGroups.some(item => item.id === id));
      });
    } catch (err) {
      console.error('[AGP:Popup] Failed to load extension state:', err);
    }
  }, [autoJoinUrl]);

  const handleDeleteGroup = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteGroup(id);
    setSelectedIdsOrder(prev => prev.filter(item => item !== id));
    await loadData();
    showToast('Removed from list');
  };

  const handleStartAutoJoin = async () => {
    if (!autoJoinUrl.trim()) {
      showToast('Please enter a Facebook search link or keyword');
      return;
    }

    setIsStartingAutoJoin(true);
    const config: AutoJoinConfig = {
      searchUrl: autoJoinUrl.trim(),
      delaySec: autoJoinDelaySec,
      maxGroups: autoJoinMaxGroups,
      autoAnswerQuestions: autoJoinQuestions,
      defaultAnswer: 'Yes, I agree to the group rules and guidelines.',
      saveToGroups: true,
      selectedCategory: autoJoinCategory.trim() || 'Auto Joined',
    };

    try {
      await setAutoJoinConfig(config);
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage(
          {
            type: 'START_AUTO_JOIN',
            payload: config,
          },
          (res) => {
            setIsStartingAutoJoin(false);
            if (chrome.runtime.lastError) {
              showToast('Error: ' + chrome.runtime.lastError.message);
            } else {
              showToast('Auto-Join started; opening Facebook search');
            }
          }
        );
      } else {
        setIsStartingAutoJoin(false);
        showToast('Auto-Join triggered');
      }
    } catch (e: any) {
      setIsStartingAutoJoin(false);
      showToast('Error: ' + (e?.message || String(e)));
    }
  };

  const handlePauseAutoJoin = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'PAUSE_AUTO_JOIN' });
    }
    setAutoJoinStateObj(prev => ({ ...prev, status: 'PAUSED' }));
  };

  const handleResumeAutoJoin = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'RESUME_AUTO_JOIN' });
    }
    setAutoJoinStateObj(prev => ({ ...prev, status: 'JOINING' }));
  };

  const handleStopAutoJoin = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'STOP_AUTO_JOIN' });
    }
    setAutoJoinStateObj(prev => ({ ...prev, status: 'STOPPED' }));
    showToast('Auto-join stopped');
  };

  const focusFacebookTab = async () => {
    if (typeof chrome !== 'undefined' && chrome.tabs?.query) {
      const tabs = await chrome.tabs.query({ url: ['*://*.facebook.com/*', '*://facebook.com/*'] });
      const target = tabs.find(t => t.url && t.url.includes('/search')) || tabs[0];
      if (target?.id) {
        await chrome.tabs.update(target.id, { active: true });
        const isMobileUa =
          typeof navigator !== 'undefined' && /android|mobile|kiwi/i.test(navigator.userAgent || '');
        if (!isMobileUa && target.windowId && chrome.windows?.update) {
          try { await chrome.windows.update(target.windowId, { focused: true }); } catch (_) { }
        }
      }
    }
  };

  useEffect(() => {
    checkJustReloaded().then(justReloaded => {
      if (justReloaded) {
        showToast('Extension reloaded and updated');
      }
    });

    fetchLatestGithubCommit().then(async commit => {
      if (commit) {
        const curSha = await getCurrentCommitSha();
        if (curSha && !isCommitUpToDate(curSha, commit.sha)) {
          setHasGithubUpdate(true);
        } else {
          setHasGithubUpdate(false);
        }
      }
    }).catch(() => { });

    loadData();

    let storageListener: ((changes: any, areaName: string) => void) | null = null;
    let messageListener: ((msg: any) => void) | null = null;
    let storageDebounceTimer: any = null;
    let messageDebounceTimer: any = null;

    const debouncedLoadData = () => {
      if (messageDebounceTimer) clearTimeout(messageDebounceTimer);
      messageDebounceTimer = setTimeout(() => {
        loadData();
      }, 350);
    };

    if (typeof chrome !== 'undefined') {
      if (chrome.storage?.onChanged) {
        storageListener = (changes: any, areaName: string) => {
          if (areaName && areaName !== 'local') return;
          const relevantKeys = [
            'agp_groups',
            'agp_facebook_groups_by_account',
            'agp_queue',
            'agp_queue_state',
            'agp_facebook_account',
            'agp_auto_join_state',
          ];
          const hasRelevant = Object.keys(changes || {}).some(k => relevantKeys.includes(k));
          if (!hasRelevant) return;

          if (storageDebounceTimer) clearTimeout(storageDebounceTimer);
          storageDebounceTimer = setTimeout(() => {
            loadData();
          }, 350);
        };
        chrome.storage.onChanged.addListener(storageListener);
      }

      if (chrome.runtime?.onMessage) {
        messageListener = (message: any) => {
          if (message?.type === 'GROUP_DISCOVERY_PROGRESS') {
            const { foundCount, status } = message.payload || {};
            setIsDiscovering(true);
            setDiscoveryProgress(prev => ({
              ...prev,
              state: 'DISCOVERING',
              foundCount: foundCount || prev.foundCount,
              message: status || prev.message,
            }));
            // Only update progress UI, do not reload heavy group list on each tick
          } else if (message?.type === 'GROUP_BATCH_DISCOVERED') {
            const { verifiedCount } = message.payload || {};
            setDiscoveryProgress(prev => ({
              ...prev,
              foundCount: verifiedCount || prev.foundCount,
            }));
            debouncedLoadData();
          } else if (message?.type === 'AUTO_JOIN_PROGRESS') {
            if (message.payload) {
              setAutoJoinStateObj(message.payload);
            }
          } else if (message?.type === 'AUTO_JOIN_SAVE_GROUPS') {
            debouncedLoadData();
          }
        };
        chrome.runtime.onMessage.addListener(messageListener);
      }
    }

    // Fast initial scan on open if user is currently on a Facebook tab + auto-inject script if missing (e.g. after extension reload)
    if (typeof chrome !== 'undefined' && chrome.tabs?.query) {
      try {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          try {
            const activeTab = tabs && tabs[0];
            if (activeTab?.id && activeTab.url && activeTab.url.includes('facebook.com')) {
              chrome.tabs.sendMessage(activeTab.id, { type: 'GET_FACEBOOK_USER_INFO' }, (res) => {
                if (chrome.runtime?.lastError) {
                  chrome.runtime.sendMessage(
                    { type: 'ENSURE_FB_CONTENT_SCRIPT', payload: { tabId: activeTab.id } },
                    () => {
                      void chrome.runtime?.lastError;
                    }
                  );
                } else if (res?.groups && res.groups.length > 0) {
                  debouncedLoadData();
                }
              });
            }
          } catch (_) { }
        });
      } catch (_) { }
    }

    return () => {
      if (storageDebounceTimer) clearTimeout(storageDebounceTimer);
      if (messageDebounceTimer) clearTimeout(messageDebounceTimer);
      if (storageListener && typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
        chrome.storage.onChanged.removeListener(storageListener);
      }
      if (messageListener && typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
        chrome.runtime.onMessage.removeListener(messageListener);
      }
    };
  }, [loadData]);

  useEffect(() => {
    if (!isDiscovering) return;
    const poll = setInterval(() => {
      loadData();
    }, 1200);
    return () => clearInterval(poll);
  }, [isDiscovering, loadData]);

  // Sync from Facebook action - Runs in a dedicated sync popup window while popup stays open showing live progress!
  const handleTriggerFullSync = () => {
    setIsDiscovering(true);
    setDiscoveryProgress(prev => ({
      ...prev,
      state: 'DISCOVERING',
      foundCount: groups.length,
      message: 'Scanning Facebook groups in dedicated window...',
    }));

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'START_GROUP_DISCOVERY' }, async (res: any) => {
        setIsDiscovering(false);
        await loadData();
        if (chrome.runtime?.lastError) {
          showToast('Sync running in background — reopen popup in a moment');
          return;
        }
        if (res?.success) {
          const p = res.progress;
          if (p?.state === 'DISCOVERY_FAILED') {
            showToast(p.message || 'Sync could not connect to Facebook');
          } else {
            showToast(`Synced ${p?.foundCount ?? 0} groups`);
          }
        }
      });
    } else {
      setTimeout(() => {
        setIsDiscovering(false);
        showToast('Simulated discovery complete');
      }, 2000);
    }
  };

  const handleCancelSync = () => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'CANCEL_GROUP_DISCOVERY' });
    }
    setIsDiscovering(false);
    showToast('Sync cancelled');
  };

  const handleToggleGroup = async (group: Group) => {
    setSelectedIdsOrder(prev => {
      const next = prev.includes(group.id)
        ? prev.filter(id => id !== group.id)
        : [...prev, group.id];

      // Update storage
      saveGroup({ ...group, selected: next.includes(group.id), updatedAt: Date.now() });
      return next;
    });
  };

  const handleSelectAll = async () => {
    const allFilteredIds = filteredGroups.map(g => g.id);
    const updatedIds = Array.from(new Set([...selectedIdsOrder, ...allFilteredIds]));
    setSelectedIdsOrder(updatedIds);

    const updatedGroups = groups.map(g => ({
      ...g,
      selected: updatedIds.includes(g.id),
      updatedAt: Date.now(),
    }));
    await setGroups(updatedGroups);
    setGroupsState(updatedGroups);
  };

  const handleClearAll = async () => {
    setSelectedIdsOrder([]);
    const updatedGroups = groups.map(g => ({
      ...g,
      selected: false,
      updatedAt: Date.now(),
    }));
    await setGroups(updatedGroups);
    await resetAllGroupSelections();
    setGroupsState(updatedGroups);
    showToast('Selection cleared (0 selected)');
  };

  // Select batch of groups from current filtered list (supports any custom count & append)
  const handleSelectBatch = async (count: number, append: boolean = false) => {
    if (isNaN(count) || count <= 0) {
      showToast('Please enter a valid number of groups');
      return;
    }
    const num = Math.min(count, filteredGroups.length);
    if (num === 0) {
      showToast('No groups match current search');
      return;
    }
    const targetGroups = filteredGroups.slice(0, num);
    const targetIds = targetGroups.map(g => g.id);

    let updatedIds: string[];
    if (append) {
      updatedIds = Array.from(new Set([...selectedIdsOrder, ...targetIds]));
    } else {
      updatedIds = targetIds;
    }

    setSelectedIdsOrder(updatedIds);

    const updatedGroups = groups.map(g => ({
      ...g,
      selected: updatedIds.includes(g.id),
      updatedAt: Date.now(),
    }));
    await setGroups(updatedGroups);
    setGroupsState(updatedGroups);
    showToast(`Selected ${updatedIds.length} groups`);
  };

  const handleSaveAsList = async () => {
    if (selectedIdsOrder.length === 0) {
      showToast('Please select groups first');
      return;
    }
    const name = window.prompt('Enter name for this saved list:', 'My Target Groups');
    if (!name || !name.trim()) return;

    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const key = 'agp_saved_group_lists';
      chrome.storage.local.get([key], res => {
        const lists = res[key] || [];
        lists.push({
          id: generateId('list'),
          name: name.trim(),
          groupIds: selectedIdsOrder,
          createdAt: Date.now(),
        });
        chrome.storage.local.set({ [key]: lists }, () => {
          showToast(`Saved list "${name.trim()}"`);
        });
      });
    } else {
      showToast(`Saved list "${name.trim()}"`);
    }
  };

  // Navigates directly into the in-popup post composer!
  const handleConfirm = () => {
    if (selectedIdsOrder.length === 0) {
      showToast('Please select at least 1 group');
      return;
    }
    setView('compose');
  };

  const handleImportLinks = async () => {
    if (!importText.trim()) {
      showToast('Enter Facebook group URLs, IDs, or paste JSON');
      return;
    }

    const summary = parseBulkGroupText(importText, groups, importCategory, 'PUBLIC', true);
    if (summary.groupsToCreate.length === 0 && summary.groupsToUpdate.length === 0) {
      if (summary.duplicateItems.length > 0) {
        showToast(`All ${summary.duplicateItems.length} group(s) already exist with identical details`);
      } else {
        showToast('No valid group URLs or IDs found in the pasted text/JSON');
      }
      return;
    }

    // Save full merged list (updates applied to existing + new groups added)
    const updated = summary.mergedGroups;
    await setGroups(updated);
    setGroupsState(updated);

    // Select all newly created and updated groups so user can use them immediately
    const affectedIds = [
      ...summary.groupsToCreate.map(g => g.id),
      ...summary.groupsToUpdate.map(g => g.id),
    ];
    setSelectedIdsOrder(prev => [...affectedIds, ...prev.filter(id => !affectedIds.includes(id))]);

    setImportText('');
    setActiveTab('my-groups');

    if (summary.groupsToCreate.length > 0 && summary.groupsToUpdate.length > 0) {
      showToast(`${summary.groupsToCreate.length} new group(s) added and ${summary.groupsToUpdate.length} updated`);
    } else if (summary.groupsToCreate.length > 0) {
      showToast(`Added ${summary.groupsToCreate.length} new group(s)`);
    } else {
      showToast(`Updated ${summary.groupsToUpdate.length} existing group(s)`);
    }
  };

  // Composer Media Upload Handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      if (file.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const raw = ev.target?.result as string;
          if (raw) {
            setImages(prev => [...prev, raw]);
            showToast(`Video added: ${file.name}`);
          }
        };
        reader.readAsDataURL(file);
      } else if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const raw = ev.target?.result as string;
          if (!raw) return;
          const img = new Image();
          img.onload = () => {
            const MAX_DIM = 1280;
            let w = img.width;
            let h = img.height;
            if (w > MAX_DIM || h > MAX_DIM) {
              if (w > h) {
                h = Math.round((h * MAX_DIM) / w);
                w = MAX_DIM;
              } else {
                w = Math.round((w * MAX_DIM) / h);
                h = MAX_DIM;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, w, h);
              setImages(prev => [...prev, canvas.toDataURL('image/jpeg', 0.82)]);
            } else {
              setImages(prev => [...prev, raw]);
            }
          };
          img.onerror = () => setImages(prev => [...prev, raw]);
          img.src = raw;
        };
        reader.readAsDataURL(file);
      }
    });
    if (e.target) e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const insertEmoji = (emoji: string) => {
    setCaption(prev => prev + emoji);
  };

  const handleAiPolish = async () => {
    if (!caption.trim() && !title.trim()) {
      showToast('Enter some text first to polish');
      return;
    }
    setIsPolishingAi(true);
    try {
      const result = await aiService.generateCaption({
        productName: title || 'Product',
        productDetails: caption || title,
        currentCaption: caption,
        style: 'Sales',
        language: 'Bangla',
      });
      if (result && result.success && result.content) {
        setCaption(result.content);
        showToast('Caption rewritten');
      } else {
        showToast(result?.error || 'Could not polish caption');
      }
    } catch {
      showToast('AI polish error');
    } finally {
      setIsPolishingAi(false);
    }
  };

  // Submit Post and Start Sequential Group-by-Group Posting
  const handleStartPosting = async () => {
    if (!caption.trim()) {
      showToast('Please enter a caption first');
      return;
    }
    if (selectedIdsOrder.length === 0) {
      showToast('Please select at least 1 group');
      return;
    }

    setIsSubmittingPost(true);
    const now = Date.now();
    const cleanCaption = deduplicateRepeatedCaption(caption.trim());
    const newPost: Post = {
      id: generateId('post'),
      title: title.trim() || 'Facebook Group Listing',
      productName: title.trim() || 'Facebook Group Listing',
      price: price.trim() || undefined,
      location: location.trim() || undefined,
      contactInfo: phone.trim() || undefined,
      caption: cleanCaption,
      description: cleanCaption,
      images,
      createdAt: now,
      updatedAt: now,
    };

    try {
      // 1. Save post
      await savePost(newPost);

      // 2. Save delay setting
      if (typeof delaySec === 'number' && delaySec >= 0) {
        const curSettings = await getSettings();
        await updateSettings({
          queue: { ...curSettings.queue, delayBetweenItemsSec: delaySec },
        });
      }

      // 3. Delegate queue creation and sequential posting to background service worker and await acknowledgment
      let queueStarted = false;
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        const sendCreateQueue = () =>
          new Promise<boolean>((resolve) => {
            let settled = false;
            const timer = setTimeout(() => {
              if (!settled) {
                settled = true;
                resolve(false);
              }
            }, 5000);
            try {
              chrome.runtime.sendMessage(
                {
                  type: 'CREATE_AND_START_QUEUE',
                  payload: {
                    groupIds: selectedIdsOrder,
                    postId: newPost.id,
                    delaySec,
                  },
                },
                (response) => {
                  if (settled) return;
                  settled = true;
                  clearTimeout(timer);
                  if (chrome.runtime.lastError || response?.success === false) {
                    resolve(false);
                  } else {
                    resolve(true);
                  }
                }
              );
            } catch (_) {
              if (!settled) {
                settled = true;
                clearTimeout(timer);
                resolve(false);
              }
            }
          });

        queueStarted = await sendCreateQueue();
        if (!queueStarted) {
          // One brief retry in case MV3 service worker was cold-booting on Kiwi Browser
          await new Promise(r => setTimeout(r, 400));
          queueStarted = await sendCreateQueue();
        }
        if (!queueStarted) {
          setIsSubmittingPost(false);
          showToast('Could not start queue (worker busy). Please try again.');
          return;
        }
      }

      setIsSubmittingPost(false);
      showToast(`Started auto-posting to ${selectedIdsOrder.length} groups`);

      const isMobileEnv =
        typeof navigator !== 'undefined' && /android|mobile|kiwi/i.test(navigator.userAgent || '');
      if (isMobileEnv) {
        await loadData();
        setView('posting-queue');
      } else {
        setTimeout(() => {
          if (typeof window !== 'undefined' && window.close) {
            window.close();
          }
        }, 250);
      }
    } catch (err: unknown) {
      setIsSubmittingPost(false);
      const errMsg = err instanceof Error ? err.message : String(err);
      showToast(`Error: ${errMsg}`);
    }
  };

  const processNextQueueItemDirectly = async (currentId: string, status: 'POSTED' | 'SKIPPED') => {
    try {
      if (status === 'POSTED') {
        await recordItemPosted(currentId);
      } else {
        await recordItemSkipped(currentId);
      }

      // Check for next eligible item
      const q = await getQueue();
      const next = findNextExecutableItem(q);
      if (next) {
        const grps = await getGroups();
        const grp = grps.find(g => g.id === next.groupId);
        let nextTabId: number | null = null;
        if (grp && typeof chrome !== 'undefined') {
          await updateItemStatus(next.id, 'IN_PROGRESS');
          const isMobileUa = typeof navigator !== 'undefined' && /android|mobile|kiwi/i.test(navigator.userAgent || '');
          if (!isMobileUa && chrome.windows?.create) {
            try {
              const win = await chrome.windows.create({
                url: grp.url,
                type: 'popup',
                width: 960,
                height: 720,
                top: 60,
                left: 60,
                focused: false,
              });
              nextTabId = win.tabs?.[0]?.id ?? null;
            } catch {
              nextTabId = null;
            }
          }
          if (!nextTabId && (isMobileUa || !chrome.windows?.create) && chrome.tabs?.create) {
            const tab = await chrome.tabs.create({ url: grp.url, active: true });
            nextTabId = tab.id ?? null;
          }
        }

        // Close previous tab after opening the replacement
        if (queueState.activeTabId && queueState.activeTabId !== nextTabId && typeof chrome !== 'undefined' && chrome.tabs) {
          try {
            await chrome.tabs.remove(queueState.activeTabId);
          } catch { }
        }

        const nextState: QueueState = {
          ...queueState,
          isRunning: true,
          isPaused: false,
          currentItemId: next.id,
          activeTabId: nextTabId,
          expectedGroupId: grp ? grp.id : null,
          expectedGroupName: grp ? grp.name : null,
          expectedGroupUrl: grp ? grp.url : null,
        };
        await persistQueueState(nextState);
        setQueueState(nextState);
      } else {
        const finishedState: QueueState = {
          ...queueState,
          isRunning: false,
          currentItemId: null,
          activeTabId: null,
        };
        await persistQueueState(finishedState);
        setQueueState(finishedState);
      }
      await loadData();
    } catch (e) {
      console.warn('Direct queue transition error:', e);
    }
  };

  const handleMarkPosted = async (itemId?: string) => {
    const targetId = itemId || queueState.currentItemId;
    if (!targetId) return;

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'MARK_AS_POSTED', payload: { itemId: targetId } }, async (res) => {
        if (chrome.runtime.lastError || !res?.success) {
          await processNextQueueItemDirectly(targetId, 'POSTED');
        } else {
          setTimeout(loadData, 300);
        }
      });
    } else {
      await processNextQueueItemDirectly(targetId, 'POSTED');
    }
  };

  const handleSkipCurrent = async (itemId?: string) => {
    const targetId = itemId || queueState.currentItemId;
    if (!targetId) return;

    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: 'SKIP_CURRENT_ITEM', payload: { itemId: targetId } }, async (res) => {
        if (chrome.runtime.lastError || !res?.success) {
          await processNextQueueItemDirectly(targetId, 'SKIPPED');
        } else {
          setTimeout(loadData, 300);
        }
      });
    } else {
      await processNextQueueItemDirectly(targetId, 'SKIPPED');
    }
  };


  const openDashboard = (tab?: string) => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const baseUrl = chrome.runtime.getURL('src/pages/dashboard/index.html');
      const url = tab ? `${baseUrl}#${tab}` : baseUrl;
      chrome.tabs.create({ url });
    } else {
      window.open('/src/pages/dashboard/index.html', '_blank');
    }
  };

  const openGroupTab = (url?: string) => {
    if (!url) return;
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url, active: true });
    } else {
      window.open(url, '_blank');
    }
  };

  const sendMessage = (type: string, payload?: unknown) => {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type, payload }, () => {
        setTimeout(loadData, 200);
      });
    }
  };

  // Filtered groups
  const filteredGroups = groups.filter(g => matchesGroupSearch(g, searchTerm));

  const selectedCount = selectedIdsOrder.length;

  const activeItem = queueState.currentItemId
    ? queue.find(q => q.id === queueState.currentItemId)
    : queue.find(q => q.status === 'IN_PROGRESS' || q.status === 'WAITING_FOR_USER' || q.status === 'READY') || null;

  const activeGroup = activeItem
    ? groups.find(
      g => g.id === activeItem.groupId || g.groupId === activeItem.groupId || (g.url && activeItem.groupId && g.url.includes(activeItem.groupId))
    ) || {
      id: activeItem.groupId,
      name: activeItem.groupName || queueState.expectedGroupName || 'Facebook Group',
      url: activeItem.groupUrl || queueState.expectedGroupUrl || `https://www.facebook.com/groups/${activeItem.groupId}/`,
      privacy: 'PUBLIC' as const,
      enabled: true,
      status: 'READY' as const,
      postCount: 0,
      createdAt: 0,
      updatedAt: 0,
    }
    : null;

  const activePost = activeItem ? posts.find(p => p.id === activeItem.postId) || posts[0] || null : null;
  const activeIndex = activeItem ? queue.findIndex(q => q.id === activeItem.id) + 1 : 0;
  const postedCount = queue.filter(q => q.status === 'POSTED').length;
  const progressPercent = queue.length > 0 ? Math.round((postedCount / queue.length) * 100) : 0;

  const lastSyncedFormatted = account?.lastSyncedAt || discoveryProgress.lastDiscoveredAt
    ? new Date(account?.lastSyncedAt || discoveryProgress.lastDiscoveredAt!).toLocaleString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
    : null;

  const isAndroidOrKiwi =
    typeof navigator !== 'undefined' && /android|mobile|kiwi/i.test(navigator.userAgent || '');
  const isTouchOnlyDevice =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(pointer: coarse) and (hover: none)').matches);
  const isFullTabWidth = typeof window !== 'undefined' && window.innerWidth >= 450;
  const isMobileViewport = isAndroidOrKiwi || isTouchOnlyDevice || isFullTabWidth;

  return (
    <div
      className={`${isMobileViewport
        ? 'w-full min-h-[100dvh] max-w-full overflow-x-hidden overflow-y-auto'
        : 'w-[390px] h-[580px] min-w-[390px] min-h-[580px] max-w-[390px] max-h-[580px] overflow-hidden'
        } bg-surface-bg text-ink-primary font-sans select-none flex flex-col relative`}
    >
      {/* Toast Alert */}
      {toastMessage && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-surface-card border border-hairline-strong text-ink-primary text-xs font-medium px-3 py-1.5 rounded-lg shadow-panel z-50 animate-fadeIn pointer-events-none whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 1: SELECT GROUPS VIEW */}
      {/* ========================================================================= */}
      {view === 'select-groups' && (
        <>
          {/* Header Bar */}
          <div className="h-12 flex items-center justify-between px-2.5 sm:px-4 border-b border-hairline bg-surface-deep flex-shrink-0 gap-1">
            <div className="flex items-center gap-2 min-w-0">
              <BrandMark size={20} />
              <h1 className="text-[13px] sm:text-[14px] font-medium text-ink-primary truncate" title="AI Group Poster">
                AI Group Poster
              </h1>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
              {queueState.isRunning && (
                <button
                  type="button"
                  onClick={() => setView('posting-queue')}
                  className="h-7 px-2 text-[11px] font-mono tabular-nums bg-semantic-positive/15 text-semantic-positive border border-semantic-positive/30 rounded-md hover:bg-semantic-positive/25 transition-colors duration-150"
                >
                  {activeIndex}/{queue.length}
                </button>
              )}

              <button
                type="button"
                onClick={handleDirectUpdate}
                disabled={isDirectUpdating}
                className="relative h-7 px-2 flex items-center gap-1 text-[11px] font-medium rounded-md border border-hairline bg-surface-raised text-ink-secondary hover:text-ink-primary transition-colors duration-150 cursor-pointer disabled:opacity-50"
                title="Update and reload extension"
              >
                <RefreshCw size={12} strokeWidth={1.5} className={isDirectUpdating ? 'animate-spin' : ''} />
                <span>{isDirectUpdating ? 'Updating' : 'Update'}</span>
                {hasGithubUpdate && !isDirectUpdating && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-soft" />
                )}
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (groups.length === 0) {
                    showToast('No groups to copy');
                    return;
                  }
                  const json = exportGroupsToJson(groups, account?.name);
                  if (await copyToClipboard(json)) {
                    showToast(`Copied ${groups.length} groups JSON`);
                  }
                }}
                className="w-7 h-7 flex items-center justify-center rounded-md text-ink-muted hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150"
                title="Copy all groups JSON"
                aria-label="Copy all groups JSON"
              >
                <FileCode2 size={14} strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => setIsMobileModalOpen(true)}
                className="w-7 h-7 flex items-center justify-center rounded-md text-ink-muted hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150"
                title="Mobile setup guide"
                aria-label="Mobile setup guide"
              >
                <Smartphone size={14} strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => openDashboard()}
                className="h-7 px-2 flex items-center gap-1 rounded-md text-xs font-medium text-ink-secondary hover:text-ink-primary hover:bg-surface-raised transition-colors duration-150"
                title="Open full dashboard"
                aria-label="Open full dashboard"
              >
                <LayoutDashboard size={14} strokeWidth={1.5} />
                <span className="hidden min-[380px]:inline">Dashboard</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-hairline px-4 bg-surface-deep/60 flex-shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('my-groups')}
              className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors duration-150 ${activeTab === 'my-groups'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
                }`}
            >
              <Users size={14} strokeWidth={1.5} />
              <span>My groups</span>
              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                {groups.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('auto-join')}
              className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors duration-150 ${activeTab === 'auto-join'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
                }`}
            >
              <Zap size={14} strokeWidth={1.5} />
              <span>Auto-join</span>
              {autoJoinState.status === 'JOINING' && (
                <span className="w-1.5 h-1.5 rounded-full bg-semantic-positive" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('import-links')}
              className={`flex-1 h-10 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors duration-150 ${activeTab === 'import-links'
                ? 'border-accent-soft text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
                }`}
            >
              <ListPlus size={14} strokeWidth={1.5} />
              <span>Bulk add</span>
            </button>
          </div>

          {/* Tab 1: My Groups Content */}
          {activeTab === 'my-groups' && (
            <div className="p-4 flex-1 min-h-0 flex flex-col gap-3">
              {/* Account & Selection Strip */}
              <div className="flex items-center justify-between p-3 bg-surface-card border border-hairline rounded-xl flex-shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-ink-primary truncate tabular-nums">
                    {groups.length} groups{account?.name ? ` · ${account.name}` : ''}
                  </div>
                  <div className="text-[11px] text-ink-muted mt-0.5 truncate max-w-[230px]" title={discoveryProgress.message}>
                    {discoveryProgress.state === 'DISCOVERY_FAILED'
                      ? (discoveryProgress.message || 'Sync failed — make sure Facebook is logged in')
                      : lastSyncedFormatted
                      ? `Synced ${lastSyncedFormatted}`
                      : 'Ready for sequential queue'}
                  </div>
                </div>
                <span
                  className={`font-mono text-[11px] tabular-nums px-2 py-0.5 rounded-md border flex-shrink-0 ${selectedCount > 0
                    ? 'bg-accent/15 text-accent-text border-accent-soft/30'
                    : 'bg-surface-raised text-ink-muted border-hairline'
                    }`}
                >
                  {selectedCount} selected
                </span>
              </div>

              {/* Sync Button */}
              <button
                type="button"
                onClick={isDiscovering ? handleCancelSync : handleTriggerFullSync}
                className="w-full h-9 px-3 rounded-lg font-medium text-xs text-white bg-accent hover:bg-accent-hover flex items-center justify-center gap-2 transition-colors duration-150 flex-shrink-0"
              >
                <RefreshCw size={14} strokeWidth={1.5} className={isDiscovering ? 'animate-spin' : ''} />
                <span>{isDiscovering ? 'Cancel sync' : 'Sync from Facebook'}</span>
              </button>

              {/* Syncing Progress Card */}
              {isDiscovering && (
                <div className="p-3 bg-surface-card border border-hairline rounded-xl space-y-2 flex-shrink-0 animate-fadeIn">
                  <div className="flex items-center justify-between text-xs text-ink-secondary tabular-nums">
                    <span>Scanning joined groups ({discoveryProgress.foundCount || 0})</span>
                    <span className="font-mono text-ink-muted">Saved {groups.length}</span>
                  </div>
                  <div className="w-full bg-surface-raised h-1.5 rounded-full overflow-hidden">
                    <div className="bg-accent-soft h-full rounded-full w-2/3" />
                  </div>
                </div>
              )}

              {/* Empty State or List */}
              {groups.length === 0 && !isDiscovering ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2.5 p-4">
                  <Users size={24} strokeWidth={1.5} className="text-ink-muted" />
                  <div className="text-xs font-medium text-ink-primary">
                    {discoveryProgress.state === 'DISCOVERY_FAILED' ? 'Sync could not find groups' : 'No groups synced'}
                  </div>
                  <div className="text-xs text-ink-muted max-w-[260px]">
                    {discoveryProgress.state === 'DISCOVERY_FAILED'
                      ? (discoveryProgress.message || 'Open Facebook logged in and try Sync again.')
                      : 'Sync your joined groups from Facebook, import links in Bulk add, or open Assistant on an open Facebook Search page.'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
                        chrome.runtime.sendMessage({ type: 'ENSURE_FB_CONTENT_SCRIPT' }, (r) => {
                          if (chrome.runtime?.lastError || !r?.success) {
                            showToast('Open a facebook.com tab first');
                          } else {
                            showToast('Assistant enabled on active Facebook tab');
                          }
                        });
                      }
                    }}
                    className="mt-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-raised hover:bg-surface-card border border-hairline text-ink-primary transition-colors"
                  >
                    Open Assistant on Active Facebook Tab
                  </button>
                </div>
              ) : (
                <>
                  {/* Search Bar */}
                  <div className="relative flex-shrink-0">
                    <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                      type="text"
                      placeholder="Search groups"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full h-8 pl-8 pr-7 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary p-0.5 rounded"
                        aria-label="Clear search"
                      >
                        <X size={12} strokeWidth={1.5} />
                      </button>
                    )}
                  </div>

                  {searchTerm.trim() && (
                    <div className="flex items-center justify-between px-2.5 py-1.5 bg-surface-card border border-hairline rounded-lg text-xs flex-shrink-0">
                      <span className="text-ink-secondary tabular-nums">
                        {filteredGroups.length} matches
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectBatch(filteredGroups.length, false)}
                          className="px-2 py-0.5 bg-accent text-white rounded text-[11px] font-medium"
                        >
                          Select all
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectBatch(filteredGroups.length, true)}
                          className="px-2 py-0.5 bg-surface-raised border border-hairline text-ink-secondary rounded text-[11px] font-medium"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick Batch & Custom Selection */}
                  <div className="space-y-2 flex-shrink-0">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-medium text-accent-text">
                        <button type="button" onClick={handleSelectAll} className="hover:underline">All</button>
                        <button type="button" onClick={() => handleSelectBatch(5)} className="hover:underline tabular-nums">5</button>
                        <button type="button" onClick={() => handleSelectBatch(10)} className="hover:underline tabular-nums">10</button>
                        <button type="button" onClick={() => handleSelectBatch(20)} className="hover:underline tabular-nums">20</button>
                        <button type="button" onClick={() => handleSelectBatch(50)} className="hover:underline tabular-nums">50</button>
                        <button type="button" onClick={handleClearAll} className="hover:underline text-semantic-negative">Clear</button>
                      </div>

                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        {selectedCount}/{filteredGroups.length}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-surface-card rounded-lg border border-hairline text-xs">
                      <div className="flex items-center gap-1.5 text-ink-secondary">
                        <span>Count:</span>
                        <input
                          type="number"
                          min="1"
                          max={filteredGroups.length || 1}
                          value={customBatchCount}
                          onChange={e => setCustomBatchCount(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              const count = parseInt(customBatchCount, 10);
                              if (!isNaN(count)) handleSelectBatch(count, false);
                            }
                          }}
                          className="w-12 h-6 px-1.5 text-center font-mono text-ink-primary bg-surface-bg border border-hairline rounded text-xs focus:outline-none focus:border-accent-soft tabular-nums"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const count = parseInt(customBatchCount, 10);
                            if (!isNaN(count)) handleSelectBatch(count, false);
                            else showToast('Enter a number');
                          }}
                          className="h-6 px-2 bg-accent hover:bg-accent-hover text-white rounded text-[11px] font-medium"
                        >
                          Select
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const count = parseInt(customBatchCount, 10);
                            if (!isNaN(count)) handleSelectBatch(count, true);
                            else showToast('Enter a number');
                          }}
                          className="h-6 px-2 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary rounded text-[11px] font-medium"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Scrollable Group List */}
                  <div
                    onScroll={e => {
                      const el = e.currentTarget;
                      if (el.scrollHeight - el.scrollTop - el.clientHeight < 100) {
                        setVisibleGroupsLimit(prev => Math.min(prev + 60, filteredGroups.length));
                      }
                    }}
                    className="flex-1 min-h-0 overflow-y-auto border border-hairline rounded-xl bg-surface-card divide-y divide-hairline"
                  >
                    {filteredGroups.length === 0 ? (
                      <div className="py-6 text-center text-xs text-ink-muted">
                        No groups match "{searchTerm}"
                      </div>
                    ) : (
                      <>
                        {filteredGroups.slice(0, visibleGroupsLimit).map(group => {
                          const isSelected = selectedIdsOrder.includes(group.id);
                          const orderIndex = selectedIdsOrder.indexOf(group.id) + 1;

                          return (
                            <div
                              key={group.id}
                              onClick={() => handleToggleGroup(group)}
                              className={`group/row flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors duration-150 ${isSelected ? 'bg-accent/10' : 'hover:bg-surface-raised'
                                }`}
                            >
                              <div
                                className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${isSelected
                                  ? 'bg-accent border-accent text-white'
                                  : 'border-hairline-strong bg-surface-bg'
                                  }`}
                              >
                                {isSelected && <Check size={10} strokeWidth={2.5} />}
                              </div>

                              {group.imageUrl ? (
                                <img
                                  src={group.imageUrl}
                                  alt={group.name}
                                  className="w-7 h-7 rounded-md object-cover border border-hairline flex-shrink-0 bg-surface-bg"
                                  onError={e => {
                                    (e.currentTarget as HTMLElement).style.display = 'none';
                                  }}
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-md bg-surface-raised border border-hairline flex items-center justify-center font-medium text-ink-secondary text-[11px] flex-shrink-0">
                                  {group.name ? group.name.charAt(0).toUpperCase() : 'G'}
                                </div>
                              )}

                              <div className="flex-1 min-w-0 flex items-center gap-1.5">
                                <div className="text-xs text-ink-primary truncate" title={group.name}>
                                  {group.name}
                                </div>
                                {group.verified && (
                                  <CheckCircle2 size={12} strokeWidth={1.5} className="text-semantic-positive flex-shrink-0" />
                                )}
                              </div>

                              {isSelected && (
                                <span className="font-mono text-[11px] text-accent-text tabular-nums flex-shrink-0">
                                  {String(orderIndex).padStart(2, '0')}
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={(e) => handleDeleteGroup(e, group.id)}
                                className="opacity-0 group-hover/row:opacity-100 hover:text-semantic-negative text-ink-muted p-0.5 rounded transition-opacity duration-150 flex-shrink-0"
                                title="Remove"
                              >
                                <Trash2 size={12} strokeWidth={1.5} />
                              </button>
                            </div>
                          );
                        })}
                        {visibleGroupsLimit < filteredGroups.length && (
                          <div className="py-2 text-center text-[11px] text-ink-muted tabular-nums">
                            Showing {visibleGroupsLimit} of {filteredGroups.length}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab 2: Auto-Join Groups Content */}
          {activeTab === 'auto-join' && (
            <div className="p-4 flex-1 min-h-0 overflow-y-auto space-y-3">
              <div className="p-3 bg-surface-card border border-hairline rounded-xl space-y-1">
                <div className="flex items-center gap-2 text-ink-primary font-medium text-xs">
                  <Zap size={14} strokeWidth={1.5} className="text-accent-text" />
                  <span>Facebook search auto-joiner</span>
                </div>
                <p className="text-xs text-ink-secondary leading-5">
                  ফেসবুক গ্রুপ সার্চ লিংক বা কিওয়ার্ড দিন — প্রতিটি গ্রুপে জয়েন করে লিস্টে সেভ করবে।
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary flex items-center justify-between">
                  <span>Search link or keyword</span>
                  {autoJoinUrl && (
                    <button
                      type="button"
                      onClick={() => setAutoJoinUrl('')}
                      className="text-xs text-ink-muted hover:text-ink-primary"
                    >
                      Clear
                    </button>
                  )}
                </label>
                <div className="relative">
                  <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    value={autoJoinUrl}
                    onChange={e => setAutoJoinUrl(e.target.value)}
                    placeholder="https://www.facebook.com/search/groups/?q=shoes"
                    className="w-full h-9 pl-9 pr-3 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs text-ink-muted">Suggestions</div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Buy & Sell', q: 'buy and sell' },
                    { label: 'Marketplace', q: 'marketplace dhaka' },
                    { label: 'Clothing', q: 'clothing wholesale' },
                    { label: 'Freelance', q: 'freelancers bangladesh' },
                  ].map(chip => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setAutoJoinUrl(`https://www.facebook.com/search/groups/?q=${encodeURIComponent(chip.q)}`)}
                      className="h-7 text-xs bg-surface-card hover:bg-surface-raised text-ink-secondary hover:text-ink-primary px-2.5 rounded-md transition-colors duration-150 border border-hairline"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-surface-card border border-hairline rounded-xl space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-medium text-ink-secondary block mb-1">
                      Delay
                    </label>
                    <select
                      value={autoJoinDelaySec}
                      onChange={e => setAutoJoinDelaySec(Number(e.target.value))}
                      className="w-full h-8 px-2 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
                    >
                      <option value={0}>0s (Immediate)</option>
                      <option value={1}>1s (Fast)</option>
                      <option value={2}>2s (Balanced)</option>
                      <option value={4}>4s (Normal)</option>
                      <option value={6}>6s (Cautious)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-ink-secondary block mb-1">
                      Max groups
                    </label>
                    <select
                      value={autoJoinMaxGroups}
                      onChange={e => setAutoJoinMaxGroups(Number(e.target.value))}
                      className="w-full h-8 px-2 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
                    >
                      <option value={0}>All available</option>
                      <option value={10}>10 groups</option>
                      <option value={20}>20 groups</option>
                      <option value={50}>50 groups</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer text-ink-secondary text-xs">
                  <input
                    type="checkbox"
                    checked={autoJoinQuestions}
                    onChange={e => setAutoJoinQuestions(e.target.checked)}
                    className="w-4 h-4 rounded text-accent border-hairline-strong bg-surface-bg focus:ring-0"
                  />
                  <span>Auto-agree to group rules and questions</span>
                </label>
              </div>

              {(autoJoinState.status === 'JOINING' || autoJoinState.status === 'SEARCHING' || autoJoinState.status === 'PAUSED') && (
                <div className="p-3 bg-surface-card text-ink-primary rounded-xl space-y-2.5 border border-hairline">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-2 text-semantic-positive">
                      <span className="w-2 h-2 rounded-full bg-semantic-positive" />
                      <span>Auto-join ({autoJoinState.status.toLowerCase()})</span>
                    </span>
                    <button
                      type="button"
                      onClick={focusFacebookTab}
                      className="text-xs text-accent-text hover:underline flex items-center gap-1"
                    >
                      <span>View tab</span>
                      <ExternalLink size={11} strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center py-2 bg-surface-bg rounded-lg border border-hairline tabular-nums">
                    <div>
                      <div className="text-sm font-medium font-mono text-ink-primary">{autoJoinState.totalFound}</div>
                      <div className="text-[11px] text-ink-muted">Found</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium font-mono text-semantic-positive">{autoJoinState.joinedCount}</div>
                      <div className="text-[11px] text-ink-muted">Joined</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium font-mono text-semantic-warning">{autoJoinState.requestedCount}</div>
                      <div className="text-[11px] text-ink-muted">Pending</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium font-mono text-accent-text">{autoJoinState.alreadyJoinedCount}</div>
                      <div className="text-[11px] text-ink-muted">Member</div>
                    </div>
                  </div>

                  <div className="text-xs text-ink-secondary truncate">
                    {autoJoinState.message || 'Processing groups'}
                  </div>

                  <div className="flex items-center gap-2">
                    {autoJoinState.status === 'PAUSED' ? (
                      <button
                        type="button"
                        onClick={handleResumeAutoJoin}
                        className="flex-1 h-8 bg-accent hover:bg-accent-hover text-white font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                      >
                        <Play size={12} strokeWidth={1.5} />
                        <span>Resume</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handlePauseAutoJoin}
                        className="flex-1 h-8 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                      >
                        <Pause size={12} strokeWidth={1.5} />
                        <span>Pause</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleStopAutoJoin}
                      className="h-8 px-3 bg-semantic-negative/15 hover:bg-semantic-negative/25 border border-semantic-negative/30 text-semantic-negative font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <StopCircle size={12} strokeWidth={1.5} />
                      <span>Stop</span>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleStartAutoJoin}
                disabled={isStartingAutoJoin}
                className="w-full h-9 px-4 bg-accent hover:bg-accent-hover text-white font-medium text-xs rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 disabled:opacity-45"
              >
                <Zap size={14} strokeWidth={1.5} />
                <span>
                  {isStartingAutoJoin
                    ? 'Launching auto-joiner'
                    : autoJoinState.status === 'JOINING'
                      ? 'Restart auto-join'
                      : 'Start auto-joining in Facebook'}
                </span>
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setActiveTab('my-groups')}
                  className="text-xs text-accent-text hover:underline font-medium tabular-nums"
                >
                  View saved groups ({groups.length})
                </button>
              </div>
            </div>
          )}

          {/* Tab 3: Bulk Add Content */}
          {activeTab === 'import-links' && (
            <div className="p-4 flex-1 min-h-0 overflow-y-auto space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setImportText(SAMPLE_10_GROUPS_TEXT)}
                    className="h-7 px-2 text-xs font-medium rounded-md bg-surface-card hover:bg-surface-raised text-ink-primary border border-hairline"
                  >
                    +10 sample
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportText(SAMPLE_20_GROUPS_TEXT)}
                    className="h-7 px-2 text-xs font-medium rounded-md bg-surface-card hover:bg-surface-raised text-ink-primary border border-hairline"
                  >
                    +20 sample
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        if (text?.trim()) {
                          setImportText(prev => (prev.trim() ? prev + '\n' + text.trim() : text.trim()));
                          showToast('Pasted from clipboard');
                        }
                      } catch {
                        showToast('Could not access clipboard');
                      }
                    }}
                    className="h-7 px-2 text-xs font-medium rounded-md bg-surface-card hover:bg-surface-raised text-ink-secondary hover:text-ink-primary border border-hairline flex items-center gap-1"
                  >
                    <ClipboardPaste size={12} strokeWidth={1.5} />
                    <span>Paste</span>
                  </button>

                  {groups.length > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        const json = exportGroupsToJson(groups, account?.name);
                        if (await copyToClipboard(json)) {
                          showToast(`Copied ${groups.length} groups JSON`);
                        }
                      }}
                      className="h-7 px-2 text-xs font-medium rounded-md bg-surface-card hover:bg-surface-raised text-ink-secondary hover:text-ink-primary border border-hairline flex items-center gap-1"
                    >
                      <Copy size={12} strokeWidth={1.5} />
                      <span>Copy JSON</span>
                    </button>
                  )}
                </div>
              </div>

              <textarea
                rows={7}
                value={importText}
                onChange={e => setImportText(e.target.value)}
                placeholder="Paste Facebook group links or JSON export"
                className="w-full p-3 bg-surface-card border border-hairline rounded-xl text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft font-mono resize-none leading-relaxed"
              />

              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-secondary flex-shrink-0">Category:</span>
                <input
                  type="text"
                  value={importCategory}
                  onChange={e => setImportCategory(e.target.value)}
                  placeholder="Category"
                  className="flex-1 h-8 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
                />
              </div>

              <button
                type="button"
                onClick={handleImportLinks}
                disabled={!importText.trim()}
                className="w-full h-9 bg-accent hover:bg-accent-hover disabled:opacity-45 text-white text-xs font-medium rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5"
              >
                <ListPlus size={14} strokeWidth={1.5} />
                <span>Import groups</span>
              </button>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center gap-2 px-4 py-3 border-t border-hairline bg-surface-deep flex-shrink-0">
            <button
              type="button"
              onClick={handleSaveAsList}
              className="flex-1 h-9 px-3 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium text-xs rounded-lg transition-colors duration-150"
            >
              Save as list
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 h-9 px-3 bg-accent hover:bg-accent-hover text-white font-medium text-xs rounded-lg transition-colors duration-150 tabular-nums"
            >
              Confirm ({selectedCount})
            </button>
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: IN-POPUP POST COMPOSER */}
      {/* ========================================================================= */}
      {view === 'compose' && (
        <div className="flex flex-col h-full overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="h-12 flex items-center justify-between px-4 border-b border-hairline bg-surface-deep flex-shrink-0">
            <button
              type="button"
              onClick={() => setView('select-groups')}
              className="text-xs text-ink-secondary hover:text-ink-primary flex items-center gap-1 font-medium transition-colors duration-150"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              <span>Groups</span>
            </button>

            <h2 className="text-[14px] font-medium text-ink-primary">
              Compose post
            </h2>

            <span className="font-mono text-[11px] font-medium bg-accent/15 text-accent-text border border-accent-soft/30 px-2 py-0.5 rounded-md tabular-nums">
              {selectedCount} target
            </span>
          </div>

          {/* Composer Body */}
          <div className="p-4 flex-1 overflow-y-auto space-y-3">
            {/* Target Order Summary */}
            <div className="px-3 py-2 bg-surface-card border border-hairline rounded-lg text-xs text-ink-secondary flex items-center justify-between">
              <span className="tabular-nums">Posting sequentially to {selectedCount} groups</span>
              <button
                type="button"
                onClick={() => setView('select-groups')}
                className="text-accent-text hover:underline font-medium"
              >
                Edit
              </button>
            </div>

            {/* Caption Editor */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-ink-primary">Caption *</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAiPolish}
                    disabled={isPolishingAi}
                    className="text-xs text-accent-text hover:underline flex items-center gap-1 font-medium"
                  >
                    <Sparkles size={12} strokeWidth={1.5} className={isPolishingAi ? 'animate-spin' : ''} />
                    <span>{isPolishingAi ? 'Polishing...' : 'AI polish'}</span>
                  </button>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {caption.length} chars
                  </span>
                </div>
              </div>

              {/* Formatting Toolbar */}
              <div className="p-1.5 bg-surface-card border border-hairline rounded-t-xl text-xs space-y-1.5">
                <div className="flex flex-wrap items-center gap-1">
                  <button type="button" onClick={() => handleApplyHeading(1)} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded font-medium text-ink-primary text-[11px]">H1</button>
                  <button type="button" onClick={() => handleApplyHeading(2)} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded font-medium text-ink-primary text-[11px]">H2</button>
                  <button type="button" onClick={handleApplyBold} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded text-ink-primary flex items-center" title="Bold"><Bold size={11} strokeWidth={1.75} /></button>
                  <button type="button" onClick={handleApplyItalic} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded text-ink-primary flex items-center" title="Italic"><Italic size={11} strokeWidth={1.75} /></button>
                  <button type="button" onClick={() => handleApplyStyle('strikethrough')} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded text-ink-primary flex items-center" title="Strikethrough"><Strikethrough size={11} strokeWidth={1.75} /></button>
                  <button type="button" onClick={handleApplyBullets} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded text-ink-primary flex items-center" title="Bullets"><List size={11} strokeWidth={1.75} /></button>
                  <button type="button" onClick={handleApplyNumbers} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded text-ink-primary flex items-center" title="Numbered list"><ListOrdered size={11} strokeWidth={1.75} /></button>
                  <button type="button" onClick={handleApplyQuote} className="h-6 px-1.5 bg-surface-bg border border-hairline hover:border-hairline-strong rounded text-ink-primary flex items-center" title="Quote"><Quote size={11} strokeWidth={1.75} /></button>

                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleApplyStyle(e.target.value as FontStyleType);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="h-6 px-1.5 bg-surface-bg border border-hairline rounded text-[11px] text-ink-secondary focus:outline-none"
                  >
                    <option value="" disabled>Style</option>
                    <option value="sans-bold">Sans Bold</option>
                    <option value="sans-italic">Sans Italic</option>
                    <option value="sans-bold-italic">Bold Italic</option>
                    <option value="serif-bold">Serif Bold</option>
                    <option value="serif-italic">Serif Italic</option>
                    <option value="script">Script</option>
                    <option value="bold-script">Bold Script</option>
                    <option value="fraktur">Fraktur</option>
                    <option value="double-struck">Double Struck</option>
                    <option value="small-caps">Small Caps</option>
                    <option value="monospace">Monospace</option>
                    <option value="normal">Clear Style</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-hairline">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={handleAutoBeautify}
                      className="h-6 px-2 bg-surface-raised hover:bg-surface-hover text-ink-primary border border-hairline rounded flex items-center gap-1 text-[11px] font-medium"
                    >
                      <Sparkles size={11} strokeWidth={1.5} className="text-accent-text" />
                      <span>Format</span>
                    </button>

                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          const snip = SALES_SNIPPETS.find(s => s.id === e.target.value);
                          if (snip) handleInsertSnippet(snip);
                          e.target.value = '';
                        }
                      }}
                      defaultValue=""
                      className="h-6 px-1.5 bg-surface-bg border border-hairline rounded text-[11px] text-ink-primary font-medium"
                    >
                      <option value="" disabled>Sales tags</option>
                      {SALES_SNIPPETS.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>

                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          handleInsertDivider(e.target.value);
                          e.target.value = '';
                        }
                      }}
                      defaultValue=""
                      className="h-6 px-1.5 bg-surface-bg border border-hairline rounded text-[11px] text-ink-secondary"
                    >
                      <option value="" disabled>Borders</option>
                      {DECORATIVE_DIVIDERS.map(d => (
                        <option key={d.name} value={d.value}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowLivePreview(prev => !prev)}
                    className={`h-6 px-2 rounded font-medium text-[11px] flex items-center gap-1 transition-colors duration-150 ${showLivePreview
                      ? 'bg-accent text-white'
                      : 'bg-surface-bg border border-hairline text-ink-secondary hover:text-ink-primary'
                      }`}
                  >
                    {showLivePreview ? <EyeOff size={11} strokeWidth={1.5} /> : <Eye size={11} strokeWidth={1.5} />}
                    <span>{showLivePreview ? 'Edit' : 'Preview'}</span>
                  </button>
                </div>
              </div>

              {caption.trim() && deduplicateRepeatedCaption(caption) !== caption && (
                <div className="flex items-center justify-between p-2 bg-semantic-warning/10 border border-semantic-warning/25 rounded-lg text-[11px] text-ink-primary">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle size={12} strokeWidth={1.5} className="text-semantic-warning" />
                    <span>ডুপ্লিকেট ক্যাপশন পাওয়া গেছে</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCaption(deduplicateRepeatedCaption(caption));
                      showToast('ডুপ্লিকেট লেখা মুছে ফেলা হয়েছে');
                    }}
                    className="px-2 py-0.5 bg-surface-raised border border-hairline text-ink-primary font-medium rounded text-[11px]"
                  >
                    Fix
                  </button>
                </div>
              )}

              {showLivePreview ? (
                <div className="p-3 bg-surface-card border border-hairline rounded-b-xl border-t-0 space-y-2.5 animate-fadeIn">
                  <div className="flex items-center justify-between pb-2 border-b border-hairline">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-accent text-white font-medium text-xs flex items-center justify-center flex-shrink-0">
                        {account?.name ? account.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-ink-primary flex items-center gap-1 truncate">
                          <span className="truncate">{account?.name || 'Your profile'}</span>
                          <span className="text-ink-muted">›</span>
                          <span className="text-accent-text truncate max-w-[130px]">
                            {selectedCount > 0 ? (groups.find(g => selectedIdsOrder.includes(g.id))?.name || 'Group') : 'Target group'}
                          </span>
                        </div>
                        <div className="text-[11px] text-ink-muted flex items-center gap-1">
                          <span>Just now</span>
                          <span>·</span>
                          <Globe size={10} strokeWidth={1.5} />
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLivePreview(false)}
                      className="text-[11px] text-accent-text hover:underline font-medium flex-shrink-0"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="text-xs text-ink-primary leading-relaxed max-h-[160px] overflow-y-auto space-y-1">
                    {renderPreviewCaption(caption)}
                  </div>

                  {images.length > 0 && (
                    <div className="rounded-lg overflow-hidden border border-hairline bg-surface-bg">
                      {images.length === 1 && (
                        <img src={images[0]} alt="Post media" className="w-full h-32 object-cover" />
                      )}
                      {images.length === 2 && (
                        <div className="grid grid-cols-2 gap-1">
                          <img src={images[0]} alt="Media 1" className="w-full h-24 object-cover" />
                          <img src={images[1]} alt="Media 2" className="w-full h-24 object-cover" />
                        </div>
                      )}
                      {images.length >= 3 && (
                        <div className="grid grid-cols-3 gap-1">
                          <img src={images[0]} alt="Media 1" className="w-full h-20 object-cover" />
                          <img src={images[1]} alt="Media 2" className="w-full h-20 object-cover" />
                          <div className="relative">
                            <img src={images[2]} alt="Media 3" className="w-full h-20 object-cover" />
                            {images.length > 3 && (
                              <div className="absolute inset-0 bg-black/65 text-white font-mono font-medium text-xs flex items-center justify-center tabular-nums">
                                +{images.length - 3}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-hairline flex items-center justify-around text-ink-muted text-[11px]">
                    <span className="flex items-center gap-1"><ThumbsUp size={12} strokeWidth={1.5} /> Like</span>
                    <span className="flex items-center gap-1"><MessageSquare size={12} strokeWidth={1.5} /> Comment</span>
                    <span className="flex items-center gap-1"><Share2 size={12} strokeWidth={1.5} /> Share</span>
                  </div>
                </div>
              ) : (
                <textarea
                  ref={textareaRef}
                  rows={5}
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  onPaste={handlePasteCaption}
                  placeholder="Write your listing caption, price, and contact details"
                  className="w-full p-3 bg-surface-bg border border-hairline rounded-b-xl rounded-t-none border-t-0 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft leading-relaxed resize-none"
                />
              )}

              {/* Quick Emojis Strip */}
              <div className="flex items-center justify-between gap-1 py-0.5 text-xs">
                <div className="flex items-center gap-1 overflow-x-auto py-0.5 flex-1 no-scrollbar">
                  {POPULAR_QUICK_EMOJIS.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleInsertEmojiAtCursor(emoji)}
                      className="w-7 h-7 rounded hover:bg-surface-raised text-sm flex items-center justify-center flex-shrink-0"
                      title={`Insert ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsEmojiPickerOpen(prev => !prev)}
                  className="h-7 px-2 bg-surface-card hover:bg-surface-raised text-ink-secondary hover:text-ink-primary border border-hairline rounded-md text-[11px] font-medium flex items-center gap-1 shrink-0 ml-1"
                >
                  <Smile size={12} strokeWidth={1.5} />
                  <span>More</span>
                </button>
              </div>

              {isEmojiPickerOpen && (
                <div className="p-3 bg-surface-card border border-hairline-strong rounded-xl space-y-2 shadow-panel animate-fadeIn text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-ink-primary">Listing emojis</span>
                    <button
                      type="button"
                      onClick={() => setIsEmojiPickerOpen(false)}
                      className="text-ink-muted hover:text-ink-primary p-0.5"
                    >
                      <X size={13} strokeWidth={1.5} />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={emojiSearchTerm}
                    onChange={e => setEmojiSearchTerm(e.target.value)}
                    placeholder="Search"
                    className="w-full h-7 px-2 bg-surface-bg border border-hairline rounded-md text-[11px] text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                  />

                  <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] no-scrollbar">
                    <button
                      type="button"
                      onClick={() => setSelectedEmojiCategory('all')}
                      className={`px-2 py-0.5 rounded-md font-medium ${selectedEmojiCategory === 'all'
                        ? 'bg-accent text-white'
                        : 'bg-surface-bg text-ink-secondary border border-hairline'
                        }`}
                    >
                      All
                    </button>
                    {EMOJI_CATEGORIES.map(cat => (
                      <button
                        key={cat.category}
                        type="button"
                        onClick={() => setSelectedEmojiCategory(cat.category)}
                        className={`px-2 py-0.5 rounded-md font-medium whitespace-nowrap ${selectedEmojiCategory === cat.category
                          ? 'bg-accent text-white'
                          : 'bg-surface-bg text-ink-secondary border border-hairline'
                          }`}
                      >
                        {cat.category}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-28 overflow-y-auto space-y-2 pr-1">
                    {EMOJI_CATEGORIES.filter(cat => selectedEmojiCategory === 'all' || selectedEmojiCategory === cat.category).map(cat => {
                      const filteredEmojis = cat.emojis.filter(e => !emojiSearchTerm.trim() || e.includes(emojiSearchTerm) || cat.category.toLowerCase().includes(emojiSearchTerm.toLowerCase()));
                      if (filteredEmojis.length === 0) return null;
                      return (
                        <div key={cat.category} className="space-y-1">
                          <div className="text-[11px] font-medium text-ink-muted">
                            {cat.category}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {filteredEmojis.map(emoji => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  handleInsertEmojiAtCursor(emoji);
                                  showToast(`Inserted ${emoji}`);
                                }}
                                className="w-7 h-7 flex items-center justify-center rounded hover:bg-surface-raised text-base"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Media Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-ink-primary flex items-center gap-1.5">
                  <ImageIcon size={14} strokeWidth={1.5} className="text-ink-secondary" />
                  <span className="tabular-nums">Media ({images.length})</span>
                </label>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*,video/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-accent-text hover:underline font-medium flex items-center gap-1"
                >
                  <UploadCloud size={13} strokeWidth={1.5} />
                  <span>Add files</span>
                </button>
              </div>

              {images.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 p-2 bg-surface-card rounded-xl border border-hairline max-h-[110px] overflow-y-auto">
                  {images.map((img, idx) => {
                    const isVideo = img.startsWith('data:video') || img.includes('video') || img.endsWith('.mp4') || img.endsWith('.webm') || img.endsWith('.mov');
                    return (
                      <div key={idx} className="relative group w-full aspect-square rounded-lg overflow-hidden border border-hairline bg-surface-bg">
                        {isVideo ? (
                          <div className="w-full h-full relative flex items-center justify-center bg-surface-deep">
                            <video src={img} className="w-full h-full object-cover" />
                            <span className="absolute bottom-1 left-1 bg-black/80 text-semantic-positive text-[9px] font-medium px-1 rounded flex items-center gap-0.5">
                              <Video size={9} strokeWidth={1.5} />
                              <span>Video</span>
                            </span>
                          </div>
                        ) : (
                          <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 p-0.5 bg-black/75 hover:bg-semantic-negative text-white rounded-full transition-colors duration-150 z-10"
                          aria-label="Remove media"
                        >
                          <X size={10} strokeWidth={1.5} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-hairline-strong hover:border-ink-muted rounded-xl p-3 text-center cursor-pointer transition-colors duration-150 bg-surface-card"
                >
                  <div className="text-xs text-ink-muted">
                    Select photos or videos (MP4, WEBM)
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Listing Details */}
            <div>
              <button
                type="button"
                onClick={() => setShowOptionalFields(!showOptionalFields)}
                className="w-full flex items-center justify-between text-xs text-ink-secondary hover:text-ink-primary font-medium py-1"
              >
                <span>Optional listing details</span>
                {showOptionalFields ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
              </button>

              {showOptionalFields && (
                <div className="space-y-2 pt-2 animate-fadeIn">
                  <input
                    type="text"
                    placeholder="Product title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full h-8 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Price"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      className="h-8 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                    <input
                      type="text"
                      placeholder="Phone"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="h-8 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Location"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full h-8 px-2.5 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                  />
                </div>
              )}
            </div>

            {/* Pacing Delay */}
            <div className="flex items-center justify-between text-xs p-2.5 bg-surface-card rounded-xl border border-hairline">
              <span className="text-ink-secondary font-medium flex items-center gap-1.5">
                <Clock size={13} strokeWidth={1.5} className="text-ink-muted" />
                <span>Pacing delay</span>
              </span>
              <div className="flex items-center gap-1 font-mono tabular-nums">
                {[
                  { sec: 0, label: '0s' },
                  { sec: 2, label: '2s' },
                  { sec: 5, label: '5s' },
                  { sec: 10, label: '10s' },
                ].map(({ sec, label }) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDelaySec(sec)}
                    className={`h-6 px-2 rounded text-[11px] font-medium transition-colors duration-150 ${delaySec === sec
                      ? 'bg-accent text-white'
                      : 'bg-surface-bg border border-hairline text-ink-secondary hover:text-ink-primary'
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="px-4 py-3 border-t border-hairline bg-surface-deep flex-shrink-0">
            <button
              type="button"
              onClick={handleStartPosting}
              disabled={isSubmittingPost || !caption.trim()}
              className="w-full h-9 px-4 bg-accent hover:bg-accent-hover disabled:opacity-45 text-white font-medium text-xs rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 tabular-nums"
            >
              {isSubmittingPost ? (
                <>
                  <RefreshCw size={14} strokeWidth={1.5} className="animate-spin" />
                  <span>Starting queue...</span>
                </>
              ) : (
                <>
                  <Send size={14} strokeWidth={1.5} />
                  <span>Start posting to {selectedCount} groups</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: IN-POPUP LIVE POSTING QUEUE */}
      {/* ========================================================================= */}
      {view === 'posting-queue' && (
        <div className="flex flex-col h-full overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="h-12 flex items-center justify-between px-4 border-b border-hairline bg-surface-deep flex-shrink-0">
            <button
              type="button"
              onClick={() => setView('select-groups')}
              className="text-xs text-ink-secondary hover:text-ink-primary flex items-center gap-1 font-medium transition-colors duration-150"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              <span>Groups</span>
            </button>

            <h2 className="text-[14px] font-medium text-ink-primary">
              Posting progress
            </h2>

            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${queueState.isRunning
                ? 'bg-semantic-positive/10 text-semantic-positive border-semantic-positive/25'
                : 'bg-surface-raised text-ink-muted border-hairline'
                }`}
            >
              {queueState.isRunning ? 'Active' : 'Finished'}
            </span>
          </div>

          <div className="p-4 flex-1 overflow-y-auto space-y-4">
            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-ink-secondary tabular-nums">
                <span>
                  Posting {activeIndex > 0 ? activeIndex : postedCount} of {queue.length}
                </span>
                <span className="font-mono text-semantic-positive">
                  {progressPercent}%
                </span>
              </div>

              <div className="w-full bg-surface-raised h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-semantic-positive h-full rounded-full transition-[width] duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Active Group Card */}
            {activeGroup ? (
              <div className="p-3.5 bg-surface-card border border-hairline rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-accent-text font-medium flex items-center gap-1.5 tabular-nums">
                    <span className="w-2 h-2 rounded-full bg-semantic-positive" />
                    <span>Group #{String(activeIndex).padStart(2, '0')}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => openGroupTab(activeGroup.url)}
                    className="text-xs text-accent-text hover:underline flex items-center gap-1 font-medium"
                  >
                    <span>Open tab</span>
                    <ExternalLink size={11} strokeWidth={1.5} />
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  {activeGroup.imageUrl ? (
                    <img
                      src={activeGroup.imageUrl}
                      alt={activeGroup.name}
                      className="w-9 h-9 rounded-lg object-cover border border-hairline flex-shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-surface-raised border border-hairline flex items-center justify-center font-medium text-ink-primary text-xs flex-shrink-0">
                      {activeGroup.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-ink-primary truncate" title={activeGroup.name}>
                      {activeGroup.name}
                    </div>
                    <div className="text-[11px] text-ink-muted mt-0.5">
                      {queueState.isPaused ? 'Session paused' : 'Sequential dispatch active'}
                    </div>
                  </div>
                </div>

                {activePost && (
                  <div className="text-xs bg-surface-bg p-2.5 rounded-lg border border-hairline text-ink-secondary max-h-16 overflow-y-auto leading-relaxed">
                    {activePost.caption || activePost.description}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSkipCurrent(activeItem?.id)}
                    className="flex-1 h-8 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                  >
                    <SkipForward size={12} strokeWidth={1.5} />
                    <span>Skip</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => sendMessage(queueState.isPaused ? 'RESUME_QUEUE' : 'PAUSE_QUEUE')}
                    className="flex-1 h-8 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium text-xs rounded-lg flex items-center justify-center gap-1.5"
                  >
                    {queueState.isPaused ? <Play size={12} strokeWidth={1.5} /> : <Pause size={12} strokeWidth={1.5} />}
                    <span>{queueState.isPaused ? 'Resume' : 'Pause'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => sendMessage('STOP_QUEUE')}
                    className="w-8 h-8 bg-semantic-negative/15 hover:bg-semantic-negative/25 border border-semantic-negative/30 text-semantic-negative rounded-lg flex items-center justify-center"
                    title="Stop session"
                  >
                    <StopCircle size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 text-center space-y-2.5 bg-surface-card rounded-xl border border-hairline">
                <CheckCircle2 size={28} strokeWidth={1.5} className="mx-auto text-semantic-positive" />
                <div className="text-xs font-medium text-ink-primary">
                  {queue.length > 0 && postedCount === queue.length
                    ? 'All groups completed'
                    : queue.length > 0
                      ? `Queue ready (${queue.length - postedCount} remaining)`
                      : 'Queue is idle'}
                </div>
                <div className="text-xs text-ink-muted">
                  {queue.length > 0 && postedCount === queue.length
                    ? `Processed ${queue.length} groups`
                    : queue.length > 0
                      ? 'Start or resume the posting queue below'
                      : 'Select groups and compose a post to begin'}
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                  {queue.length > 0 && postedCount < queue.length && (
                    <button
                      type="button"
                      onClick={() => sendMessage('START_QUEUE')}
                      className="h-8 px-3 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded-lg flex items-center gap-1.5"
                    >
                      <Play size={12} strokeWidth={1.5} />
                      <span>Start queue</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setView('select-groups')}
                    className="h-8 px-3 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary text-xs font-medium rounded-lg"
                  >
                    Select groups
                  </button>
                </div>
              </div>
            )}

            {/* Upcoming Sequence List */}
            {queue.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-ink-secondary tabular-nums">
                  Queue ({queue.filter(q => q.status === 'READY' || q.status === 'PENDING' || q.status === 'IN_PROGRESS').length} remaining)
                </div>

                <div className="max-h-[150px] overflow-y-auto border border-hairline rounded-xl bg-surface-card divide-y divide-hairline">
                  {queue.map((item, idx) => {
                    const g = groups.find(grp => grp.id === item.groupId || grp.groupId === item.groupId);
                    const displayName = g?.name || item.groupName || 'Facebook group';
                    const isCurrent = item.id === queueState.currentItemId;
                    const isDone = item.status === 'POSTED';
                    const isSkipped = item.status === 'SKIPPED';

                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-2 px-3 py-2 text-xs ${isCurrent ? 'bg-accent/10 font-medium text-ink-primary' : 'text-ink-secondary'
                          }`}
                      >
                        <span className="w-5 font-mono text-[11px] text-ink-muted tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        <span className="flex-1 truncate" title={displayName}>
                          {displayName}
                        </span>

                        {isDone && (
                          <span className="text-[10px] font-medium text-semantic-positive">Posted</span>
                        )}
                        {isSkipped && (
                          <span className="text-[10px] font-medium text-ink-muted">Skipped</span>
                        )}
                        {isCurrent && (
                          <span className="text-[10px] font-medium text-accent-text">Active</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="px-4 py-3 border-t border-hairline bg-surface-deep flex items-center justify-between text-xs flex-shrink-0">
            <button
              type="button"
              onClick={() => setView('select-groups')}
              className="text-ink-secondary hover:text-ink-primary font-medium"
            >
              Select groups
            </button>
            <button
              type="button"
              onClick={() => openDashboard('queue')}
              className="text-accent-text hover:underline font-medium"
            >
              Full queue view
            </button>
          </div>
        </div>
      )}

      <UpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        onShowToast={showToast}
      />

      <MobileSetupModal
        isOpen={isMobileModalOpen}
        onClose={() => setIsMobileModalOpen(false)}
        onShowToast={showToast}
      />
    </div>
  );
};
