export { createMixin } from "./src/create-mixin.js";
export type { MBrand, MixinFn, Constructor } from "./src/create-mixin.js";
export { 
    _throwTypeError,
    _initPrivateProp,
    _initSetPrivateProp,
    _allowPrivateMethod,
    _insertInRegister,
    _getPrivateProp,
    _getterPrivateProp,
    _getPrivateMethod,
    _assertRegistered,
    _setPrivateProp,
    _setterPrivateProp,
    _defReadonlyProp,
    SetOnceWeakMap,
    extendsClass

} from "./src/encapsulation.js";

/**
 * @template {object} T
 * @typedef {import("./src/create-mixin.js").MBrand<T>} MBrand
 */

/**
 * @template {object} T
 * @template {object} C
 * @typedef {import("./src/create-mixin.js").MixinFn<C,T>} MixinFn
 */