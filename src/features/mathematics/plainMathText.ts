import katex from 'katex';

function renderNode(node: Element): string {
  const children = Array.from(node.children, renderNode);
  const [first, second, third] = children;
  switch (node.localName) {
    case 'annotation': return '';
    case 'mfrac': return `(${first})/(${second})`;
    case 'msup': return `${first}^(${second})`;
    case 'msub': return `${first}_(${second})`;
    case 'msubsup': return `${first}_(${second})^(${third})`;
    case 'msqrt': return `√(${children.join('')})`;
    case 'mroot': return `root(${second}, ${first})`;
    case 'mover': return second === '¯' || second === '‾' ? `overline(${first})` : `overset(${second}, ${first})`;
    case 'munder': return `${first}_(${second})`;
    case 'munderover': return `${first}_(${second})^(${third})`;
    case 'mtable': return `[${children.join('; ')}]`;
    case 'mtr': return children.join(', ');
    case 'mspace': return ' ';
    default: return children.length ? children.join('') : node.textContent ?? '';
  }
}

export function plainMathText(latex: string) {
  const markup = katex.renderToString(latex, { output: 'mathml', throwOnError: false });
  const math = new DOMParser().parseFromString(markup, 'text/html').querySelector('math');
  if (!math) throw new Error('The formula could not be converted to plain text.');
  return renderNode(math).replace(/\s+/g, ' ').trim();
}
