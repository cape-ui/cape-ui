export function memo(compute) {
    let inputs = null;
    let value;

    return (...next) => {
        if (!inputs || next.length !== inputs.length || next.some((input, index) => !Object.is(input, inputs[index]))) {
            value = compute(...next);
            inputs = next;
        }

        return value;
    };
}
