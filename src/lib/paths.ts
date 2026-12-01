export const codeHref = (file: string, chunk?: string) =>
  `/code/${file.split('/').map(encodeURIComponent).join('/')}${chunk ? `#${chunk}` : ''}`;
