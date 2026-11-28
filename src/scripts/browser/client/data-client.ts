// To bundle custom elements along
import {} from "./custom-elements.js";
import { log } from "./logger.js";
import dbSelector from "./db-selector.js";
import dbLoader from "./db-loader.js";
import { lun } from "./editable-field-creator.js";

log('Script running...')

dbSelector.run();
dbLoader.run();
lun()