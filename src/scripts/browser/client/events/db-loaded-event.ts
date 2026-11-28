import type { DbLoaderShape } from "./db-load-request.js";


type dbLoadedEventInit = EventInit & DbLoaderShape
export const dbLoadedEvent: 'dbLoadedEvent' = 'dbLoadedEvent';
/**
 * Event emitted by thtet.
 */
export class DbLoadedEvent extends Event {
    readonly loaded: DbLoaderShape;
    constructor(type: typeof dbLoadedEvent, eventInitDict: dbLoadedEventInit) {
        super(type, eventInitDict);
        this.loaded = Object.freeze(eventInitDict.kind === 'db' ? {
            dbType: eventInitDict.dbType,
            kind: eventInitDict.kind
        } : {
            dbType: eventInitDict.dbType,
            kind: eventInitDict.kind,
            view: eventInitDict.view
        });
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