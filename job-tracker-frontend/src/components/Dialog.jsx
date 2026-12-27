import { useId, useLayoutEffect, useRef } from "react";

/**
 * The browser's own modal dialog: it keeps the focus inside, closes with Escape and
 * returns the focus afterwards. "onDismiss" decides whether it may close.
 */
function Dialog({ title, onDismiss, children }) {
  const ref = useRef(null);
  const titleId = useId();

  // A layout effect closes the dialog while it is still on the page. Later than that,
  // the browser no longer returns the focus to the button that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onMouseDown={(event) => {
        if (event.target === ref.current) onDismiss();
      }}
      className="max-h-[calc(100dvh-1.5rem)] w-[min(36rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl bg-white text-ink shadow-2xl"
    >
      <div className="p-5 md:p-7">
        <h2 id={titleId} className="mb-5 text-2xl font-bold tracking-tight">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}

export default Dialog;
