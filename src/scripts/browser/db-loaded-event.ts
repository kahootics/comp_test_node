

interface dbLoadedEventInit extends EventInit {
    loaded: string;
}
export const dbLoadedEvent: 'dbLoadedEvent' = 'dbLoadedEvent';
/**
 * Event emitted by thtet.
 */
export class DbLoadedEvent extends Event implements dbLoadedEventInit {
    readonly #loaded: string;
    get loaded() { return this.#loaded; }
    constructor(type: typeof dbLoadedEvent, eventInitDict: dbLoadedEventInit) {
        super(type, eventInitDict);
        this.#loaded = eventInitDict.loaded;
    }
}

declare global {
    interface HTMLElementEventMap {
        [dbLoadedEvent]: DbLoadedEvent;
    }
}
declare global {
    interface DocumentEventMap {
        [dbLoadedEvent]: DbLoadedEvent;
    }
}