/**
 * Inline-скрипт, который выполняется до hydration и устанавливает data-theme
 * на <html>, чтобы избежать FOUC. Дублирует логику resolveTheme минимально.
 */
export function ThemeScript() {
  const code = `
(function(){
  try {
    var KEY = "azv-theme";
    var raw = localStorage.getItem(KEY) || "auto";
    var mode = raw === "light" || raw === "dark" || raw === "system" || raw === "auto" ? raw : "auto";
    var resolved;
    if (mode === "light" || mode === "dark") {
      resolved = mode;
    } else if (mode === "system") {
      resolved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } else {
      var h = new Date().getHours();
      resolved = (h >= 19 || h < 7) ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-mode", mode);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.setAttribute("data-theme-mode", "auto");
  }
})();
`;
  return (
    <script
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
