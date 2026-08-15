/**
 * 轻量 Markdown → HTML 解析器
 * 覆盖 AI 服务最常见的 Markdown 输出格式：
 *   - # / ## / ### 标题
 *   - **粗体**、*斜体*、~~删除线~~
 *   - `行内代码`、```代码块```
 *   - [文字](链接)
 *   - - 无序列表、1. 有序列表
 *   - > 引用
 *   - --- 分隔线
 *   - 空行分段、单换行变 <br/>
 *
 * 输出 HTML 是安全的纯文本（用户输入 / AI 输出经 HTML 实体转义后拼接），
 * 适合直接喂给 <rich-text> 组件。
 */

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 行内格式：粗体 / 斜体 / 删除线 / 行内代码 / 链接
 * 在 HTML 实体转义后的字符串上做替换（不会破坏标签）
 */
function renderInline(text) {
  // 行内代码（先处理，避免与粗体冲突）
  text = text.replace(/`([^`\n]+?)`/g, function (_, code) {
    return '<code class="ai-md-code">' + code + '</code>';
  });

  // 链接 [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
    // 仅允许 http(s) 链接，避免 javascript:
    var safeUrl = /^(https?:\/\/|\/)/i.test(url) ? url : '#';
    return '<a class="ai-md-link" href="' + safeUrl + '">' + label + '</a>';
  });

  // 粗体 **text**  或  __text__
  text = text.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_\n]+?)__/g, '<strong>$1</strong>');

  // 斜体 *text*  或  _text_  （避免吃掉 ** 和 __）
  text = text.replace(/(^|[^\*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
  text = text.replace(/(^|[^_])_([^_\n]+?)_(?!_)/g, '$1<em>$2</em>');

  // 删除线 ~~text~~
  text = text.replace(/~~([^~\n]+?)~~/g, '<del>$1</del>');

  return text;
}

/**
 * 主入口：Markdown → HTML
 * 适用于 <rich-text nodes="{{html}}">
 */
function markdownToHtml(md) {
  if (!md) return '';
  var src = String(md).replace(/\r\n?/g, '\n').trim();
  var lines = src.split('\n');
  var out = [];
  var i = 0;

  // 状态：当前块
  var inUl = false;  // 无序列表
  var inOl = false;  // 有序列表
  var inCode = false; // 代码块
  var codeBuf = [];

  function closeLists() {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  }
  function closeCode() {
    if (inCode) {
      out.push('<pre class="ai-md-pre"><code class="ai-md-codeblock">' + escapeHtml(codeBuf.join('\n')) + '</code></pre>');
      inCode = false;
      codeBuf = [];
    }
  }

  while (i < lines.length) {
    var line = lines[i];

    // 代码块 ```
    if (/^```/.test(line)) {
      if (inCode) {
        closeCode();
        i++;
        continue;
      }
      closeLists();
      inCode = true;
      codeBuf = [];
      i++;
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      i++;
      continue;
    }

    // 空行：结束列表 / 段落
    if (/^\s*$/.test(line)) {
      closeLists();
      i++;
      continue;
    }

    // 分隔线 ---
    if (/^\s*-{3,}\s*$/.test(line)) {
      closeLists();
      out.push('<hr class="ai-md-hr"/>');
      i++;
      continue;
    }

    // 标题 # / ## / ###
    var hMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (hMatch) {
      closeLists();
      var level = hMatch[1].length;
      out.push('<h' + level + ' class="ai-md-h' + level + '">' + renderInline(escapeHtml(hMatch[2])) + '</h' + level + '>');
      i++;
      continue;
    }

    // 引用 >
    if (/^>\s?/.test(line)) {
      closeLists();
      var quote = line.replace(/^>\s?/, '');
      out.push('<blockquote class="ai-md-quote">' + renderInline(escapeHtml(quote)) + '</blockquote>');
      i++;
      continue;
    }

    // 无序列表 - 或 *
    var ulMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (ulMatch) {
      if (inOl) { out.push('</ol>'); inOl = false; }
      if (!inUl) { out.push('<ul class="ai-md-ul">'); inUl = true; }
      out.push('<li>' + renderInline(escapeHtml(ulMatch[1])) + '</li>');
      i++;
      continue;
    }

    // 有序列表 1.
    var olMatch = /^\s*\d+\.\s+(.+)$/.exec(line);
    if (olMatch) {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (!inOl) { out.push('<ol class="ai-md-ol">'); inOl = true; }
      out.push('<li>' + renderInline(escapeHtml(olMatch[1])) + '</li>');
      i++;
      continue;
    }

    // 普通段落：合并连续行（直到空行 / 列表 / 标题 / 引用 / 分隔线）
    closeLists();
    var paraLines = [line];
    i++;
    while (i < lines.length) {
      var nxt = lines[i];
      if (/^\s*$/.test(nxt)) break;
      if (/^#{1,3}\s/.test(nxt)) break;
      if (/^>\s?/.test(nxt)) break;
      if (/^\s*[-*]\s+/.test(nxt)) break;
      if (/^\s*\d+\.\s+/.test(nxt)) break;
      if (/^\s*-{3,}\s*$/.test(nxt)) break;
      if (/^```/.test(nxt)) break;
      paraLines.push(nxt);
      i++;
    }
    var para = paraLines.join('\n');
    // 单换行 → <br/>；多换行已在段间空行处理
    para = para.split('\n').map(function (p) { return renderInline(escapeHtml(p)); }).join('<br/>');
    out.push('<p class="ai-md-p">' + para + '</p>');
  }

  closeLists();
  closeCode();

  return out.join('');
}

module.exports = {
  markdownToHtml: markdownToHtml,
  escapeHtml: escapeHtml,
};
