// Empties inline <script> elements so the release link check doesn't read URLs inside JavaScript.
// HTML parsers accept end tags with whitespace or attributes (`</script >`, `</SCRIPT\n foo>`),
// so the end-tag pattern accepts them too. Otherwise one script could swallow links up to the next.
export function stripScriptBodies(html) {
  return html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script\b[^>]*>/gi, '$1</script>');
}
