import { useMemo, useRef } from 'react';

/* Touch and mouse shortcuts on the messages:
   press and hold or right-click for options, swipe right or double-click to reply. */
export function useGestures({ closed, onOptions, onReply, onScroll, onWheel }) {
  const now = useRef({});
  now.current = { closed, onOptions, onReply, onScroll, onWheel };

  return useMemo(() => {
    let timer;
    let bubble = null;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let held = false;
    const stop = () => clearTimeout(timer);
    const letGo = () => {
      if (bubble) bubble.style.transform = '';
      dx = 0;
      bubble = null;
    };
    const chevron = (node) => node.querySelector('[data-options]');

    return {
      onPointerDown(e) {
        held = false;
        stop();
        letGo();
        const node = e.target.closest('article');
        if (!node || e.pointerType === 'mouse' || e.target.closest('[data-options]')) return;
        bubble = node;
        startX = e.clientX;
        startY = e.clientY;
        timer = setTimeout(() => {
          held = true;
          letGo();
          now.current.onOptions(node.id, chevron(node), [startX, startY + 12]);
        }, 500);
      },
      onPointerMove(e) {
        if (!bubble) return;
        const x = e.clientX - startX;
        const y = Math.abs(e.clientY - startY);
        if (Math.hypot(x, y) > 10) stop();
        if ((!held && !now.current.closed && x > 12 && x > y * 1.5) || dx) {
          dx = Math.max(0, Math.min(x, 76));
          bubble.style.transform = `translateX(${dx}px)`;
        }
      },
      onPointerUp() {
        stop();
        const id = dx > 54 && bubble?.id;
        if (dx) held = true;
        letGo();
        if (id) now.current.onReply(id);
      },
      onPointerCancel() {
        stop();
        letGo();
      },
      onScroll() {
        stop();
        now.current.onScroll();
      },
      onWheel: () => now.current.onWheel(),
      /* letting go after a hold or a swipe must not also press what is underneath */
      onClickCapture(e) {
        if (!held) return;
        held = false;
        e.preventDefault();
        e.stopPropagation();
      },
      onDoubleClick(e) {
        const node = e.target.closest('article');
        if (!node || e.target.closest('button,a')) return;
        window.getSelection()?.removeAllRanges();
        now.current.onReply(node.id);
      },
      onContextMenu(e) {
        const node = e.target.closest('article');
        if (!node) return;
        e.preventDefault();
        stop();
        now.current.onOptions(node.id, chevron(node), [e.clientX, e.clientY], true);
      },
    };
  }, []);
}
