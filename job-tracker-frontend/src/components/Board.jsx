import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { stageKey } from "../jobs";
import JobCard from "./JobCard";

/** One column per stage. On a narrow screen the columns sit side by side and scroll. */
function Board({ jobs, statuses, movingIds, onMove, ...actions }) {
  const handleDragEnd = ({ destination, source, draggableId }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    const job = jobs.find(({ id }) => String(id) === draggableId);
    if (job) onMove(job, destination.droppableId);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="relative -mx-4 overflow-x-auto px-4 pb-3 md:-mx-8 md:px-8">
        <div className="grid grid-flow-col auto-cols-[minmax(17rem,1fr)] items-start gap-4">
          {statuses.map((status) => {
            const cards = jobs.filter((job) => job.status === status);
            return (
              <Droppable droppableId={status} key={status}>
                {(column, { isDraggingOver }) => (
                  <section
                    ref={column.innerRef}
                    {...column.droppableProps}
                    data-stage={stageKey(status)}
                    aria-label={`${status}, ${cards.length}`}
                    className={`min-h-64 rounded-xl border-t-4 border-(--stage-solid) p-3 transition-colors ${
                      isDraggingOver ? "bg-(--stage-soft)" : "bg-[#e6eaf2]"
                    }`}
                  >
                    <h2 className="mb-3 flex justify-between gap-2 px-1 font-bold">
                      <span className="truncate">{status}</span>
                      <span className="tabular-nums">{cards.length}</span>
                    </h2>
                    {!cards.length && !isDraggingOver && (
                      <p className="px-1 text-sm text-muted">No applications in this stage.</p>
                    )}
                    {cards.map((job, index) => (
                      <Draggable
                        key={job.id}
                        draggableId={String(job.id)}
                        index={index}
                        isDragDisabled={movingIds.includes(job.id)}
                      >
                        {(card, { isDragging }) => (
                          // The library marks the card as a button, which would hide the controls inside it.
                          <div
                            ref={card.innerRef}
                            {...card.draggableProps}
                            {...card.dragHandleProps}
                            role="group"
                            aria-roledescription="Movable card"
                            aria-label={`${job.company_name}, ${job.position}`}
                            className={`mb-3 cursor-grab rounded-lg bg-white p-4 ${isDragging ? "shadow-xl" : "shadow-sm"}`}
                          >
                            <JobCard job={job} statuses={statuses} moving={movingIds.includes(job.id)} onMove={onMove} {...actions} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {column.placeholder}
                  </section>
                )}
              </Droppable>
            );
          })}
        </div>
      </div>
    </DragDropContext>
  );
}

export default Board;
