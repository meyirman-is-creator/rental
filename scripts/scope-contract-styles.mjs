#!/usr/bin/env node
// Изолирует стили в public/docs/html/<contract>.html так, чтобы они
// применялись только внутри контейнера договора. HTML вставляется через
// dangerouslySetInnerHTML (см. contract-viewer.tsx), поэтому глобальные
// селекторы `p`, `h1..h6`, `li`, `.title`, `.subtitle` из Google-Docs
// экспорта раньше переопределяли шрифт всего приложения — включая шапку
// «Условия и политика».
//
// Правило: в каждое `<style>` дописать префикс `.doc-content ` ко всем
// селекторам верхнего уровня и внутри @media / @supports.
// `.doc-content` уже висит на теге <body class="c* doc-content"> внутри
// html-файла — при вставке в React'овский viewer этот класс остаётся на
// корневом элементе разметки.
//
// Пропускаем: at-rules без селекторов (@keyframes, @font-face), уже
// заскопленные селекторы, псевдокласс :root.

import fs from "node:fs/promises";
import path from "node:path";

const SCOPE = ".doc-content";
const FILES = [
  "public/docs/html/rental_main_contract.html",
  "public/docs/html/acceptance_certificate.html",
  "public/docs/html/return_certificate.html",
];

// Разбирает CSS-текст в дерево узлов: rule (selector+block) или at-rule
// (name+params+body|nested). Возвращает массив узлов верхнего уровня.
function parseCss(src) {
  const nodes = [];
  let i = 0;
  const len = src.length;

  const skipWs = () => {
    while (i < len && /\s/.test(src[i])) i++;
  };

  // Пропустить блочный комментарий /* ... */ если стоит здесь.
  const skipComment = () => {
    if (src[i] === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end === -1) {
        i = len;
      } else {
        i = end + 2;
      }
      return true;
    }
    return false;
  };

  // Прочитать «префикс» до `{` или `;`. Возвращает {text, terminator}.
  const readPrefix = () => {
    let start = i;
    while (i < len) {
      const c = src[i];
      if (c === "{" || c === ";") {
        const text = src.slice(start, i).trim();
        const terminator = c;
        i++; // consume { or ;
        return { text, terminator };
      }
      if (c === "/" && src[i + 1] === "*") {
        // сохранить, но перескочить
        const end = src.indexOf("*/", i + 2);
        i = end === -1 ? len : end + 2;
        continue;
      }
      if (c === '"' || c === "'") {
        // string
        const q = c;
        i++;
        while (i < len && src[i] !== q) {
          if (src[i] === "\\") i++;
          i++;
        }
        i++;
        continue;
      }
      i++;
    }
    return { text: src.slice(start).trim(), terminator: null };
  };

  // Прочитать блок `{ ... }` — вернуть содержимое (без внешних скобок).
  const readBlock = () => {
    // предполагаем что '{' уже съедена
    let start = i;
    let depth = 1;
    while (i < len && depth > 0) {
      const c = src[i];
      if (c === "/" && src[i + 1] === "*") {
        const end = src.indexOf("*/", i + 2);
        i = end === -1 ? len : end + 2;
        continue;
      }
      if (c === '"' || c === "'") {
        const q = c;
        i++;
        while (i < len && src[i] !== q) {
          if (src[i] === "\\") i++;
          i++;
        }
        i++;
        continue;
      }
      if (c === "{") depth++;
      else if (c === "}") depth--;
      i++;
    }
    // src[i-1] — это '}'
    return src.slice(start, i - 1);
  };

  while (i < len) {
    skipWs();
    if (i >= len) break;
    if (skipComment()) continue;

    // сохраняем позицию начала для сообщения об ошибке (не нужно)
    const { text: prefix, terminator } = readPrefix();
    if (!prefix && terminator === null) break;

    if (terminator === ";") {
      // at-rule без блока, напр. @charset, @import
      nodes.push({ kind: "at-statement", text: prefix + ";" });
      continue;
    }
    if (terminator === "{") {
      const body = readBlock();
      if (prefix.startsWith("@")) {
        // at-rule c блоком: @media, @keyframes, @supports, @font-face
        const spaceIdx = prefix.search(/\s/);
        const name = spaceIdx === -1 ? prefix : prefix.slice(0, spaceIdx);
        const params = spaceIdx === -1 ? "" : prefix.slice(spaceIdx + 1).trim();
        nodes.push({ kind: "at-rule", name, params, body });
      } else {
        nodes.push({ kind: "rule", selector: prefix, body });
      }
      continue;
    }
    // fallback: терминатор === null (конец файла), выходим
    if (prefix) nodes.push({ kind: "at-statement", text: prefix });
    break;
  }

  return nodes;
}

// Префиксует одиночный селектор `.doc-content `. Если селектор уже
// начинается с `.doc-content`, не трогаем. Псевдоклассы (`:root`,
// `html`, `body`) обрабатываем специально.
function prefixSelector(sel) {
  const s = sel.trim();
  if (!s) return s;
  if (s.startsWith(SCOPE)) return s;
  // :root / html / body → сам скоуп-контейнер, без вложения
  if (s === ":root" || s === "html" || s === "body") return SCOPE;
  // body.xxx / html.xxx → скоуп с той же комбинацией классов
  if (s.startsWith("body.") || s.startsWith("body#") || s.startsWith("body[")) {
    return SCOPE + s.slice(4);
  }
  if (s.startsWith("html.") || s.startsWith("html#") || s.startsWith("html[")) {
    return SCOPE + s.slice(4);
  }
  return `${SCOPE} ${s}`;
}

