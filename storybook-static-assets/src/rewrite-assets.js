// 정적 빌드(storybook-static) 안의 루트 절대경로를 하위 경로·외부 이미지 서버에 맞게 바꾼다.
// - CSS mask 안의 /assets/img/ → ./assets/img/ (그 파일만 빌드에 복사)
// - 그 밖의 /assets/img/       → ASSET_ORIGIN/assets/img/
// - /assets/fonts/            → ./assets/fonts/ (폰트는 빌드에 실어 둔다)
// 바꾸지 못한 절대경로가 남으면 예외를 던진다.
import { readdir, readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const MASK_DECL = /mask[-a-z]*:[^;}]*/g;
const PREFIX = String.raw`(url\(\s*["']?|["'\x60])`;

export function rewrite(code, origin) {
  const maskFiles = new Set();
  code = code.replace(MASK_DECL, (decl) =>
    decl.replace(/url\((\s*["']?)\/assets\/img\/([^"')]+)/g, (_, q, file) => {
      maskFiles.add(`/assets/img/${file}`);
      return `url(${q}./assets/img/${file}`;
    })
  );
  code = code
    .replace(new RegExp(PREFIX + '/assets/img/', 'g'), `$1${origin}/assets/img/`)
    .replace(new RegExp(PREFIX + '/assets/fonts/', 'g'), '$1./assets/fonts/');
  const left = code.match(new RegExp(PREFIX + '/assets/(img|fonts)/', 'g')) ?? [];
  return { code, maskFiles, left: left.length };
}

export async function rewriteBuild({ outDir, publicDir, origin }) {
  const files = (await readdir(outDir)).filter((f) => f.endsWith('.js'));
  const masks = new Set();
  for (const f of files) {
    const path = join(outDir, f);
    const { code, maskFiles, left } = rewrite(await readFile(path, 'utf8'), origin);
    if (left) throw new Error(`${f}: 바꾸지 못한 절대경로 ${left}개`);
    maskFiles.forEach((m) => masks.add(m));
    await writeFile(path, code);
  }
  for (const m of masks) {
    await mkdir(dirname(join(outDir, m)), { recursive: true });
    await copyFile(join(publicDir, m), join(outDir, m));
  }
  return masks.size;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [outDir = 'storybook-static', publicDir = 'public'] = process.argv.slice(2);
  const origin = process.env.ASSET_ORIGIN;
  if (!origin) throw new Error('ASSET_ORIGIN 환경변수가 필요합니다');
  console.log(`mask 이미지 ${await rewriteBuild({ outDir, publicDir, origin })}개를 빌드에 실었습니다`);
}
