let queue: Promise<unknown> = Promise.resolve();

export const getQueued = <Value>(action: () => Promise<Value>): Promise<Value> => {
  const queued = queue.then(action, action);
  queue = queued.catch(() => undefined);
  return queued;
};
