const [major, minor, patch] = process.versions.node.split('.').map(Number);
const isSupportedNode22 = major === 22 && (minor > 22 || (minor === 22 && patch >= 2));
const isSupportedNode24OrLater = major > 24 || (major === 24 && minor >= 15);

if (!isSupportedNode22 && !isSupportedNode24OrLater) {
  console.error(
    `Текущая версия Node.js: ${process.versions.node}. ` +
      'Проекту нужен Node.js 22.22.2+ (ветка 22) или 24.15+. ' +
      'Проверенная версия указана в .nvmrc. После обновления откройте новый терминал.',
  );
  process.exitCode = 1;
}
