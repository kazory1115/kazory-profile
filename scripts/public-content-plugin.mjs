import { resolve } from 'node:path';

// Keep editorial drafts in local content, but exclude them from production assets.
export const publicContentPlugin = () => {
  let contentFiles;
  return {
    name: 'portfolio-public-content',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      contentFiles = new Set(['projects', 'writings'].map(
        (name) => resolve(config.root, `src/content/${name}.json`).replaceAll('\\', '/'),
      ));
    },
    transform(source, id) {
      if (!contentFiles.has(id.split('?')[0].replaceAll('\\', '/'))) return null;
      const items = JSON.parse(source);
      return { code: JSON.stringify(items.filter((item) => item.status === 'published')), map: null };
    },
  };
};
