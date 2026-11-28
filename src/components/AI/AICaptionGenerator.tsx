import React, { useState } from 'react';
import { AILanguage, AIPromptContext, AIStyle, AIOperation } from '../../types/ai';
import { AppSettings } from '../../types/settings';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Sparkles,
  RefreshCw,
  Minimize2,
  Maximize2,
  Briefcase,
  Smile,
  Languages,
  Copy,
  Check,
  ArrowRight,
  Settings as SettingsIcon,
  AlertCircle,
} from 'lucide-react';
import { aiService } from '../../services/ai/ai-service';
import { copyToClipboard } from '../../utils/helpers';
import { useToast } from '../common/Toast';
import { TabType } from '../layout/Sidebar';

interface AICaptionGeneratorProps {
  settings: AppSettings;
  onApplyCaptionToPost?: (caption: string) => void;
  onNavigateTab: (tab: TabType) => void;
}

export const AICaptionGenerator: React.FC<AICaptionGeneratorProps> = ({
  settings,
  onApplyCaptionToPost,
  onNavigateTab,
}) => {
  const toast = useToast();

  const [productName, setProductName] = useState('Yamaha FZS V3 (Matte Black)');
  const [productDetails, setProductDetails] = useState('First owner, 14,000 km driven, digital number plate, smart card available, no accident history.');
  const [price, setPrice] = useState('2,15,000 BDT');
  const [condition, setCondition] = useState('Pre-owned');
  const [location, setLocation] = useState('Mirpur, Dhaka');
  const [targetAudience, setTargetAudience] = useState('Local commuters');
  const [language, setLanguage] = useState<AILanguage>(settings.ai.defaultLanguage || 'Bangla');
  const [style, setStyle] = useState<AIStyle>(settings.ai.defaultStyle || 'Marketplace');

  const [generatedCaption, setGeneratedCaption] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastDurationMs, setLastDurationMs] = useState<number | undefined>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const isConfigured = Boolean(settings.ai.apiKey) || settings.ai.provider === 'custom';

  const handleGenerate = async (operation: AIOperation = 'generate', targetLang?: AILanguage) => {
    if (!productName.trim()) {
      toast.error('Product name is required');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const context: AIPromptContext = {
      productName: productName.trim(),
      productDetails: productDetails.trim(),
      price: price.trim(),
      condition: condition.trim(),
      location: location.trim(),
      targetAudience: targetAudience.trim(),
      language,
      style,
      currentCaption: generatedCaption,
      targetLanguage: targetLang,
    };

    try {
      const result = operation === 'generate'
        ? await aiService.generateCaption(context)
        : await aiService.transformCaption(operation, generatedCaption, context);

      if (result.success && result.content) {
        setGeneratedCaption(result.content);
        setLastDurationMs(result.durationMs);
        toast.success(`Caption ready (${result.durationMs}ms)`);
      } else {
        const err = result.error || 'Failed to generate caption';
        setErrorMessage(err);
        toast.error(err);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedCaption) return;
    const ok = await copyToClipboard(generatedCaption);
    if (ok) {
      setCopied(true);
      toast.success('Caption copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleApplyToComposer = () => {
    if (!generatedCaption) return;
    if (onApplyCaptionToPost) {
      onApplyCaptionToPost(generatedCaption);
      toast.success('Caption applied to post');
    }
    onNavigateTab('composer');
  };

  return (
    <div className="space-y-6">
      <Card bodyClassName="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-surface-raised border border-hairline text-ink-secondary flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-ink-primary">AI caption generator</span>
                <Badge variant="info" size="sm" dot={false}>
                  {settings.ai.provider} · {settings.ai.model}
                </Badge>
              </div>
              <p className="text-xs font-mono text-ink-muted truncate mt-0.5">
                {settings.ai.endpoint}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            icon={<SettingsIcon size={14} strokeWidth={1.5} />}
            onClick={() => onNavigateTab('settings')}
          >
            Configure API
          </Button>
        </div>
      </Card>

      {!isConfigured && (
        <div className="p-4 bg-semantic-warning/10 border border-semantic-warning/25 rounded-xl text-ink-primary text-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={16} strokeWidth={1.5} className="text-semantic-warning flex-shrink-0" />
            <span>
              Your <strong className="font-medium">{settings.ai.provider.toUpperCase()}</strong> API key is not configured. Add a key in Settings to generate captions.
            </span>
          </div>
          <Button size="sm" variant="primary" onClick={() => onNavigateTab('settings')}>
            Open settings
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <Card title="Product details" subtitle="Parameters used to draft the listing caption">
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-ink-secondary font-medium mb-1">Product name *</label>
                <input
                  type="text"
                  required
                  placeholder="Yamaha FZS V3 FI ABS"
                  value={productName}
                  onChange={e => setProductName(e.target.value)}
                  className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Price</label>
                  <input
                    type="text"
                    placeholder="2,15,000 BDT"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Condition</label>
                  <input
                    type="text"
                    placeholder="Pre-owned"
                    value={condition}
                    onChange={e => setCondition(e.target.value)}
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  />
                </div>
              </div>

              <div>
                <label className="block text-ink-secondary font-medium mb-1">Specifications and notes</label>
                <textarea
                  rows={3}
                  placeholder="Warranty, documents, accessories included"
                  value={productDetails}
                  onChange={e => setProductDetails(e.target.value)}
                  className="w-full bg-surface-bg border border-hairline rounded-lg p-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="Mirpur, Dhaka"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  />
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Audience</label>
                  <input
                    type="text"
                    placeholder="Daily commuters"
                    value={targetAudience}
                    onChange={e => setTargetAudience(e.target.value)}
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Language</label>
                  <select
                    value={language}
                    onChange={e => setLanguage(e.target.value as AILanguage)}
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  >
                    <option value="Bangla">Bangla (বাংলা)</option>
                    <option value="Banglish">Banglish</option>
                    <option value="English">English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-ink-secondary font-medium mb-1">Writing style</label>
                  <select
                    value={style}
                    onChange={e => setStyle(e.target.value as AIStyle)}
                    className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
                  >
                    <option value="Marketplace">Marketplace</option>
                    <option value="Professional">Professional</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Sales">Sales</option>
                    <option value="Short">Short</option>
                    <option value="Minimal">Minimal</option>
                    <option value="Detailed">Detailed</option>
                  </select>
                </div>
              </div>

              <Button
                variant="accent"
                size="md"
                className="w-full"
                icon={<Sparkles size={15} strokeWidth={1.5} />}
                isLoading={isLoading}
                onClick={() => handleGenerate('generate')}
              >
                Generate caption
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <Card
            title="Generated caption"
            subtitle={lastDurationMs ? `Completed in ${lastDurationMs}ms` : 'Ready to edit'}
            headerAction={
              generatedCaption ? (
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={copied ? <Check size={14} strokeWidth={1.5} className="text-semantic-positive" /> : <Copy size={14} strokeWidth={1.5} />}
                    onClick={handleCopy}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<ArrowRight size={14} strokeWidth={1.5} />}
                    onClick={handleApplyToComposer}
                  >
                    Use in post
                  </Button>
                </div>
              ) : null
            }
          >
            <div className="space-y-4">
              {errorMessage && (
                <div className="p-3 bg-semantic-negative/10 border border-semantic-negative/25 text-semantic-negative rounded-lg text-xs">
                  {errorMessage}
                </div>
              )}

              <textarea
                rows={10}
                placeholder="Generated caption will appear here"
                value={generatedCaption}
                onChange={e => setGeneratedCaption(e.target.value)}
                className="w-full bg-surface-bg border border-hairline rounded-xl p-4 text-xs text-ink-primary leading-relaxed font-sans focus:outline-none focus:border-accent-soft resize-y"
              />

              <div>
                <span className="block text-xs text-ink-secondary font-medium mb-2">
                  Refinements
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<RefreshCw size={13} strokeWidth={1.5} />}
                    disabled={!generatedCaption || isLoading}
                    onClick={() => handleGenerate('regenerate')}
                  >
                    Regenerate
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Minimize2 size={13} strokeWidth={1.5} />}
                    disabled={!generatedCaption || isLoading}
                    onClick={() => handleGenerate('shorten')}
                  >
                    Shorten
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Maximize2 size={13} strokeWidth={1.5} />}
                    disabled={!generatedCaption || isLoading}
                    onClick={() => handleGenerate('expand')}
                  >
                    Expand
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Briefcase size={13} strokeWidth={1.5} />}
                    disabled={!generatedCaption || isLoading}
                    onClick={() => handleGenerate('make_professional')}
                  >
                    Professional
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Smile size={13} strokeWidth={1.5} />}
                    disabled={!generatedCaption || isLoading}
                    onClick={() => handleGenerate('make_natural')}
                  >
                    Natural
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Languages size={13} strokeWidth={1.5} />}
                    disabled={!generatedCaption || isLoading}
                    onClick={() => {
                      const nextLang: AILanguage = language === 'Bangla' ? 'English' : 'Bangla';
                      handleGenerate('translate', nextLang);
                    }}
                  >
                    {language === 'Bangla' ? 'To English' : 'To Bangla'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
