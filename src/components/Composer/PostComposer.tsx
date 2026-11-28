import React, { useState, useEffect, useRef } from 'react';
import { Post, PostTemplate } from '../../types/post';
import { Group } from '../../types/group';
import { AppSettings } from '../../types/settings';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import {
  Save,
  Plus,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Eye,
  Copy,
  Sparkles,
  ArrowRight,
  UploadCloud,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Users,
  Smile,
  Search,
  Shuffle,
  Layout,
  Bold,
  Italic,
  Strikethrough,
  Underline,
  ListOrdered,
  Quote,
  AlertTriangle,
  ThumbsUp,
  MessageSquare,
  Share2,
  Globe,
} from 'lucide-react';
import { generateId, copyToClipboard } from '../../utils/helpers';
import { formatPostWithTemplate } from '../../services/template/template-engine';
import {
  applyTextStyle,
  applyBold,
  applyItalic,
  applyCustomList,
  applyHeading,
  applyBlockquote,
  autoBeautifyCaption,
  htmlToStyledText,
  resolveSpintax,
  deduplicateRepeatedCaption,
  FontStyleType,
  ListStyleType,
  DECORATIVE_DIVIDERS,
  EMOJI_CATEGORIES,
  POPULAR_QUICK_EMOJIS,
  SALES_SNIPPETS,
  CAPTION_PRESETS,
  CaptionPreset,
  SalesSnippet,
} from '../../utils/text-styler';
import { aiService } from '../../services/ai/ai-service';
import { useToast } from '../common/Toast';
import { TabType } from '../layout/Sidebar';
import { SelectGroupsModal } from '../Groups/SelectGroupsModal';

interface PostComposerProps {
  posts: Post[];
  templates: PostTemplate[];
  groups: Group[];
  selectedGroupIds: string[];
  activePostId?: string;
  settings?: AppSettings;
  onSavePost: (post: Post) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  onSaveGroups?: (groups: Group[]) => Promise<void>;
  onCreateQueue: (groupIds: string[], postId: string) => Promise<void>;
  onNavigateTab: (tab: TabType) => void;
}

