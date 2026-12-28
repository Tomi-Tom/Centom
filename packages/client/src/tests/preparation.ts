// jsdom ne mesure rien : on donne à toutes les boîtes la taille d'une scène, sinon rien ne s'étend.
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 700 });
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 500 });

// Ni prévenir quand une boîte change de taille.
window.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// jsdom n'a pas de pointeur : un clic de souris, avec ce que le jeu lit en plus.
if (typeof window.PointerEvent === 'undefined') {
  class Pointeur extends MouseEvent {
    readonly pointerId: number;
    readonly isPrimary: boolean;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
      this.isPrimary = init.isPrimary ?? true;
    }
  }
  window.PointerEvent = Pointeur as unknown as typeof PointerEvent;
}
