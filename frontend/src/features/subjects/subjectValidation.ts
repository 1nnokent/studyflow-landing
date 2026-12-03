import type { Subject, SubjectInput } from './types';

export function validateSubject(
  input: SubjectInput,
  subjects: readonly Subject[],
  excludeId?: string,
): Partial<Record<keyof SubjectInput, string>> {
  const name = input.name.trim();
  if (!name) {
    return { name: 'Введите название предмета' };
  }
  if (name.length > 60) {
    return { name: 'Название должно быть не длиннее 60 символов' };
  }
  if (
    subjects.some(
      (subject) =>
        subject.id !== excludeId &&
        subject.name.trim().toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'),
    )
  ) {
    return { name: 'Предмет с таким названием уже существует' };
  }
  if (!/^#[0-9a-f]{6}$/i.test(input.color)) {
    return { color: 'Выберите цвет предмета' };
  }

  return {};
}
