if (location.protocol === "http:" && ["boburism.uz", "www.boburism.uz"].includes(location.hostname)) {
  location.replace("https://boburism.uz" + location.pathname + location.search + location.hash);
}
/* The editor must not open inside another site's page, where clicks could be hijacked. */
if (window.top !== window.self) {
  window.stop();
  document.documentElement.textContent = "Откройте редактор в отдельной вкладке.";
}
