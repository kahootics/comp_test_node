import { CLIENT_ID } from "../../shared/client-ids.js";
import { getElementByIdAs } from "../utilities/get-validated-element.js";
import { CUSTOM_TAGS } from "../../shared/client-custom-elements-tags.js";
// to force intellisense to read custom elements global declarations
import type { FalseModal } from "../ui/components/mixin-elements.js"; 

//customElements.define(carousel, Carousel);
//log('Custom elements initialized correctly');
// Complement Log ===============================================
const logger = getElementByIdAs(HTMLDivElement, CLIENT_ID.loggerId);
const currentLog = document.createElement('div');
currentLog.setAttribute('role', 'log');
currentLog.id = 'current-log';
const showFullLogBt = document.createElement('button');
showFullLogBt.textContent = 'Show Full Log';
showFullLogBt.type = 'button';
logger.append(currentLog, showFullLogBt);
const oldLogs = document.createElement('ol');
interface LogEntry {
    time: Date;
    message: string;
    subject?: Element;
}
const Logs: LogEntry[] = [];
export function log(message: string, subject?: Element) {

    Logs[Logs.length - 1]?.subject?.removeAttribute('aria-describedby');

    const time = new Date();
    const timestamp = `[${time.getHours() > 9 ? time.getHours() : '0' + time.getHours()}:${time.getMinutes() > 9 ? time.getMinutes() : '0' + time.getMinutes()}:${time.getSeconds() > 9 ? time.getSeconds() : '0' + time.getSeconds()}]`;
    currentLog.textContent = message;
    subject?.setAttribute('aria-describedby', currentLog.id);

    const newEntry = document.createElement('li');
    const newStamp = document.createElement('span');
    newStamp.textContent = timestamp;
    newEntry.textContent = ` ${message}`;
    newEntry.prepend(newStamp);

    oldLogs.append(newEntry);
    console.log(message);
    Logs.push({ time, message, subject });
}
const fullLog = document.createElement(CUSTOM_TAGS.falseModal);
logger.append(fullLog);
fullLog.append(oldLogs);
fullLog.addController(showFullLogBt, { toggleOnClick: true });