export const PostComposer: React.FC<PostComposerProps> = ({
  posts,
  templates,
  groups,
  selectedGroupIds,
  activePostId,
  onSavePost,
  onSaveGroups,
  onCreateQueue,
  onNavigateTab,
}) => {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [selectedPostId, setSelectedPostId] = useState<string>(
    activePostId || (posts.length > 0 ? posts[0].id : '')
  );

  const [caption, setCaption] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const [showOptionalFields, setShowOptionalFields] = useState(false);
  const [title, setTitle] = useState('');
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [callToAction, setCallToAction] = useState('');
  const [templateId, setTemplateId] = useState<string>('');

  const [isSelectGroupsModalOpen, setIsSelectGroupsModalOpen] = useState(false);
  const [localSelectedIds, setLocalSelectedIds] = useState<string[]>(selectedGroupIds);

  useEffect(() => {
    setLocalSelectedIds(selectedGroupIds);
  }, [selectedGroupIds]);

  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiProductDetails, setAiProductDetails] = useState('');
  const [aiStyle, setAiStyle] = useState<'Sales' | 'Marketplace' | 'Friendly' | 'Professional' | 'Short'>('Sales');
  const [aiLanguage, setAiLanguage] = useState<'Bangla' | 'Banglish' | 'English'>('Bangla');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const [isPresetsModalOpen, setIsPresetsModalOpen] = useState(false);
  const [isEmojisModalOpen, setIsEmojisModalOpen] = useState(false);
  const [activeEmojiTab, setActiveEmojiTab] = useState<number>(0);

  const [isFindReplaceOpen, setIsFindReplaceOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');

  const [isSpintaxModalOpen, setIsSpintaxModalOpen] = useState(false);
  const [spintaxOptionsInput, setSpintaxOptionsInput] = useState('অফার ১ | সেরা ডিল | ধামাকা মূল্য');
  const [spintaxPreviewActive, setSpintaxPreviewActive] = useState(false);
  const [spintaxSeed, setSpintaxSeed] = useState(0);

  useEffect(() => {
    if (!selectedPostId) {
      handleNewPost();
      return;
    }
    const current = posts.find(p => p.id === selectedPostId);
    if (current) {
      setTitle(current.title || '');
      setProductName(current.productName || '');
      setPrice(current.price || '');
      setLocation(current.location || '');
      setContactInfo(current.contactInfo || '');
      setCallToAction(current.callToAction || '');
      setCaption(current.caption || current.description || '');
      setTemplateId(current.templateId || '');
      setImages(current.images || []);
      if (current.price || current.location || current.contactInfo) {
        setShowOptionalFields(true);
      }
    }
  }, [selectedPostId, posts]);

  const handleNewPost = () => {
    setSelectedPostId('');
    setTitle('New product post');
    setProductName('');
    setPrice('');
    setLocation('');
    setContactInfo('');
    setCallToAction('Inbox for details');
    setCaption('');
    setTemplateId('');
    setImages([]);
    setShowOptionalFields(false);
  };

  const processFiles = (files: FileList | File[]) => {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        toast.warning(`Skipped unsupported file: ${file.name}`);
        return;
      }
      const reader = new FileReader();
      reader.onload = event => {
        const result = event.target?.result as string;
        if (result) {
          setImages(prev => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveMedia = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleMoveMedia = (index: number, direction: 'LEFT' | 'RIGHT') => {
    const targetIndex = direction === 'LEFT' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    setImages(prev => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const handleGenerateAi = async () => {
    setIsGeneratingAi(true);
    try {
      const promptText = aiProductDetails.trim() || productName || title || caption;
      if (!promptText) {
        toast.warning('Enter product details or keywords first');
        setIsGeneratingAi(false);
        return;
      }

      const aiResult = await aiService.generateCaption({
        productName: promptText,
        price,
        style: aiStyle,
        language: aiLanguage,
        targetAudience: 'Facebook Community Members',
      });

      if (aiResult.success) {
        setCaption(aiResult.content);
        setIsAiModalOpen(false);
        toast.success('AI caption inserted');
      } else {
        toast.error(aiResult.error || 'AI caption generation failed');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI generation error';
      toast.error(msg);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const previewPost: Post = {
    id: selectedPostId || 'preview',
    title: title.trim() || 'Untitled post',
    productName: productName.trim() || title.trim(),
    price: price.trim(),
    description: caption.trim(),
    caption: caption.trim(),
    location: location.trim(),
    contactInfo: contactInfo.trim(),
    callToAction: callToAction.trim(),
    images,
    templateId,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const activeTemplate = templateId ? templates.find(t => t.id === templateId) : undefined;
  const baseFormatted = activeTemplate
    ? formatPostWithTemplate(previewPost, activeTemplate.content)
    : (caption || formatPostWithTemplate(previewPost));
  const formattedPost = spintaxPreviewActive
    ? resolveSpintax(baseFormatted)
    : baseFormatted;

  // Keep spintaxSeed referenced so clicking "Test spintax" re-evaluates
  void spintaxSeed;

  const handleInsertTextAtCursor = (textToInsert: string, selectLength?: number) => {
    const el = textareaRef.current;
    if (!el) {
      setCaption(prev => prev + textToInsert);
      return;
    }
    const start = el.selectionStart ?? caption.length;
    const end = el.selectionEnd ?? caption.length;
    const nextCaption = caption.substring(0, start) + textToInsert + caption.substring(end);
    setCaption(nextCaption);

    setTimeout(() => {
      el.focus();
      if (typeof selectLength === 'number') {
        el.setSelectionRange(start, start + selectLength);
      } else {
        const newPos = start + textToInsert.length;
        el.setSelectionRange(newPos, newPos);
      }
    }, 0);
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
      toast.success(`Applied ${style}`);
    } else {
      if (!caption.trim()) {
        toast.warning('Enter or select text first');
        return;
      }
      setCaption(applyTextStyle(caption, style));
      toast.success(`Applied ${style}`);
    }
  };

  const handleApplyBoldAction = () => {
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
    toast.success('Applied bold formatting');
  };

  const handleApplyItalicAction = () => {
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
    toast.success('Applied italic formatting');
  };

  const handleApplyCustomListAction = (style: ListStyleType) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const bulleted = applyCustomList(selected, style);
      const nextCaption = caption.substring(0, start) + bulleted + caption.substring(end);
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(start, start + bulleted.length);
      }, 0);
    } else {
      const before = caption.substring(0, start);
      const after = caption.substring(end);
      const prefix = applyCustomList('', style);
      const needNewline = before.length > 0 && !before.endsWith('\n');
      const insertStr = (needNewline ? '\n' : '') + prefix;
      const nextCaption = before + insertStr + after;
      setCaption(nextCaption);
      setTimeout(() => {
        el.focus();
        const newPos = start + insertStr.length;
        el.setSelectionRange(newPos, newPos);
      }, 0);
    }
  };

  const handleApplyHeadingAction = (level: 1 | 2) => {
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
      toast.success(level === 1 ? 'Applied H1' : 'Applied H2');
    }
  };

  const handleApplyBlockquoteAction = () => {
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

  const handleAutoBeautify = () => {
    if (!caption.trim()) {
      toast.warning('Enter or paste a caption first');
      return;
    }
    const beautified = autoBeautifyCaption(caption);
    setCaption(beautified);
    toast.success('Structured caption formatting applied');
  };

  const handleInsertEmoji = (emoji: string) => {
    handleInsertTextAtCursor(emoji + ' ');
  };

  const handleInsertSnippetAction = (snippet: SalesSnippet) => {
    let content = snippet.content;
    const prod = productName.trim() || title.trim() || 'প্রোডাক্ট';
    const pr = price.trim() || 'ইনবক্স করুন';
    const loc = location.trim() || 'ঢাকা, বাংলাদেশ';
    const contact = contactInfo.trim() || 'ইনবক্স করুন';

    content = content
      .replace(/\{product_name\}/g, prod)
      .replace(/\{price\}/g, pr)
      .replace(/\{location\}/g, loc)
      .replace(/\{contact_info\}/g, contact);

    const el = textareaRef.current;
    const start = el?.selectionStart ?? caption.length;
    const before = caption.substring(0, start);
    const needNewline = before.length > 0 && !before.endsWith('\n');
    handleInsertTextAtCursor((needNewline ? '\n' : '') + content + '\n');
    toast.success(`Inserted ${snippet.name}`);
  };

  const handleInsertDividerAction = (dividerValue: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? caption.length;
    const before = caption.substring(0, start);
    const needNewlineBefore = before.length > 0 && !before.endsWith('\n');
    handleInsertTextAtCursor((needNewlineBefore ? '\n' : '') + dividerValue + '\n');
    toast.success('Inserted divider');
  };

  const handleApplyPresetAction = (preset: CaptionPreset, mode: 'replace' | 'append') => {
    let tpl = preset.template;
    const prod = productName.trim() || title.trim() || 'SAMSUNG S20 5G';
    const pr = price.trim() || 'ইনবক্স';
    const loc = location.trim() || 'ঢাকা / বাংলাদেশ';
    const contact = contactInfo.trim() || '01XXXXXXXXX / ইনবক্স';

    tpl = tpl
      .replace(/\{product_name\}/g, prod)
      .replace(/\{price\}/g, pr)
      .replace(/\{location\}/g, loc)
      .replace(/\{contact_info\}/g, contact);

    if (mode === 'replace') {
      setCaption(tpl);
    } else {
      setCaption(prev => (prev.trim() ? prev + '\n\n' + tpl : tpl));
    }
    setIsPresetsModalOpen(false);
    toast.success(`Applied ${preset.name}`);
  };

  const handleFillTemplateToCaption = () => {
    if (!templateId) {
      toast.warning('Select a template first');
      return;
    }
    const tpl = templates.find(t => t.id === templateId);
    if (!tpl) return;

    const rendered = formatPostWithTemplate(previewPost, tpl.content);
    setCaption(rendered);
    toast.success(`Loaded "${tpl.name}" into editor`);
  };

  const handleFindReplaceAction = () => {
    if (!findQuery.trim()) {
      toast.warning('Enter text to find');
      return;
    }
    const escaped = findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    const matches = (caption.match(regex) || []).length;
    if (matches === 0) {
      toast.info(`No matches found for "${findQuery}"`);
      return;
    }
    setCaption(caption.replace(regex, replaceQuery));
    toast.success(`Replaced ${matches} occurrence(s)`);
  };

  const handleInsertSpintaxAction = (customPattern?: string) => {
    if (customPattern) {
      handleInsertTextAtCursor(customPattern);
      setIsSpintaxModalOpen(false);
      toast.success('Spintax pattern inserted');
      return;
    }

    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start !== end) {
      const selected = caption.substring(start, end);
      const spintax = `{${selected}|${selected} (বিকল্প ১)|${selected} (বিকল্প ২)}`;
      handleInsertTextAtCursor(spintax, spintax.length);
      toast.success('Wrapped selection in spintax');
    } else {
      setIsSpintaxModalOpen(true);
    }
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
        toast.success('Pasted with formatting preserved');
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
        toast.info('Removed duplicate text from paste');
      }
    }
  };

  const handleSaveCurrentPost = async (): Promise<Post> => {
    const now = Date.now();
    const cleanCaption = deduplicateRepeatedCaption(caption.trim());
    const postToSave: Post = {
      id: selectedPostId || generateId('post'),
      title: title.trim() || 'Untitled post',
      productName: productName.trim() || title.trim(),
      price: price.trim(),
      oldPrice: '',
      description: cleanCaption,
      caption: cleanCaption,
      features: '',
      location: location.trim(),
      deliveryInfo: '',
      contactInfo: contactInfo.trim(),
      callToAction: callToAction.trim(),
      images,
      templateId,
      createdAt: selectedPostId ? (posts.find(p => p.id === selectedPostId)?.createdAt || now) : now,
      updatedAt: now,
    };

    await onSavePost(postToSave);
    setSelectedPostId(postToSave.id);
    return postToSave;
  };

  const handleCreateQueueAction = async () => {
    if (!caption.trim() && images.length === 0) {
      toast.warning('Enter a caption or attach media first');
      return;
    }

    if (localSelectedIds.length === 0) {
      toast.warning('Select target groups first');
      setIsSelectGroupsModalOpen(true);
      return;
    }

    const savedPost = await handleSaveCurrentPost();
    await onCreateQueue(localSelectedIds, savedPost.id);
    toast.success(`Created ${localSelectedIds.length} queue items`);
    onNavigateTab('queue');
  };

  const charCount = caption.length;
  const wordCount = caption.trim() ? caption.trim().split(/\s+/).length : 0;
  const lineCount = caption ? caption.split('\n').length : 0;
  const spintaxCount = (caption.match(/\{[^{}]*\|[^{}]*\}/g) || []).length;
  const firstTargetGroup = groups.find(g => localSelectedIds.includes(g.id));

  return (
    <div className="space-y-6 pb-20">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-medium text-ink-primary">Post composer</h2>
          <p className="text-xs text-ink-secondary mt-0.5">
            ফন্ট, স্টাইল, বুলেট, সেলস ট্যাগ ও মিডিয়া দিয়ে ফেসবুক গ্রুপ পোস্ট তৈরি করুন
          </p>
        </div>

        <div className="flex items-center gap-2">
          {posts.length > 0 && (
            <select
              value={selectedPostId}
              onChange={e => setSelectedPostId(e.target.value)}
              className="h-8 px-3 bg-surface-card border border-hairline rounded-lg text-xs text-ink-primary focus:outline-none focus:border-accent-soft"
            >
              {posts.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title || 'Untitled post'}
                </option>
              ))}
            </select>
          )}

          <Button variant="outline" size="sm" icon={<Plus size={14} strokeWidth={1.5} />} onClick={handleNewPost}>
            New post
          </Button>

          <Button
            variant="secondary"
            size="sm"
            icon={<Save size={14} strokeWidth={1.5} />}
            onClick={async () => {
              await handleSaveCurrentPost();
              toast.success('Post saved');
            }}
          >
            Save draft
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Editor & Media */}
        <div className="lg:col-span-7 space-y-5">
          <Card bodyClassName="p-4">
            <label className="block text-xs font-medium text-ink-secondary mb-1.5">
              Campaign title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Samsung S20 5G listing"
              className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </Card>

          {/* Caption Editor Card */}
          <Card bodyClassName="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-ink-primary">Post caption</span>
              <Button
                variant="secondary"
                size="sm"
                icon={<Sparkles size={14} strokeWidth={1.5} className="text-accent-text" />}
                onClick={() => setIsAiModalOpen(true)}
              >
                Draft with AI
              </Button>
            </div>

            {/* Formatting Toolbar */}
            <div className="space-y-2 p-2.5 bg-surface-bg border border-hairline rounded-t-xl text-xs">
              {/* Row 1: Typography & Structure */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-hairline">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={handleAutoBeautify}
                    className="h-7 px-2.5 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-primary font-medium rounded-md flex items-center gap-1.5 transition-colors duration-150"
                    title="Auto-format title, bullets, and notes"
                  >
                    <Sparkles size={12} strokeWidth={1.5} className="text-accent-text" />
                    <span>Auto-format</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPresetsModalOpen(true)}
                    className="h-7 px-2.5 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-secondary hover:text-ink-primary font-medium rounded-md flex items-center gap-1.5 transition-colors duration-150"
                    title="Ready-made caption presets"
                  >
                    <Layout size={12} strokeWidth={1.5} />
                    <span>Presets</span>
                  </button>

                  <div className="h-4 w-px bg-hairline mx-1 hidden sm:block" />

                  <button
                    type="button"
                    onClick={() => handleApplyHeadingAction(1)}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary font-medium rounded-md"
                    title="Heading 1"
                  >
                    H1
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyHeadingAction(2)}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary font-medium rounded-md"
                    title="Heading 2"
                  >
                    H2
                  </button>

                  <button
                    type="button"
                    onClick={handleApplyBoldAction}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary rounded-md flex items-center gap-1"
                    title="Bold (**text**)"
                  >
                    <Bold size={12} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={handleApplyItalicAction}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary rounded-md flex items-center gap-1"
                    title="Italic (*text*)"
                  >
                    <Italic size={12} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyStyle('strikethrough')}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary rounded-md flex items-center gap-1"
                    title="Strikethrough"
                  >
                    <Strikethrough size={12} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyStyle('underline')}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary rounded-md hidden sm:flex items-center gap-1"
                    title="Underline"
                  >
                    <Underline size={12} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyCustomListAction('number')}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary rounded-md flex items-center gap-1"
                    title="Numbered list"
                  >
                    <ListOrdered size={12} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={handleApplyBlockquoteAction}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-primary rounded-md flex items-center gap-1"
                    title="Blockquote"
                  >
                    <Quote size={12} strokeWidth={1.75} />
                  </button>

                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleApplyStyle(e.target.value as FontStyleType);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="h-7 px-2 bg-surface-card border border-hairline rounded-md text-ink-secondary text-xs focus:outline-none focus:border-accent-soft cursor-pointer"
                    title="Unicode font styles"
                  >
                    <option value="" disabled>Font styles</option>
                    <option value="sans-italic">Sans italic</option>
                    <option value="sans-bold">Sans bold</option>
                    <option value="sans-bold-italic">Bold italic</option>
                    <option value="serif-italic">Serif italic</option>
                    <option value="serif-bold">Serif bold</option>
                    <option value="script">Script</option>
                    <option value="bold-script">Bold script</option>
                    <option value="fraktur">Fraktur</option>
                    <option value="double-struck">Double struck</option>
                    <option value="small-caps">Small caps</option>
                    <option value="monospace">Monospace</option>
                  </select>

                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleApplyStyle(e.target.value as FontStyleType);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="h-7 px-2 bg-surface-card border border-hairline rounded-md text-ink-secondary text-xs focus:outline-none focus:border-accent-soft cursor-pointer hidden md:block"
                    title="Letter case"
                  >
                    <option value="" disabled>Case</option>
                    <option value="uppercase">UPPERCASE</option>
                    <option value="lowercase">lowercase</option>
                    <option value="titlecase">Title Case</option>
                  </select>

                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleApplyCustomListAction(e.target.value as ListStyleType);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="h-7 px-2 bg-surface-card border border-hairline rounded-md text-ink-secondary text-xs focus:outline-none focus:border-accent-soft cursor-pointer"
                    title="Bullet styles"
                  >
                    <option value="" disabled>Bullets</option>
                    <option value="bullet">• Standard bullet</option>
                    <option value="check">✓ Checkmark</option>
                    <option value="arrow">➤ Arrow</option>
                    <option value="star">★ Star</option>
                    <option value="diamond">❖ Diamond</option>
                    <option value="number">1. Numbered</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyStyle('normal')}
                  className="h-7 px-2 text-xs text-ink-muted hover:text-ink-primary rounded-md hover:bg-surface-raised transition-colors duration-150"
                >
                  Clear style
                </button>
              </div>

              {/* Row 2: Sales snippets, Dividers, Spintax, Find/Replace */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        const snip = SALES_SNIPPETS.find(s => s.id === e.target.value);
                        if (snip) handleInsertSnippetAction(snip);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="h-7 px-2 bg-surface-card border border-hairline rounded-md text-ink-primary font-medium text-xs focus:outline-none focus:border-accent-soft cursor-pointer"
                  >
                    <option value="" disabled>Sales tags</option>
                    {SALES_SNIPPETS.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>

                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleInsertDividerAction(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="h-7 px-2 bg-surface-card border border-hairline rounded-md text-ink-secondary text-xs focus:outline-none focus:border-accent-soft cursor-pointer"
                  >
                    <option value="" disabled>Dividers</option>
                    {DECORATIVE_DIVIDERS.map(d => (
                      <option key={d.name} value={d.value}>{d.name}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleInsertSpintaxAction()}
                    className="h-7 px-2 bg-surface-card hover:bg-surface-raised border border-hairline text-ink-secondary hover:text-ink-primary rounded-md flex items-center gap-1 transition-colors duration-150"
                  >
                    <Shuffle size={12} strokeWidth={1.5} />
                    <span>Spintax</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFindReplaceOpen(prev => !prev)}
                    className={`h-7 px-2 border rounded-md flex items-center gap-1 transition-colors duration-150 ${
                      isFindReplaceOpen
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface-card hover:bg-surface-raised border-hairline text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    <Search size={12} strokeWidth={1.5} />
                    <span>Find & replace</span>
                  </button>
                </div>

                {templateId && (
                  <button
                    type="button"
                    onClick={handleFillTemplateToCaption}
                    className="text-xs text-accent-text hover:underline font-medium"
                  >
                    Fill template into editor
                  </button>
                )}
              </div>

              {/* Row 3: Quick Emojis */}
              <div className="flex items-center gap-1 pt-1 border-t border-hairline overflow-x-auto no-scrollbar">
                <span className="text-[11px] text-ink-muted mr-1 shrink-0">Insert:</span>
                <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                  {POPULAR_QUICK_EMOJIS.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleInsertEmoji(emoji)}
                      className="w-7 h-7 bg-surface-card hover:bg-surface-raised border border-hairline rounded text-sm flex items-center justify-center flex-shrink-0"
                      title={`Insert ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setIsEmojisModalOpen(true)}
                  className="h-7 px-2 bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-secondary hover:text-ink-primary font-medium rounded-md text-xs shrink-0 ml-1 flex items-center gap-1"
                >
                  <Smile size={12} strokeWidth={1.5} />
                  <span>All</span>
                </button>
              </div>

              {isFindReplaceOpen && (
                <div className="p-2.5 bg-surface-card border border-hairline rounded-lg space-y-2 mt-1 animate-fadeIn">
                  <div className="flex items-center justify-between text-xs text-ink-primary font-medium">
                    <span>Find and replace</span>
                    <button
                      type="button"
                      onClick={() => setIsFindReplaceOpen(false)}
                      className="text-ink-muted hover:text-ink-primary"
                    >
                      <X size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={findQuery}
                        onChange={e => setFindQuery(e.target.value)}
                        placeholder="Find"
                        className="w-full h-8 px-2.5 bg-surface-bg border border-hairline rounded-md text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={replaceQuery}
                        onChange={e => setReplaceQuery(e.target.value)}
                        placeholder="Replace with"
                        className="w-full h-8 px-2.5 bg-surface-bg border border-hairline rounded-md text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Button variant="primary" size="sm" onClick={handleFindReplaceAction} className="w-full">
                        Replace
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {caption.trim() && deduplicateRepeatedCaption(caption) !== caption && (
              <div className="flex items-center justify-between p-3 bg-semantic-warning/10 border border-semantic-warning/25 rounded-xl text-xs text-ink-primary">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} strokeWidth={1.5} className="text-semantic-warning flex-shrink-0" />
                  <span>Duplicate caption block detected</span>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCaption(deduplicateRepeatedCaption(caption));
                    toast.success('Removed duplicate block');
                  }}
                >
                  Fix now
                </Button>
              </div>
            )}

            <textarea
              ref={textareaRef}
              rows={11}
              value={caption}
              onChange={e => setCaption(e.target.value)}
              onPaste={handlePasteCaption}
              placeholder="Write or paste your listing caption, price, condition, and contact details"
              className="w-full px-4 py-3 bg-surface-bg border border-hairline rounded-b-xl rounded-t-none border-t-0 text-[13px] text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft font-sans leading-relaxed resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pt-2 border-t border-hairline tabular-nums">
              <div className="flex flex-wrap items-center gap-3">
                <span>Characters <span className="font-mono text-ink-secondary">{charCount}</span></span>
                <span>Words <span className="font-mono text-ink-secondary">{wordCount}</span></span>
                <span>Lines <span className="font-mono text-ink-secondary">{lineCount}</span></span>
                {spintaxCount > 0 && (
                  <Badge variant="info" size="sm" dot={false}>
                    {spintaxCount} spintax
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3">
                {caption.trim() && (
                  <button
                    type="button"
                    onClick={() => setCaption('')}
                    className="hover:text-semantic-negative transition-colors duration-150"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (await copyToClipboard(caption)) toast.success('Caption copied');
                  }}
                  className="hover:text-ink-primary flex items-center gap-1 font-medium"
                >
                  <Copy size={12} strokeWidth={1.5} />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          </Card>

          {/* Media Attachments */}
          <Card bodyClassName="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-ink-primary flex items-center gap-2">
                  <ImageIcon size={16} strokeWidth={1.5} className="text-ink-secondary" />
                  <span>Media attachments</span>
                  <span className="font-mono text-xs text-ink-muted tabular-nums">({images.length})</span>
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Attach product photos or videos and drag to reorder
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={<Plus size={14} strokeWidth={1.5} />}
                onClick={() => fileInputRef.current?.click()}
              >
                Add media
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors duration-150 ${
                isDragOver
                  ? 'border-accent-soft bg-accent/10'
                  : 'border-hairline-strong hover:border-ink-muted bg-surface-bg'
              }`}
            >
              <UploadCloud size={24} strokeWidth={1.5} className="mx-auto text-ink-muted mb-2" />
              <div className="text-xs font-medium text-ink-primary">
                Click to browse or drop images and videos
              </div>
              <div className="text-[11px] text-ink-muted mt-1">
                PNG, JPG, WEBP, MP4
              </div>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 pt-1">
                {images.map((mediaUrl, idx) => {
                  const isVid = mediaUrl.startsWith('data:video') || mediaUrl.includes('video') || mediaUrl.endsWith('.mp4') || mediaUrl.endsWith('.webm') || mediaUrl.endsWith('.mov');
                  return (
                    <div
                      key={idx}
                      className="relative group rounded-lg overflow-hidden border border-hairline bg-surface-bg aspect-square flex items-center justify-center"
                    >
                      {isVid ? (
                        <video src={mediaUrl} className="w-full h-full object-cover" />
                      ) : (
                        <img src={mediaUrl} alt={`Media ${idx + 1}`} className="w-full h-full object-cover" />
                      )}

                      <div className="absolute top-1.5 left-1.5 flex items-center gap-1 z-10">
                        <span className="bg-black/75 text-white font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {isVid && (
                          <span className="bg-black/75 text-semantic-positive text-[10px] font-medium px-1.5 py-0.5 rounded">
                            Video
                          </span>
                        )}
                      </div>

                      <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center gap-1.5 p-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); handleMoveMedia(idx, 'LEFT'); }}
                            className="p-1.5 rounded bg-surface-raised text-ink-primary hover:bg-accent"
                            title="Move left"
                          >
                            <ChevronLeft size={13} strokeWidth={1.5} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); handleRemoveMedia(idx); }}
                          className="p-1.5 rounded bg-semantic-negative text-white"
                          title="Remove"
                        >
                          <X size={13} strokeWidth={1.5} />
                        </button>
                        {idx < images.length - 1 && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); handleMoveMedia(idx, 'RIGHT'); }}
                            className="p-1.5 rounded bg-surface-raised text-ink-primary hover:bg-accent"
                            title="Move right"
                          >
                            <ChevronRight size={13} strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Optional Structured Fields */}
          <Card bodyClassName="p-4 space-y-3">
            <button
              type="button"
              onClick={() => setShowOptionalFields(prev => !prev)}
              className="w-full flex items-center justify-between text-xs font-medium text-ink-secondary hover:text-ink-primary"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={14} strokeWidth={1.5} className="text-ink-muted" />
                <span>Optional listing metadata (price, location, template)</span>
              </div>
              {showOptionalFields ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
            </button>

            {showOptionalFields && (
              <div className="pt-3 space-y-3 border-t border-hairline animate-fadeIn text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-ink-muted mb-1">Product name</label>
                    <input
                      type="text"
                      value={productName}
                      onChange={e => setProductName(e.target.value)}
                      placeholder="Hero Ranger 26T Cycle"
                      className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                  </div>
                  <div>
                    <label className="block text-ink-muted mb-1">Price</label>
                    <input
                      type="text"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      placeholder="৳৭,৫০০"
                      className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                  </div>
                  <div>
                    <label className="block text-ink-muted mb-1">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      placeholder="Dhaka"
                      className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                  </div>
                  <div>
                    <label className="block text-ink-muted mb-1">Contact / inbox</label>
                    <input
                      type="text"
                      value={contactInfo}
                      onChange={e => setContactInfo(e.target.value)}
                      placeholder="Inbox or 017XXXXXXXX"
                      className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-ink-muted mb-1">Call to action</label>
                  <input
                    type="text"
                    value={callToAction}
                    onChange={e => setCallToAction(e.target.value)}
                    placeholder="Inbox for order details"
                    className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
                  />
                </div>

                {templates.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-ink-muted">Template</label>
                      <button
                        type="button"
                        onClick={handleFillTemplateToCaption}
                        className="text-accent-text hover:underline font-medium"
                      >
                        Load into editor
                      </button>
                    </div>
                    <select
                      value={templateId}
                      onChange={e => setTemplateId(e.target.value)}
                      className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary focus:outline-none focus:border-accent-soft"
                    >
                      <option value="">None (raw caption)</option>
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Authentic Facebook Group Post Preview & Queue Dispatch */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <Card
            title={
              <span className="flex items-center gap-2">
                <Eye size={15} strokeWidth={1.5} className="text-ink-secondary" />
                <span>Facebook group preview</span>
              </span>
            }
            headerAction={
              <div className="flex items-center gap-2">
                {spintaxCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSpintaxPreviewActive(true);
                      setSpintaxSeed(prev => prev + 1);
                      toast.info('Shuffled spintax variation');
                    }}
                    className="text-xs text-semantic-warning hover:underline flex items-center gap-1 font-medium"
                  >
                    <Shuffle size={12} strokeWidth={1.5} />
                    <span>Shuffle</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (await copyToClipboard(formattedPost)) toast.success('Preview copied');
                  }}
                  className="text-xs text-accent-text hover:underline flex items-center gap-1 font-medium"
                >
                  <Copy size={12} strokeWidth={1.5} />
                  <span>Copy</span>
                </button>
              </div>
            }
          >
            <div className="space-y-4">
              {/* Simulated Facebook Post Card */}
              <div className="rounded-xl bg-surface-bg border border-hairline overflow-hidden">
                <div className="p-3.5 border-b border-hairline flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-accent text-white text-xs font-medium flex items-center justify-center flex-shrink-0">
                    FB
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-ink-primary flex items-center gap-1.5 truncate">
                      <span>Your profile</span>
                      <span className="text-ink-muted">›</span>
                      <span className="text-accent-text truncate">
                        {firstTargetGroup?.name || 'Target Facebook group'}
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-muted flex items-center gap-1 mt-0.5">
                      <span>Just now</span>
                      <span>·</span>
                      <Globe size={10} strokeWidth={1.5} />
                      <span>Group post</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 text-xs text-ink-primary whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                  {formattedPost.trim() ? (
                    formattedPost
                  ) : (
                    <span className="text-ink-muted">
                      Your formatted caption will appear here as it will look inside the Facebook group
                    </span>
                  )}
                </div>

                {images.length > 0 && (
                  <div className="border-t border-hairline bg-surface-deep relative aspect-video flex items-center justify-center overflow-hidden">
                    {images[0].startsWith('data:video') ? (
                      <video src={images[0]} controls className="w-full h-full object-cover" />
                    ) : (
                      <img src={images[0]} alt="Listing media preview" className="w-full h-full object-cover" />
                    )}
                    {images.length > 1 && (
                      <span className="absolute bottom-2 right-2 bg-black/80 text-white font-mono text-[11px] px-2 py-0.5 rounded tabular-nums">
                        +{images.length - 1} more
                      </span>
                    )}
                  </div>
                )}

                <div className="px-3.5 py-2 border-t border-hairline flex items-center justify-around text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5"><ThumbsUp size={12} strokeWidth={1.5} /> Like</span>
                  <span className="inline-flex items-center gap-1.5"><MessageSquare size={12} strokeWidth={1.5} /> Comment</span>
                  <span className="inline-flex items-center gap-1.5"><Share2 size={12} strokeWidth={1.5} /> Share</span>
                </div>
              </div>

              {/* Target Groups Selector */}
              <div className="p-3.5 rounded-xl bg-surface-bg border border-hairline space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary font-medium">Target groups</span>
                  <span className="font-mono text-accent-text font-medium tabular-nums">
                    {localSelectedIds.length} selected
                  </span>
                </div>

                {localSelectedIds.length === 0 ? (
                  <div className="text-xs text-semantic-warning">
                    No groups selected yet
                  </div>
                ) : (
                  <div className="text-xs text-ink-muted truncate">
                    {groups.filter(g => localSelectedIds.includes(g.id)).map(g => g.name).slice(0, 2).join(', ')}
                    {localSelectedIds.length > 2 && ` +${localSelectedIds.length - 2} more`}
                  </div>
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Users size={14} strokeWidth={1.5} />}
                  onClick={() => setIsSelectGroupsModalOpen(true)}
                  className="w-full"
                >
                  {localSelectedIds.length > 0
                    ? `Change target groups (${localSelectedIds.length})`
                    : 'Select target groups'}
                </Button>
              </div>

              {/* Create Queue Primary CTA */}
              <div className="space-y-2">
                <Button
                  variant="accent"
                  size="lg"
                  icon={<ArrowRight size={16} strokeWidth={1.5} />}
                  onClick={handleCreateQueueAction}
                  disabled={localSelectedIds.length === 0 || (!caption.trim() && images.length === 0)}
                  className="w-full"
                >
                  Create posting queue ({localSelectedIds.length})
                </Button>
                <p className="text-center text-[11px] text-ink-muted">
                  Opens each selected group sequentially for manual review
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Presets Modal */}
      <Modal
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        title="Caption layout presets"
        description="Structured marketplace layouts with your product metadata filled in"
      >
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          {CAPTION_PRESETS.map(preset => (
            <div
              key={preset.id}
              className="p-4 bg-surface-bg border border-hairline rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-ink-primary flex items-center gap-2">
                    <span>{preset.name}</span>
                    <Badge variant="default" size="sm" dot={false}>{preset.categoryName}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">{preset.description}</p>
                </div>
              </div>

              <div className="p-3 bg-surface-card rounded-lg text-[11px] text-ink-secondary font-mono whitespace-pre-wrap max-h-36 overflow-y-auto border border-hairline leading-relaxed">
                {preset.template
                  .replace(/\{product_name\}/g, productName.trim() || title.trim() || 'Samsung S20 5G')
                  .replace(/\{price\}/g, price.trim() || '28,500 ৳')
                  .replace(/\{location\}/g, location.trim() || 'Dhaka')
                  .replace(/\{contact_info\}/g, contactInfo.trim() || '01XXXXXXXXX / Inbox')}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-hairline">
                <Button variant="outline" size="sm" onClick={() => handleApplyPresetAction(preset, 'append')}>
                  Append
                </Button>
                <Button variant="primary" size="sm" onClick={() => handleApplyPresetAction(preset, 'replace')}>
                  Use layout
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Emoji Catalog Modal */}
      <Modal
        isOpen={isEmojisModalOpen}
        onClose={() => setIsEmojisModalOpen(false)}
        title="Listing emojis"
        description="Click an emoji to insert it into your Facebook caption"
      >
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {EMOJI_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => setActiveEmojiTab(idx)}
                className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                  activeEmojiTab === idx
                    ? 'bg-accent text-white'
                    : 'bg-surface-bg hover:bg-surface-raised text-ink-secondary border border-hairline'
                }`}
              >
                {cat.category}
              </button>
            ))}
          </div>

          <div className="p-3 bg-surface-bg border border-hairline rounded-xl">
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {EMOJI_CATEGORIES[activeEmojiTab].emojis.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    handleInsertEmoji(emoji);
                    toast.success(`Inserted ${emoji}`);
                  }}
                  className="h-10 bg-surface-card hover:bg-surface-raised border border-hairline rounded-lg text-lg flex items-center justify-center transition-colors duration-150"
                  title={`Insert ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Spintax Helper Modal */}
      <Modal
        isOpen={isSpintaxModalOpen}
        onClose={() => setIsSpintaxModalOpen(false)}
        title="Spintax generator"
        description="Rotate phrases across groups using {option1|option2} syntax"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-ink-secondary mb-1">
              Options (separated by |)
            </label>
            <input
              type="text"
              value={spintaxOptionsInput}
              onChange={e => setSpintaxOptionsInput(e.target.value)}
              placeholder="অফার ১ | সেরা ডিল | স্পেশাল মূল্য"
              className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="space-y-2">
            <span className="text-ink-muted">Common presets</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                '{হ্যালো বন্ধুরা|আসসালামু আলাইকুম|নমস্কার বন্ধুরা}',
                '{১০০% অরিজিনাল|একদম জেনুইন|প্রিমিয়াম কোয়ালিটি}',
                '{দ্রুত ইনবক্স করুন|লিমিটেড স্টক|অফার শেষ হওয়ার আগেই নিন}',
                '{হোম ডেলিভারি সুবিধা|ক্যাশ অন ডেলিভারি সারা দেশে}',
              ].map((pattern, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleInsertSpintaxAction(pattern)}
                  className="px-2.5 py-1.5 bg-surface-bg hover:bg-surface-raised border border-hairline text-ink-secondary hover:text-ink-primary rounded-lg text-left"
                >
                  {pattern}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsSpintaxModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const parts = spintaxOptionsInput.split('|').map(p => p.trim()).filter(Boolean);
                if (parts.length < 2) {
                  toast.warning('Enter at least 2 options separated by |');
                  return;
                }
                handleInsertSpintaxAction(`{${parts.join('|')}}`);
              }}
            >
              Insert spintax
            </Button>
          </div>
        </div>
      </Modal>

      {/* AI Generation Modal */}
      <Modal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        title="Draft caption with AI"
        description="Generate a marketplace caption in Bangla, Banglish, or English"
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-ink-secondary mb-1">
              Product details
            </label>
            <textarea
              rows={3}
              value={aiProductDetails}
              onChange={e => setAiProductDetails(e.target.value)}
              placeholder="Hero Ranger bicycle, used 3 months, Shimano gears"
              className="w-full p-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-ink-secondary mb-1">Language</label>
              <select
                value={aiLanguage}
                onChange={e => setAiLanguage(e.target.value as any)}
                className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary focus:outline-none focus:border-accent-soft"
              >
                <option value="Bangla">Bangla (বাংলা)</option>
                <option value="Banglish">Banglish</option>
                <option value="English">English</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-ink-secondary mb-1">Style</label>
              <select
                value={aiStyle}
                onChange={e => setAiStyle(e.target.value as any)}
                className="w-full h-9 px-3 bg-surface-bg border border-hairline rounded-lg text-ink-primary focus:outline-none focus:border-accent-soft"
              >
                <option value="Sales">Sales</option>
                <option value="Marketplace">Marketplace</option>
                <option value="Friendly">Friendly</option>
                <option value="Professional">Professional</option>
                <option value="Short">Short</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" onClick={() => setIsAiModalOpen(false)}>Cancel</Button>
            <Button
              variant="accent"
              size="sm"
              isLoading={isGeneratingAi}
              icon={<Sparkles size={14} strokeWidth={1.5} />}
              onClick={handleGenerateAi}
            >
              Generate and insert
            </Button>
          </div>
        </div>
      </Modal>

      <SelectGroupsModal
        isOpen={isSelectGroupsModalOpen}
        onClose={() => setIsSelectGroupsModalOpen(false)}
        groups={groups}
        selectedGroupIds={localSelectedIds}
        onConfirm={(selectedGroups) => {
          const ids = selectedGroups.map(g => g.id);
          setLocalSelectedIds(ids);
          toast.success(`Selected ${ids.length} groups`);
        }}
        onSaveGroups={onSaveGroups}
      />
    </div>
  );
};
