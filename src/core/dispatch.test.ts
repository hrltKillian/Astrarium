import { describe, expect, it } from 'vitest';
import { dispatch, type Handlers } from './dispatch';

type Event = { type: 'add'; amount: number } | { type: 'reset' } | { type: 'ignored' };

describe('dispatch', () => {
  it('calls the handler of the item type with the narrowed item', () => {
    const total = { value: 1 };
    const handlers: Handlers<Event, typeof total> = {
      add: (event, context) => {
        context.value += event.amount;
      },
      reset: (_event, context) => {
        context.value = 0;
      },
    };
    dispatch(handlers, { type: 'add', amount: 4 }, total);
    expect(total.value).toBe(5);
    dispatch(handlers, { type: 'ignored' }, total);
    expect(total.value).toBe(5);
    dispatch(handlers, { type: 'reset' }, total);
    expect(total.value).toBe(0);
  });
});
