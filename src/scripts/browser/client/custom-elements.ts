import { CUSTOM_TAGS } from "../../shared/client-custom-elements-tags.js";
import { DynamicSelector } from "../ui/components/false/dynamic-selector.js";
import { FalseSelectDropdown } from "../ui/components/false/false-select-dropdown.js";
import { FalseSelect } from "../ui/components/false/false-select.js";
// Needed global definitions for base custom elements
import {} from "../ui/components/mixin-elements.js";

//import type { Expandable } from "./ui/mixins/add_behaviour/expandable.mixin.js";
//import { Carousel } from "./ui/components/carousel.js";
const { falseSelectDropdown, falseSelect, dynamicSelector, carousel, falseModal } = CUSTOM_TAGS;
/* Other customn elements are defined in mixin-elements.js imported above */
customElements.define(dynamicSelector, DynamicSelector);
customElements.define(falseSelectDropdown, FalseSelectDropdown);
customElements.define(falseSelect, FalseSelect);

// required to make this a module
export {};