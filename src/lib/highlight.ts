import type { Lang } from '../data/types';

export type Token = [text: string, cls: string];

const PHP_KEYWORDS =
  'namespace|use|class|abstract|extends|implements|public|protected|private|static|function|return|new|if|else|elseif|foreach|as|fn|match|throw|try|catch|const|trait|self|parent|null|true|false|require|exit|die';

const PHP_RE = new RegExp(
  [
    String.raw`(\/\/.*$|#(?!\[).*$)`, // 1 line comment
    String.raw`(\/\*.*?\*\/)`, // 2 inline block comment
    String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")`, // 3 string
    String.raw`(\$[A-Za-z_]\w*)`, // 4 variable
    String.raw`(#\[|<\?php|\?>)`, // 5 tag / attribute opener
    String.raw`\b(${PHP_KEYWORDS})\b`, // 6 keyword
    String.raw`(\b[A-Z][A-Za-z0-9_]*\b)`, // 7 class-like
    String.raw`((?<=->|::)[A-Za-z_]\w*)`, // 8 member
    String.raw`(\b\d+\b)`, // 9 number
  ].join('|'),
  'g',
);
const PHP_CLASSES = ['', 'c', 'c', 's', 'v', 'k', 'k', 't', 'f', 'n'];

const BLADE_RE = new RegExp(
  [
    String.raw`(\{\{--.*?--\}\})`, // 1 blade comment
    String.raw`(\{\{|\}\}|\{!!|!!\})`, // 2 echo delimiters
    String.raw`(@[A-Za-z]+)`, // 3 directive
    String.raw`(<\/?[A-Za-z][\w-]*|\/?>)`, // 4 tag
    String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")`, // 5 string
    String.raw`(\$[A-Za-z_]\w*)`, // 6 variable
    String.raw`([\w:-]+(?==))`, // 7 attribute name
    String.raw`((?<=->|::)[A-Za-z_]\w*)`, // 8 member
  ].join('|'),
  'g',
);
const BLADE_CLASSES = ['', 'c', 'p', 'd', 'g', 's', 'v', 'a', 'f'];

function runRegex(line: string, re: RegExp, classes: string[]): Token[] {
  const out: Token[] = [];
  let last = 0;
  re.lastIndex = 0;
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m[0] === '') {
      re.lastIndex++;
      continue;
    }
    if (m.index > last) out.push([line.slice(last, m.index), '']);
    let idx = 1;
    while (idx < m.length && m[idx] === undefined) idx++;
    out.push([m[0], classes[idx] ?? '']);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push([line.slice(last), '']);
  return out;
}

/** Tokenizes a whole file, keeping multi-line comment state between lines. */
export function highlight(source: string, lang: Lang): Token[][] {
  const lines = source.replace(/\n$/, '').split('\n');
  let inBlock = false;
  return lines.map((line) => {
    if (lang === 'php') {
      if (inBlock) {
        if (line.includes('*/')) inBlock = false;
        return [[line, 'c']];
      }
      const t = line.trimStart();
      if (t.startsWith('/*') && !t.includes('*/')) {
        inBlock = true;
        return [[line, 'c']];
      }
      return runRegex(line, PHP_RE, PHP_CLASSES);
    }
    if (inBlock) {
      if (line.includes('--}}')) inBlock = false;
      return [[line, 'c']];
    }
    if (line.includes('{{--') && !line.includes('--}}')) {
      inBlock = true;
      return [[line, 'c']];
    }
    return runRegex(line, BLADE_RE, BLADE_CLASSES);
  });
}

export function langOf(path: string): Lang {
  return path.endsWith('.blade.php') ? 'blade' : 'php';
}
