// The element just clicked stays under the pointer when a card above it folds: what scrolls the card (the page, not a
// list that was clicked) is moved by as much.
// Safari has no scroll anchoring, and Chromium's own correction is off for the time of the fold, or both would add up.
export function keepInPlace(card, target, draw) {
  const at = target?.getBoundingClientRect?.().top;
  let scroller = card;
  while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY)))
    scroller = scroller.assignedSlot || scroller.parentElement || scroller.getRootNode().host;
  scroller ||= document.scrollingElement;
  const { overflowAnchor } = scroller.style;
  scroller.style.overflowAnchor = "none";
  draw();
  if (at != null && target.isConnected) scroller.scrollTop += target.getBoundingClientRect().top - at;
  requestAnimationFrame(() => {
    scroller.style.overflowAnchor = overflowAnchor;
  });
}
