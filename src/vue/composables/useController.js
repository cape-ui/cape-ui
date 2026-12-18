import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';

/**
 * Binds a framework-free controller from the core to Vue: its view becomes a computed that
 * follows both the controller's own state and the reactive settings its `read` touches, and
 * the controller learns of each change of a setting it observes.
 */
export function useController(create, host) {
    const controller = create({ ...host, afterRender: nextTick });
    const version = shallowRef(0);
    const stop = controller.subscribe(() => {
        version.value++;
    });

    if (controller.observed) {
        watch(() => controller.observed(), () => controller.sync());
    }

    onMounted(() => controller.mount?.());

    onBeforeUnmount(() => {
        stop();
        controller.destroy?.();
    });

    const view = computed(() => {
        version.value;

        return controller.view();
    });

    return { controller, view };
}
