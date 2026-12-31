'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';

type Member = { id: string; full_name: string; title: string; is_published?: boolean };

type Props<T extends Member> = {
  load: () => Promise<{ success: boolean; data?: T[] }>;
  save: (ids: string[]) => Promise<unknown>;
  onCancel: () => void;
  onSaved: () => Promise<void>;
};

export default function MemberOrderEditor<T extends Member>({ load, save, onCancel, onSaved }: Props<T>) {
  const [members, setMembers] = useState<T[]>([]);
  const [originalIds, setOriginalIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    load().then((result) => {
      if (!active) return;
      if (!result.success || !result.data) throw new Error('Failed to load members');
      setMembers(result.data);
      setOriginalIds(result.data.map((member) => member.id));
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Failed to load members');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [load]);

  const move = (from: number, to: number) => {
    if (from < 0 || to < 0 || from >= members.length || to >= members.length || from === to) return;
    setMembers((current) => {
      const reordered = [...current];
      reordered.splice(to, 0, reordered.splice(from, 1)[0]);
      return reordered;
    });
    setError('');
  };

  const changed = members.some((member, index) => member.id !== originalIds[index]);

  const handleSave = async () => {
    if (!changed || saving) return;
    setSaving(true);
    setError('');
    try {
      await save(members.map((member) => member.id));
      await onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save order. Reload and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm" aria-label="Change member order">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Change Order</h2>
          <p className="text-sm text-gray-500">Drag a member to a new position, or use the arrow buttons. Save when finished.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} disabled={saving} className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-50">Cancel</button>
          <button type="button" onClick={handleSave} disabled={loading || saving || !changed} className="rounded-lg bg-pcfi-green-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? 'Saving...' : 'Save Order'}</button>
        </div>
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-red-600">{error}</p>}
      {loading ? <p className="text-sm text-gray-500">Loading members...</p> : (
        <ol className="space-y-2">
          {members.map((member, index) => (
            <li
              key={member.id}
              draggable={!saving}
              onDragStart={(event) => { setDraggedId(member.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', member.id); }}
              onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; }}
              onDrop={(event) => { event.preventDefault(); const id = event.dataTransfer.getData('text/plain') || draggedId; move(members.findIndex((item) => item.id === id), index); setDraggedId(null); }}
              onDragEnd={() => setDraggedId(null)}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${draggedId === member.id ? 'border-pcfi-green-500 bg-pcfi-green-50' : 'border-gray-200 bg-white'}`}
            >
              <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-gray-400" aria-hidden="true" />
              <span className="w-7 shrink-0 text-center text-sm font-semibold text-gray-500">{index + 1}</span>
              <span className="min-w-0 flex-1 text-sm"><span className="font-medium text-gray-900">{member.full_name}</span><span className="ml-2 text-gray-500">{member.title}</span>{member.is_published === false && <span className="ml-2 text-amber-700">Hidden</span>}</span>
              <button type="button" onClick={() => move(index, index - 1)} disabled={saving || index === 0} aria-label={`Move ${member.full_name} up`} className="rounded p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button type="button" onClick={() => move(index, index + 1)} disabled={saving || index === members.length - 1} aria-label={`Move ${member.full_name} down`} className="rounded p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
