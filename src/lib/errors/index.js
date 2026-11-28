export { 
    IllegalArgumentError, IllegalStateError, IllegalAccessError,
    NullPointerError, NotFoundError, FileNotFoundError, DirectoryNotFoundError,
    ValidationError, DuplicateKeyError, DuplicateOperationError,
    ConfigurationError, UnsupportedOperationError
} from "./src/common-errors.js"
export {
    SingletonNotInitializedError, SingletonDuplicateError,
    PrivateConstructorError, OperationFailedError
} from "./src/specialized-errors.js"