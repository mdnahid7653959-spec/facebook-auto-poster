import React, { useState, useRef } from 'react';
import { PostTemplate } from '../../types/post';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Plus,
  Edit2,
  Copy,
  Trash2,
  Star,
} from 'lucide-react';
import { generateId } from '../../utils/helpers';
import { extractVariables } from '../../services/template/template-engine';
import { useToast } from '../common/Toast';

interface TemplatesManagerProps {
  templates: PostTemplate[];
  onSaveTemplate: (tpl: PostTemplate) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
}

export const TemplatesManager: React.FC<TemplatesManagerProps> = ({
  templates,
  onSaveTemplate,
  onDeleteTemplate,
}) => {
  const toast = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<PostTemplate | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const standardVariables = [
    { tag: '{product_name}', label: 'Product name' },
    { tag: '{price}', label: 'Price' },
    { tag: '{old_price}', label: 'Old price' },
    { tag: '{description}', label: 'Description' },
    { tag: '{features}', label: 'Features' },
    { tag: '{location}', label: 'Location' },
    { tag: '{delivery_info}', label: 'Delivery' },
    { tag: '{contact_info}', label: 'Contact' },
    { tag: '{call_to_action}', label: 'Call to action' },
    { tag: '{caption}', label: 'AI caption' },
  ];

  const handleOpenAdd = (tpl?: PostTemplate) => {
    if (tpl) {
      setEditingTemplate(tpl);
      setName(tpl.name);
      setContent(tpl.content);
      setIsDefault(Boolean(tpl.isDefault));
    } else {
      setEditingTemplate(null);
      setName('New marketplace template');
      setContent('{product_name}\n\nPrice: {price}\n\n{description}\n\nLocation: {location}\nContact: {contact_info}\n\n{call_to_action}');
      setIsDefault(false);
    }
    setIsModalOpen(true);
  };

  const handleInsertVariable = (variableTag: string) => {
    if (!textareaRef.current) return;
    const el = textareaRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const nextContent = content.substring(0, start) + variableTag + content.substring(end);
    setContent(nextContent);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + variableTag.length, start + variableTag.length);
    }, 0);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) {
      toast.error('Template name and content are required');
      return;
    }

    const tplToSave: PostTemplate = {
      id: editingTemplate ? editingTemplate.id : generateId('tpl'),
      name: name.trim(),
      content: content.trim(),
      variables: extractVariables(content),
      isDefault,
      createdAt: editingTemplate ? editingTemplate.createdAt : Date.now(),
      updatedAt: Date.now(),
    };

    await onSaveTemplate(tplToSave);
    toast.success(editingTemplate ? 'Template updated' : 'Template created');
    setIsModalOpen(false);
  };

  const handleDuplicate = async (tpl: PostTemplate) => {
    const dupe: PostTemplate = {
      ...tpl,
      id: generateId('tpl'),
      name: `${tpl.name} (Copy)`,
      isDefault: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await onSaveTemplate(dupe);
    toast.success('Template duplicated');
  };

  const handleSetDefault = async (tpl: PostTemplate) => {
    for (const t of templates) {
      if (t.id === tpl.id) {
        await onSaveTemplate({ ...t, isDefault: true, updatedAt: Date.now() });
      } else if (t.isDefault) {
        await onSaveTemplate({ ...t, isDefault: false, updatedAt: Date.now() });
      }
    }
    toast.success(`"${tpl.name}" set as default template`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-medium text-ink-primary">Post templates</h3>
          <p className="text-xs text-ink-secondary mt-0.5">
            Reusable layouts with dynamic variables like {'{product_name}'} and {'{price}'}
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus size={14} strokeWidth={1.5} />}
          onClick={() => handleOpenAdd()}
        >
          Create template
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map(tpl => (
          <Card
            key={tpl.id}
            title={
              <div className="flex items-center gap-2 min-w-0">
                <span className="truncate">{tpl.name}</span>
                {tpl.isDefault && (
                  <Badge variant="info" size="sm" dot={false}>
                    Default
                  </Badge>
                )}
              </div>
            }
            headerAction={
              <div className="flex items-center gap-1">
                {!tpl.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(tpl)}
                    title="Set as default template"
                    className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-semantic-warning"
                  >
                    <Star size={14} strokeWidth={1.5} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDuplicate(tpl)}
                  title="Duplicate"
                  className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-ink-primary"
                >
                  <Copy size={14} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenAdd(tpl)}
                  title="Edit"
                  className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-ink-primary"
                >
                  <Edit2 size={14} strokeWidth={1.5} />
                </button>
                {templates.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeletingId(tpl.id)}
                    title="Delete"
                    className="p-1.5 rounded-md hover:bg-surface-raised text-ink-muted hover:text-semantic-negative"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                )}
              </div>
            }
          >
            <div className="space-y-3 text-xs">
              <pre className="bg-surface-bg border border-hairline rounded-lg p-3 text-[11px] text-ink-secondary font-mono whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed">
                {tpl.content}
              </pre>

              <div className="flex flex-wrap gap-1.5">
                {tpl.variables?.map(v => (
                  <span
                    key={v}
                    className="text-[11px] px-1.5 py-0.5 rounded bg-surface-bg text-ink-secondary border border-hairline font-mono"
                  >
                    {`{${v}}`}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTemplate ? 'Edit template' : 'Create post template'}
        description="Write your layout and click variable tags to insert placeholders"
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block text-ink-secondary font-medium mb-1">Template name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full h-9 bg-surface-bg border border-hairline rounded-lg px-3 text-ink-primary focus:outline-none focus:border-accent-soft"
            />
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1.5">
              Dynamic variables
            </label>
            <div className="flex flex-wrap gap-1.5 p-2.5 bg-surface-bg border border-hairline rounded-lg">
              {standardVariables.map(v => (
                <button
                  key={v.tag}
                  type="button"
                  onClick={() => handleInsertVariable(v.tag)}
                  className="px-2 py-1 rounded-md bg-surface-raised hover:bg-surface-hover border border-hairline text-ink-secondary hover:text-ink-primary font-mono text-[11px] transition-colors duration-150"
                  title={`Insert ${v.label}`}
                >
                  {v.tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-ink-secondary font-medium mb-1">Template content *</label>
            <textarea
              ref={textareaRef}
              required
              rows={9}
              value={content}
              onChange={e => setContent(e.target.value)}
              className="w-full bg-surface-bg border border-hairline rounded-lg p-3 text-ink-primary font-mono text-xs focus:outline-none focus:border-accent-soft leading-relaxed"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={e => setIsDefault(e.target.checked)}
              className="rounded bg-surface-bg border-hairline-strong text-accent focus:ring-0"
            />
            <span className="text-ink-secondary">Set as default template for new posts</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-hairline">
            <Button variant="secondary" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Save template
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={async () => {
          if (deletingId) {
            await onDeleteTemplate(deletingId);
            toast.info('Template deleted');
            setDeletingId(null);
          }
        }}
        title="Delete template"
        message="Are you sure you want to delete this template?"
        confirmLabel="Delete"
      />
    </div>
  );
};
