import { createPortal } from 'react-dom';

/* A question in the middle of the screen. Open it with ref.current.showModal(). */
export default function Confirm({ ref, title, children, yes, onYes }) {
  return createPortal(
    <dialog
      ref={ref}
      className="w-[min(360px,100%_-_32px)] rounded-[28px] border-0 p-6 text-jet backdrop:bg-jet/60"
      aria-label={title}
    >
      <h2 className="my-0 font-display text-[32px] leading-[1] font-semibold tracking-normal text-balance whitespace-normal text-jet uppercase">
        {title}
      </h2>
      <p className="text-[13px] leading-[1.6]">{children}</p>
      <div className="flex justify-end gap-2">
        <button
          className="cursor-pointer rounded-full border border-mist bg-white px-4 py-2.5 font-label text-[13px] leading-[normal] font-semibold text-jet transition-[background,border-color] hover:border-jet aria-pressed:border-jet aria-pressed:bg-jet aria-pressed:text-white in-[.page-ask]:xl:px-5.5 in-[.page-ask]:xl:py-3.5 in-[.page-ask]:xl:text-[15px]"
          type="button"
          onClick={() => ref.current.close()}
        >
          Cancel
        </button>
        <button
          type="button"
          className="cursor-pointer rounded-full border border-cherry bg-cherry px-4 py-2.5 font-label text-[13px] leading-[normal] font-semibold text-white transition-[background,border-color] hover:border-cherry-deep hover:bg-cherry-deep in-[.page-ask]:xl:px-5.5 in-[.page-ask]:xl:py-3.5 in-[.page-ask]:xl:text-[15px]"
          onClick={() => {
            ref.current.close();
            onYes();
          }}
        >
          {yes}
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
