import { useId, type PointerEventHandler, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ChevronDown, ChevronUp, GripVertical, Trash2 } from 'lucide-react';
import type { Member } from './lib/content';

export function MemberEditorCard({ member, index, count, expanded, dragging, dropPosition, disabled, onExpandedChange, editorKey, onPointerDown, onPointerMove, onPointerUp, onDragCancel, onMove, onDelete, children }: {
  member: Member; index: number; count: number; expanded: boolean; dragging: boolean;
  dropPosition: 'before' | 'after' | null; disabled: boolean;
  editorKey: string; onExpandedChange: (expanded: boolean) => void;
  onPointerDown: PointerEventHandler<HTMLButtonElement>; onPointerMove: PointerEventHandler<HTMLButtonElement>;
  onPointerUp: PointerEventHandler<HTMLButtonElement>; onDragCancel: () => void; onMove: (index: number) => void;
  onDelete: () => void; children: ReactNode;
}) {
  const bodyId = useId();
  const name = member.name || '새 팀원';
  return <section className={`editor-section member-editor${dragging ? ' is-dragging' : ''}${dropPosition ? ` drop-${dropPosition}` : ''}`}
    aria-label={`${name} 프로필 설정`} data-member-key={editorKey}>
    {dropPosition && <span className={`member-drop-hint ${dropPosition}`}>이 위치로 이동</span>}
    <div className="member-editor-heading">
      <button type="button" className="icon-button member-drag-handle"
        disabled={disabled || count < 2} aria-label={`${name} 순서 이동`} title="드래그하거나 위·아래 방향키로 순서 이동"
        aria-describedby="member-order-help"
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
        onPointerCancel={onDragCancel} onLostPointerCapture={onDragCancel}
        onKeyDown={event => {
          if (event.key === 'Escape') { onDragCancel(); return; }
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            onMove(index + (event.key === 'ArrowUp' ? -1 : 1));
          }
        }}><GripVertical size={20}/></button>
      <h3><button type="button" className="member-collapse-toggle" aria-expanded={expanded} aria-controls={bodyId}
        aria-label={`${name} 프로필 ${expanded ? '접기' : '펼치기'}`} onClick={() => onExpandedChange(!expanded)}>
        <span className="member-editor-summary"><span>{name}</span><small>{index + 1}번째{member.role && ` · ${member.role}`}</small></span>
        <span className="member-collapse-label">{expanded ? '접기' : '펼치기'}</span>
        {expanded ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
      </button></h3>
      <div className="member-editor-actions">
        <button type="button" className="icon-button" aria-label={`${name} 위로 이동`} title="위로 이동" disabled={index === 0} onClick={() => onMove(index - 1)}><ChevronUp size={18}/></button>
        <button type="button" className="icon-button" aria-label={`${name} 아래로 이동`} title="아래로 이동" disabled={index === count - 1} onClick={() => onMove(index + 1)}><ChevronDown size={18}/></button>
        <button type="button" className="icon-button danger" aria-label={`${name} 삭제`} onClick={onDelete}><Trash2 size={17}/></button>
      </div>
    </div>
    <div id={bodyId} className="member-editor-body" hidden={!expanded}
      onInvalidCapture={() => {
        // Reveal required fields before the browser tries to focus a validation error.
        if (!expanded) flushSync(() => onExpandedChange(true));
      }}>{children}</div>
  </section>;
}
