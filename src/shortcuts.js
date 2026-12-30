// On a development iPad, allow a tap instead of requiring a hardware keyboard.
const tapShortcuts =
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get("dev") === "1";

export function isDevShortcut(event) {
  return import.meta.env.DEV && (event.shiftKey || tapShortcuts);
}
