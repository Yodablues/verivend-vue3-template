import { ref, onMounted, onUnmounted } from 'vue';

/**
 * Example composable demonstrating the pattern.
 * Replace with your own composables.
 */
export function useExample() {
  const windowWidth = ref<number>(window.innerWidth);

  function handleResize(): void {
    windowWidth.value = window.innerWidth;
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize);
  });

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
  });

  return { windowWidth };
}
