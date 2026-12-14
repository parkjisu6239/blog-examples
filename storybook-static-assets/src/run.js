import { strict as assert } from 'node:assert';
import { rewrite } from './rewrite-assets.js';

const bundle = [
  `.hero{background:url(/assets/img/hero.png)}`,
  `.header{-webkit-mask-image:url("/assets/img/wave.svg");mask-image:url("/assets/img/wave.svg")}`,
  `@font-face{src:url(/assets/fonts/app.woff2)}`,
  `const icon = '/assets/img/icon.png';`,
].join('\n');

const { code, maskFiles, left } = rewrite(bundle, 'https://img.example.com');
console.log(code);

assert.ok(code.includes('url(https://img.example.com/assets/img/hero.png)'), '배경은 이미지 서버로');
assert.ok(code.includes(`'https://img.example.com/assets/img/icon.png'`), '코드 문자열도 이미지 서버로');
assert.ok(code.includes('mask-image:url("./assets/img/wave.svg")'), 'mask는 상대경로로');
assert.ok(code.includes('url(./assets/fonts/app.woff2)'), '폰트는 상대경로로');
assert.deepEqual([...maskFiles], ['/assets/img/wave.svg'], '빌드에 실을 mask 파일');
assert.equal(left, 0, '남은 절대경로 없음');
console.log('\nOK: mask 1개만 빌드에 싣고, 나머지는 이미지 서버를 봅니다');
