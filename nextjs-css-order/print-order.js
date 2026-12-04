// next build 뒤에 실행합니다. 루트 레이아웃이 불러오는 CSS 파일 순서와 각 파일 안의 규칙을 출력합니다.
const fs = require('fs');
const path = require('path');
const manifest = path.join(__dirname, '.next/server/app/page_client-reference-manifest.js');
globalThis.__RSC_MANIFEST = {};
require(manifest);
const entry = Object.values(globalThis.__RSC_MANIFEST)[0].entryCSSFiles;
for (const [route, files] of Object.entries(entry)) {
  if (!route.endsWith('app/layout')) continue;
  console.log('app/layout');
  files.forEach((file, i) => {
    const css = fs.readFileSync(path.join(__dirname, '.next', file), 'utf8');
    const rules = css.match(/\.[\w-]+ \.close-btn/g) || [];
    console.log(`  ${i + 1}. ${file}  ${rules.join(', ')}`);
  });
}
