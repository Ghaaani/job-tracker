function Toolbar({ search, onSearch, sort, onSort, view, onView }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="search"
        aria-label="Search applications"
        placeholder="Search company or position"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        className="control min-w-56 flex-1 basis-56"
      />
      <select
        aria-label="Sort applications"
        value={sort}
        onChange={(event) => onSort(event.target.value)}
        className="control w-auto flex-1 md:flex-none"
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="az">Company A–Z</option>
        <option value="za">Company Z–A</option>
      </select>
      <div role="group" aria-label="Layout" className="flex rounded-lg border border-control bg-white p-1">
        {["Board", "List"].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={view === name}
            onClick={() => onView(name)}
            className="min-h-9 rounded-md px-3 text-sm font-semibold aria-pressed:bg-night aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Toolbar;
