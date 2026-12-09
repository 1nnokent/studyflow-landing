import { Icon } from '@/shared/ui/Icon';

export function TaskFormHint() {
  return (
    <aside className="form-tip">
      <span className="tip-icon">
        <Icon name="spark" />
      </span>
      <h2>
        Маленький шаг —<br />
        тоже хороший план.
      </h2>
      <p>
        Сформулируй задачу так, чтобы было понятно, с чего начать. Большую работу можно разделить на
        несколько отдельных заданий.
      </p>
      <div className="tip-example">
        <span>Например</span>
        <p>«Прочитать главу 3 и выписать пять основных идей»</p>
      </div>
      <p className="local-form-note">
        <Icon name="shield" />
        Изменения сохраняются в твоём аккаунте.
      </p>
    </aside>
  );
}
