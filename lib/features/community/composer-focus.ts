// Reveal a newly opened editor without moving an already visible feed or opening
// the mobile keyboard. CSS scroll-margin accounts for the sticky header.
export function revealComposer(editor: HTMLElement, heading: HTMLElement, headerBottom: number, viewportHeight: number) {
  const { top } = editor.getBoundingClientRect();
  if (top < headerBottom + 12 || top > viewportHeight - 80) {
    editor.scrollIntoView({ block: "start", behavior: "auto" });
  }
  heading.focus({ preventScroll: true });
}