// Разбить селекторный список по запятым верхнего уровня (не внутри
// скобок или строк).
function splitSelectors(sel) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let j = 0; j < sel.length; j++) {
    const c = sel[j];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && depth === 0) {
      out.push(sel.slice(start, j));
      start = j + 1;
    }
  }
  out.push(sel.slice(start));
  return out;
}

function serialize(nodes, indent = "") {
  const parts = [];
  for (const n of nodes) {
    if (n.kind === "at-statement") {
      parts.push(indent + n.text);
    } else if (n.kind === "at-rule") {
      const inner = transformAtRule(n);
      parts.push(inner);
    } else if (n.kind === "rule") {
      const sels = splitSelectors(n.selector)
        .map(prefixSelector)
        .join(",\n");
      parts.push(`${sels} {${n.body}}`);
    }
  }
  return parts.join("\n");
}

function transformAtRule(node) {
  // node.name уже содержит ведущий `@` (например "@media"), т.к. попал
  // из readPrefix целиком до пробела.
  const header = `${node.name}${node.params ? " " + node.params : ""}`;
  const nameNoAt = node.name.replace(/^@/, "");
  // @font-face, @page, @charset, @import, @namespace: тело не селекторное
  const RAW = new Set([
    "font-face",
    "page",
    "charset",
    "import",
    "namespace",
    "counter-style",
  ]);
  if (RAW.has(nameNoAt)) {
    return `${header} {${node.body}}`;
  }
  // @keyframes: внутри 0% / from / to → не селекторы CSS, не трогаем
  if (nameNoAt === "keyframes" || nameNoAt.endsWith("-keyframes")) {
    return `${header} {${node.body}}`;
  }
  // @media, @supports: рекурсивно
  const innerNodes = parseCss(node.body);
  const innerCss = serialize(innerNodes);
  return `${header} {\n${innerCss}\n}`;
}

// Найти <style>...</style> и заскопить селекторы.
function scopeStyles(html) {
  const re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  return html.replace(re, (match, css) => {
    const nodes = parseCss(css);
    const transformed = serialize(nodes);
    return match.replace(css, "\n" + transformed + "\n");
  });
}

// Заменить `<body ...>...</body>` на `<div ...>...</div>`. При
// dangerouslySetInnerHTML браузер снимает html/head/body теги, поэтому
// класс `.doc-content` с body терялся — без него все `.doc-content`
// селекторы не срабатывали. Div выживает и сохраняет класс.
function rewrapBody(html) {
  return html
    .replace(/<body\b([^>]*)>/i, "<div$1>")
    .replace(/<\/body>/i, "</div>");
}

// Убрать «мобильный шелл» из rental_main_contract.html: экспорт Google
// Docs зачем-то содержит `@media (max-width: 768px)` с
// `.c34 { position: fixed; inset:0; overflow: hidden }` и
// `.c34-scroll { overflow-y: auto }`. Внутри нашего viewer'а это
// создаёт второй скролл-контейнер поверх `.frame`. Разметочный
// `<div class="c34-scroll">` оставляем — без CSS-правил он просто no-op.
function stripMobileShell(css) {
  const marker = "@media (max-width: 768px)";
  const at = css.indexOf(marker);
  if (at === -1) return css;
  // ищем закрывающую `}` учитывая вложенность (внутри есть `.c34 { … }`)
  let i = css.indexOf("{", at);
  if (i === -1) return css;
  let depth = 1;
  i++;
  while (i < css.length && depth > 0) {
    const c = css[i];
    if (c === "{") depth++;
    else if (c === "}") depth--;
    i++;
  }
  return css.slice(0, at) + css.slice(i);
}

// В правилах `.doc-content { ... }` вычистить `-webkit-overflow-scrolling:
// touch;` — это legacy iOS-хинт, вне контекста реального overflow:auto
// иногда триггерит доп-инерцию/зону скролла.
function stripWebkitScrollingHint(css) {
  return css.replace(/\s*-webkit-overflow-scrolling:\s*touch;?/g, "");
}

function cleanStyles(html) {
  return html.replace(
    /<style\b[^>]*>([\s\S]*?)<\/style>/gi,
    (match, css) => match.replace(css, stripWebkitScrollingHint(stripMobileShell(css))),
  );
}

function processHtml(html) {
  return rewrapBody(cleanStyles(scopeStyles(html)));
}

async function main() {
  const repo = process.cwd();
  for (const rel of FILES) {
    const abs = path.join(repo, rel);
    const src = await fs.readFile(abs, "utf8");
    const out = processHtml(src);
    if (out !== src) {
      await fs.writeFile(abs, out, "utf8");
      console.log(`✓ scoped ${rel}`);
    } else {
      console.log(`— unchanged ${rel}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
