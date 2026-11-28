

export type ServerMessage<R> =
    | { success: true; data: R }
    | { success: false; error: { name: string, message: string } };

