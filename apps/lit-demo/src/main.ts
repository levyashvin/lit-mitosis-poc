import '@lit-mitosis-poc/react-lit';
import '@lit-mitosis-poc/ui/lit';

window.addEventListener('loan-apply', (event) => {
  console.log('[Standalone Host] loan-apply:', (event as CustomEvent).detail);
});
