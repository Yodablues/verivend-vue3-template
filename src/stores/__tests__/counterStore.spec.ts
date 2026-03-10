import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useCounterStore } from '@/stores/counterStore';

describe('useCounterStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should initialize with count 0', () => {
    const store = useCounterStore();
    expect(store.count).toBe(0);
  });

  it('should increment count', () => {
    const store = useCounterStore();
    store.increment();
    expect(store.count).toBe(1);
  });

  it('should decrement count', () => {
    const store = useCounterStore();
    store.decrement();
    expect(store.count).toBe(-1);
  });

  it('should compute doubleCount', () => {
    const store = useCounterStore();
    store.increment();
    store.increment();
    expect(store.doubleCount).toBe(4);
  });

  it('should reset count', () => {
    const store = useCounterStore();
    store.increment();
    store.increment();
    store.reset();
    expect(store.count).toBe(0);
  });
});
