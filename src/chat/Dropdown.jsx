import { useLayoutEffect, useRef } from 'react';

/* A dropdown beside the button (or point) that opened it. One is open at a time.
   Panels are cards with text in them; the rest are lists of choices. */
export default function Dropdown({ from, point, panel, kind, title, children }) {
  const box = useRef(null);

  useLayoutEffect(() => {
    const n = box.current;
    const v = window.visualViewport;
    const [L, T, W, H] = v
      ? [v.offsetLeft, v.offsetTop, v.width, v.height]
      : [0, 0, window.innerWidth, window.innerHeight];
    n.style.maxHeight = '';
    const q = point
      ? { left: point[0], right: point[0] + n.offsetWidth, top: point[1], bottom: point[1] }
      : from.getBoundingClientRect();
    const below = T + H - q.bottom - 12;
    const above = q.top - T - 12;
    const up = n.offsetHeight > below && above > below;
    n.style.maxHeight = Math.max(120, up ? above : below) + 'px';
    const x = q.left + q.right > 2 * L + W ? q.right - n.offsetWidth : q.left;
    n.style.left = Math.max(L + 8, Math.min(x, L + W - n.offsetWidth - 8)) + 'px';
    n.style.top =
      Math.max(T + 8, up ? q.top - n.offsetHeight - 6 : Math.min(q.bottom + 6, T + H - n.offsetHeight - 8)) + 'px';
    n.style.transformOrigin = `${x === q.left ? 'left' : 'right'} ${up ? 'bottom' : 'top'}`;
    (panel ? n : n.querySelector('button'))?.focus({ preventScroll: true });
  }, [from, point, panel]);

  const common = { ref: box, 'data-menu': '', role: panel ? 'dialog' : 'menu', 'aria-label': title };
  if (kind === 'emoji')
    return (
      <div
        {...common}
        id="menu"
        className="fixed z-60 grid w-80.5 max-w-[calc(-16px_+_100vw)] min-w-54 animate-[0.13s_ease-out_1_none_pop] grid-cols-[repeat(7,1fr)] overflow-y-auto rounded-[14px] bg-white p-2.5 text-[14px] leading-[1.5] wrap-anywhere text-jet shadow-[0px_10px_34px_rgb(11_11_12/0.28)] outline-0 motion-reduce:animate-none"
        tabIndex={-1}
      >
        {children}
      </div>
    );
  if (panel)
    return (
      <div
        {...common}
        id="menu"
        className="fixed z-60 w-95 max-w-[calc(-16px_+_100vw)] min-w-54 animate-[0.13s_ease-out_1_none_pop] overflow-y-auto rounded-[14px] bg-white px-5 py-4.5 text-[14px] leading-[1.5] wrap-anywhere text-jet shadow-[0px_10px_34px_rgb(11_11_12/0.28)] outline-0 motion-reduce:animate-none"
        tabIndex={-1}
      >
        {children}
      </div>
    );
  if (kind === 'mini')
    return (
      <div
        {...common}
        id="menu"
        className="fixed z-60 grid w-auto max-w-[min(300px,-16px_+_100vw)] min-w-0 animate-[0.13s_ease-out_1_none_pop] overflow-y-auto rounded-full bg-white px-2 py-1 text-jet shadow-[0px_10px_34px_rgb(11_11_12/0.28)] motion-reduce:animate-none"
      >
        {children}
      </div>
    );
  return (
    <div
      className="fixed z-60 grid w-auto max-w-[min(300px,-16px_+_100vw)] min-w-54 animate-[0.13s_ease-out_1_none_pop] overflow-y-auto rounded-[14px] bg-white p-1.75 text-jet shadow-[0px_10px_34px_rgb(11_11_12/0.28)] motion-reduce:animate-none"
      {...common}
      id="menu"
    >
      {children}
    </div>
  );
}
