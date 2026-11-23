// To bundle custom elements along
import {} from "./custom-elements.js";
import { log } from "./logger.js";
import { run } from "./db-load.js";
import { lun } from "./add-editable-field.js";

log('Script running...')

run();
lun()