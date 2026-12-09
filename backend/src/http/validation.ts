import { z } from 'zod';
import { HttpError } from './errors';

const identifier = z.string().regex(/^[a-z0-9_-]{1,100}$/i, 'Некорректный идентификатор');
const timestamp = z.iso.datetime();
const calendarDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Некорректная дата')
  .refine((value) => {
    const date = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Укажите существующую календарную дату');

export const taskInputSchema = z
  .object({
    title: z.string().trim().min(1, 'Введите название задачи').max(120),
    description: z.string().max(3000),
    subjectId: identifier,
    dueDate: calendarDate.nullable(),
    status: z.enum(['todo', 'in_progress', 'done']),
    priority: z.enum(['low', 'medium', 'high']),
  })
  .strict();

export const taskChangesSchema = taskInputSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Укажите изменения задачи');
export const subjectInputSchema = z
  .object({
    name: z.string().trim().min(1, 'Введите название предмета').max(60),
    color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Некорректный цвет'),
  })
  .strict();

export const workspaceSchema = z
  .object({
    schemaVersion: z.literal(1),
    mode: z.enum(['demo', 'personal']),
    updatedAt: timestamp,
    subjects: z
      .array(subjectInputSchema.extend({ id: identifier, createdAt: timestamp }))
      .max(1000),
    tasks: z
      .array(taskInputSchema.extend({ id: identifier, createdAt: timestamp, updatedAt: timestamp }))
      .max(5000),
  })
  .strict()
  .superRefine((workspace, context) => {
    const subjectIds = new Set(workspace.subjects.map((subject) => subject.id));
    const names = new Set(
      workspace.subjects.map((subject) => subject.name.toLocaleLowerCase('ru')),
    );
    const taskIds = new Set(workspace.tasks.map((task) => task.id));
    if (
      subjectIds.size !== workspace.subjects.length ||
      names.size !== workspace.subjects.length ||
      taskIds.size !== workspace.tasks.length
    ) {
      context.addIssue({
        code: 'custom',
        message: 'В плане повторяются идентификаторы или названия предметов',
      });
    }
    if (workspace.tasks.some((task) => !subjectIds.has(task.subjectId))) {
      context.addIssue({ code: 'custom', message: 'Задача ссылается на отсутствующий предмет' });
    }
  });

export const loginSchema = z
  .object({ email: z.email().trim().toLowerCase().max(254), password: z.string().min(1).max(128) })
  .strict();
export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2).max(60),
  password: z.string().min(10, 'Пароль должен содержать не менее 10 символов').max(128),
});

export function validate<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues)
    fields[String(issue.path[0] ?? 'form')] ??= issue.message;
  throw new HttpError(422, 'Проверьте введённые данные', fields);
}
