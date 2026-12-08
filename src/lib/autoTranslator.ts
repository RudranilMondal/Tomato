import { AppLanguage, translatePhrase } from './i18n';

const originalTextMap = new WeakMap<Text, string>();
const originalPlaceholderMap = new WeakMap<Element, string>();
const originalTitleMap = new WeakMap<Element, string>();

let activeObserver: MutationObserver | null = null;
let isApplying = false;

function translateTextNode(node: Text, lang: AppLanguage) {
  if (!node.parentElement) return;
  const tag = node.parentElement.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;

  if (!originalTextMap.has(node)) {
    originalTextMap.set(node, node.nodeValue || '');
  }
  const original = originalTextMap.get(node) || '';
  if (!original.trim()) return;

  const next = lang === 'en' ? original : translatePhrase(original, lang);
  if (node.nodeValue !== next) {
    node.nodeValue = next;
  }
}

function translateElementAttrs(el: Element, lang: AppLanguage) {
  const placeholder = el.getAttribute('placeholder');
  if (placeholder !== null) {
    if (!originalPlaceholderMap.has(el)) {
      originalPlaceholderMap.set(el, placeholder);
    }
    const orig = originalPlaceholderMap.get(el) || '';
    const next = lang === 'en' ? orig : translatePhrase(orig, lang);
    if (placeholder !== next) el.setAttribute('placeholder', next);
  }

  const title = el.getAttribute('title');
  if (title !== null) {
    if (!originalTitleMap.has(el)) {
      originalTitleMap.set(el, title);
    }
    const orig = originalTitleMap.get(el) || '';
    const next = lang === 'en' ? orig : translatePhrase(orig, lang);
    if (title !== next) el.setAttribute('title', next);
  }
}

export function applyDomTranslations(lang: AppLanguage, root: HTMLElement | null = document.getElementById('root')) {
  if (!root || isApplying) return;
  isApplying = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let current: Node | null = walker.currentNode;
    while (current) {
      if (current.nodeType === Node.TEXT_NODE) {
        translateTextNode(current as Text, lang);
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        translateElementAttrs(current as Element, lang);
      }
      current = walker.nextNode();
    }
  } finally {
    isApplying = false;
  }
}

export function startDomTranslationObserver(getLang: () => AppLanguage): () => void {
  const root = document.getElementById('root');
  if (!root) return () => {};

  if (activeObserver) {
    activeObserver.disconnect();
  }

  activeObserver = new MutationObserver(() => {
    if (isApplying) return;
    const lang = getLang();
    if (lang !== 'en') {
      applyDomTranslations(lang, root);
    }
  });

  activeObserver.observe(root, {
    childList: true,
    subtree: true,
    characterData: true
  });

  return () => {
    activeObserver?.disconnect();
    activeObserver = null;
  };
}
