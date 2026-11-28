import './commands';

// Ignora exceções não capturadas do React Native Web / React Navigation que não afetam os testes
Cypress.on('uncaught:exception', (err, runnable) => {
  return false;
});

// Polyfills e mocks para ambiente de teste Web / Headless
Cypress.on('window:before:load', (win) => {
  // Polyfills para variáveis globais e componentes JSX bare na build web
  win.feedback = null;
  win.setFeedback = () => {};
  win.FeedbackBanner = function FeedbackBanner() {
    return null;
  };
  win.ConfirmModal = function ConfirmModal() {
    return null;
  };

  // Mock automático para upload de foto de devolução no Expo Web (suporte completo headless)
  const origAppend = win.Node.prototype.appendChild;
  win.Node.prototype.appendChild = function (child) {
    const res = origAppend.call(this, child);
    if (child && child.tagName === 'INPUT' && child.type === 'file') {
      try {
        // Imagem JPEG real de 1x1 pixel válida para o decodificador Image / FileReader
        const base64Data = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
        const byteCharacters = win.atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new win.Blob([byteArray], { type: 'image/jpeg' });
        const fakeFile = new win.File([blob], 'devolucao-qa.jpg', { type: 'image/jpeg' });

        Object.defineProperty(child, 'files', {
          get: () => [fakeFile],
          configurable: true
        });

        setTimeout(() => {
          child.dispatchEvent(new win.Event('change', { bubbles: true }));
        }, 50);
      } catch (e) {
        // Fallback silencioso
      }
    }
    return res;
  };
});
