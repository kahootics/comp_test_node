import { CLIENT_ID } from "../../shared/client-ids.js";
import { dbLoadRequestEvent, DbLoadRequestEvent } from "./events/db-load-request.js";
import { dbLoadedEvent, DbLoadedEvent } from "./events/db-loaded-event.js";
import { log } from "./logger.js";
import { FalseModal } from "../ui/components/mixin-elements.js";
import { getElementByIdAs } from "../utilities/get-validated-element.js";

const { loadDBButtonId, selectorOptionsId } = CLIENT_ID;

// DB-LOADER ================================================================
const load = getElementByIdAs(HTMLButtonElement, loadDBButtonId);
const selector = getElementByIdAs(HTMLSelectElement, selectorOptionsId);

function _requestDbLoad() {
    const [kind, type, view] = selector.value.split(':');
    if (type) {
        if (kind === 'db')
            return document.dispatchEvent(new DbLoadRequestEvent(dbLoadRequestEvent, { kind, dbType: type }));
        if (kind === 'view' && view)
            return document.dispatchEvent(new DbLoadRequestEvent(dbLoadRequestEvent, { kind, dbType: type, view }));
    }
    throw new Error('expected db type and view/db');
}

export default {
    run: () => load.addEventListener('click', _requestDbLoad),
    stop: () => load.removeEventListener('click', _requestDbLoad)
}