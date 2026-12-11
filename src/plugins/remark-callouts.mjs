// Turns Chirpy/kramdown callouts into styled blockquotes:
//
//   > Something worth knowing.
//   {: .prompt-tip }
//
// The `{: .prompt-x }` line can end up as its own paragraph after the
// blockquote, or as the last line inside it (CommonMark "lazy" continuation).
import { visit } from 'unist-util-visit';

const IAL = /\{:\s*\.prompt-(tip|info|warning|danger)\s*\}\s*$/;

function mark(node, kind) {
  node.data = node.data || {};
  node.data.hProperties = { ...(node.data.hProperties || {}), className: ['callout', `callout-${kind}`], 'data-kind': kind };
}

// Any other kramdown attribute list, e.g. the `{: .dark .w-75 .normal }`
// that Chirpy put after images. Astro doesn't use them, so they're removed.
const ANY_IAL = /\s*\{:[^}]*\}/g;

export default function remarkCallouts() {
  return (tree) => {
    visit(tree, 'blockquote', (node, index, parent) => {
      // Case 1: IAL inside the blockquote's last paragraph
      const last = node.children.at(-1);
      if (last?.type === 'paragraph') {
        const text = last.children.at(-1);
        if (text?.type === 'text' && IAL.test(text.value)) {
          const kind = text.value.match(IAL)[1];
          text.value = text.value.replace(IAL, '').replace(/\n$/, '');
          mark(node, kind);
          return;
        }
      }
      // Case 2: IAL as the next sibling paragraph
      const next = parent?.children[index + 1];
      if (next?.type === 'paragraph' && next.children.length === 1 && next.children[0].type === 'text') {
        const m = next.children[0].value.trim().match(/^\{:\s*\.prompt-(tip|info|warning|danger)\s*\}$/);
        if (m) {
          mark(node, m[1]);
          parent.children.splice(index + 1, 1);
        }
      }
    });

    visit(tree, 'text', (node) => {
      if (node.value.includes('{:')) node.value = node.value.replace(ANY_IAL, '');
    });
  };
}
