interface ProgressProps {
  done: number;
  total: number;
  label: string;
}

export function Progress({ done, total, label }: ProgressProps) {
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="progress-block">
      <div>
        <span>{label}</span>
        <strong>
          {done} из {total}
        </strong>
      </div>
      <progress value={done} max={total || 1} aria-label={label}>
        {percent}%
      </progress>
    </div>
  );
}
