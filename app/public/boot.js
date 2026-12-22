// Runs before first paint: Sienna Light unless this visitor chose Dark here. The OS setting is ignored on purpose.
(function () {
  var root = document.documentElement;
  var theme = "light";
  try {
    if (localStorage.getItem("sienna-theme") === "dark") theme = "dark";
  } catch (e) {}
  root.classList.add("js");
  root.dataset.theme = theme;
  if (theme === "dark") {
    document.querySelector('meta[name="theme-color"]').content = "#211813";
    document.querySelector('meta[name="color-scheme"]').content = "dark";
  }
})();
