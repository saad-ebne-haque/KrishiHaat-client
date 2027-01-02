export const THEME_STORAGE_KEY = "krishihaat-theme";

export const THEME_INIT_SCRIPT = `
try {
  const savedTheme = window.localStorage.getItem("${THEME_STORAGE_KEY}");
  document.documentElement.dataset.theme =
    savedTheme === "dark" ? "dark" : "light";
} catch (error) {
  console.error("Could not restore the saved theme preference.", error);
  document.documentElement.dataset.theme = "light";
}
`;
