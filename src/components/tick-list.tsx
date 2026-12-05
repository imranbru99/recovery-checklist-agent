import Link from "next/link";
import { ClinicAlert } from "@/components/bits";
import { watchWords } from "@/lib/alert";
import { toggleTask } from "@/server/list-actions";

type TickTask = {
  id: string;
  label: string;
  dayIndex: number;
  done: boolean;
  tickNote: string;
  kind: string;
};

export function TickList({ tasks, back, locked }: { tasks: TickTask[]; back: string; locked: boolean }) {
  if (tasks.length === 0) return <p>No ticks on this day yet.</p>;
  return (
    <div>
      {tasks.map((task) => (
        <div key={task.id} className="tick">
          <div>
            <div className="tick-label">
              <span className="dot" data-on={task.done ? "true" : "false"} aria-hidden="true" />
              <div>
                <Link href={`/tasks/${task.id}`}>{task.label}</Link>
                <div className="muted">Day {task.dayIndex}</div>
                {task.tickNote ? <p style={{ margin: "0.3rem 0 0" }}>{task.tickNote}</p> : null}
                <ClinicAlert show={watchWords(task.tickNote)} />
              </div>
            </div>
          </div>
          {locked ? (
            <span className="muted">{task.done ? "Ticked" : "Open"}</span>
          ) : (
            <form action={toggleTask}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="back" value={back} />
              <button className="btn btn-ghost" type="submit">
                {task.done ? "Untick" : "Tick"}
              </button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}
