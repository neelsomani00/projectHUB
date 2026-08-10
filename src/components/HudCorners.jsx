// Purely decorative — the four corner brackets that give the page its
// "HUD" framing. Hidden on small screens via `hidden sm:block` since they
// tend to clash with mobile layouts (see App.jsx / index.css for the rest
// of the visual language).
export default function HudCorners() {
  const base = 'fixed hidden h-[26px] w-[26px] border-cyan/35 pointer-events-none z-[5] sm:block';
  return (
    <>
      <span className={`${base} left-[14px] top-[14px] border-l-[1.5px] border-t-[1.5px]`} />
      <span className={`${base} right-[14px] top-[14px] border-r-[1.5px] border-t-[1.5px]`} />
      <span className={`${base} bottom-[14px] left-[14px] border-b-[1.5px] border-l-[1.5px]`} />
      <span className={`${base} bottom-[14px] right-[14px] border-b-[1.5px] border-r-[1.5px]`} />
    </>
  );
}
