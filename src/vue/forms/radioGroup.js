export const RADIO_GROUP_KEY = Symbol('cape-ui.radioGroup');

let sequence = 0;

export function nextRadioGroupName() {
    sequence += 1;

    return `cape-radio-group-${sequence}`;
}
