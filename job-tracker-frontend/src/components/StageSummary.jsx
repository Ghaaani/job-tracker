import { stageKey } from "../jobs";

/** Totals for the whole account. Pressing one filters the applications below. */
function StageSummary({ counts, selected, onSelect }) {
  const total = counts.reduce((sum, { value }) => sum + value, 0);

  return (
    <div>
      <div role="group" aria-label="Filter by stage" className="grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-1.5 md:gap-3">
        {counts.map(({ name, value }) => (
          <button
            key={name}
            type="button"
            data-stage={stageKey(name)}
            aria-pressed={selected === name}
            onClick={() => onSelect(selected === name ? "" : name)}
            className="group min-w-0 rounded-xl px-1 py-3 text-left transition-colors hover:bg-night-soft aria-pressed:bg-white aria-pressed:text-ink md:px-4"
          >
            <span className="flex items-center gap-2 md:gap-3">
              <strong className="text-3xl leading-none font-bold tabular-nums md:text-5xl">{value}</strong>
              <span className="size-2.5 shrink-0 rounded-full bg-(--stage-solid) md:size-3" aria-hidden="true" />
            </span>{" "}
            <span className="mt-2 block truncate text-xs min-[23rem]:text-[0.8125rem] md:text-base">{name}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex h-2 gap-1 overflow-hidden rounded-full bg-night-soft" aria-hidden="true">
        {total > 0 &&
          counts
            .filter(({ value }) => value > 0)
            .map(({ name, value }) => (
              <span
                key={name}
                data-stage={stageKey(name)}
                style={{ flexGrow: value }}
                className="basis-0 bg-(--stage-solid) transition-[flex-grow] duration-300"
              />
            ))}
      </div>
    </div>
  );
}

export default StageSummary;
