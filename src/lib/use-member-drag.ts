import { useEffect, useRef, useState, type PointerEvent } from 'react';

type DropTarget = { key: string; position: 'before' | 'after' };
type Drag = { key: string; pointerId: number; startX: number; startY: number; x: number; y: number; active: boolean };

function targetAt(x: number, y: number): DropTarget | null {
  const card = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-member-key]');
  if (!card?.dataset.memberKey) return null;
  const bounds = card.getBoundingClientRect();
  return { key: card.dataset.memberKey, position: y < bounds.top + bounds.height / 2 ? 'before' : 'after' };
}

export function useMemberDrag(disabled: boolean, onDrop: (key: string, target: DropTarget) => void) {
  const drag = useRef<Drag | null>(null);
  const frame = useRef<number | null>(null);
  const [draggedMember, setDraggedMember] = useState<string | null>(null);
  const [memberDrop, setMemberDrop] = useState<DropTarget | null>(null);

  function showTarget(target: DropTarget | null) {
    setMemberDrop(previous => previous?.key === target?.key && previous?.position === target?.position ? previous : target);
  }
  function cancel() {
    drag.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setDraggedMember(null); setMemberDrop(null);
  }
  function autoScroll() {
    const current = drag.current;
    if (!current?.active) return;
    const edge = 100;
    const delta = current.y < edge ? -Math.min(16, (edge - current.y) / 5)
      : current.y > window.innerHeight - edge ? Math.min(16, (current.y - window.innerHeight + edge) / 5) : 0;
    if (delta) {
      window.scrollBy({ top: delta, behavior: 'instant' });
      showTarget(targetAt(current.x, current.y));
    }
    frame.current = requestAnimationFrame(autoScroll);
  }

  useEffect(() => {
    if (disabled) cancel();
  }, [disabled]);
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);

  return {
    draggedMember, memberDrop, cancel,
    start(key: string, event: PointerEvent<HTMLButtonElement>) {
      if (disabled || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.focus({ preventScroll: true });
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { key, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, active: false };
    },
    move(event: PointerEvent<HTMLButtonElement>) {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;
      current.x = event.clientX; current.y = event.clientY;
      if (!current.active && Math.hypot(current.x - current.startX, current.y - current.startY) >= 6) {
        current.active = true;
        setDraggedMember(current.key);
        frame.current = requestAnimationFrame(autoScroll);
      }
      if (current.active) showTarget(targetAt(current.x, current.y));
    },
    finish(event: PointerEvent<HTMLButtonElement>) {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;
      const target = targetAt(event.clientX, event.clientY);
      if (!disabled && current.active && target && target.key !== current.key) onDrop(current.key, target);
      cancel();
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    },
  };
}
