/* The editor must not open inside another site's page, where clicks could be hijacked. */
if (window.top !== window.self) {
  window.stop();
  document.documentElement.textContent = "Откройте редактор в отдельной вкладке.";
}
