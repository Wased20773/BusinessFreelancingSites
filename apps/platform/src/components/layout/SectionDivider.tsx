// The double dashed line between sections on the public pages.
export default function SectionDivider() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2 my-10">
      <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
      <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
    </div>
  );
}
