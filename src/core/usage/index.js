/**
 * @type {Record<string, Record<string, Record<string, string>>>}
 */
export const USAGE = {
    button: {
        variant: {
            cta: 'One step to finish; one per page or dialog',
            primary: 'The main action of a view, always there',
            secondary: 'The second action, beside the main one',
            outlined: 'Alone, or among equal choices',
            ghost: 'Repeats on every row or sits inside content',
            danger: 'What cannot be undone',
        },
    },
    iconButton: {
        variant: {
            quiet: 'Beside content, such as the actions of a row',
            secondary: 'The second tool, beside the main one',
            primary: 'The main tool of a view',
            outlined: 'Alone, or among equal tools',
            danger: 'What cannot be undone',
            active: 'A tool that is switched on',
            plain: 'Inside another control, without a surface',
        },
    },
    badge: {
        variant: {
            neutral: 'No status, or nothing is known',
            primary: 'Stands out in the theme colour, such as New',
            info: 'Worth knowing, no action',
            success: 'Fine: done, paid, active',
            warning: 'Worth a look: pending, due soon',
            danger: 'Wrong: failed, overdue, blocked',
            filled: 'A count that waits for someone, such as unread mail',
        },
    },
    alert: {
        variant: {
            neutral: 'Information without a verdict',
            info: 'Worth knowing, nothing to do',
            success: 'Something went through',
            warning: 'Worth a look before going on',
            danger: 'Something failed or is wrong',
        },
    },
    progress: {
        variant: {
            neutral: 'Quiet, beside other content',
            primary: 'Progress without a verdict',
            success: 'Done, or well within a limit',
            warning: 'Close to a limit',
            danger: 'Over a limit, or failed',
        },
    },
    switch: {
        variant: {
            primary: 'On adds something, such as a notification',
            success: 'On means healthy, such as a running service',
            danger: 'On is a risk, such as maintenance mode',
        },
    },
    optionStrip: {
        variant: {
            segmented: 'One answer out of a few',
            pills: 'Several answers, each a switch of its own',
        },
    },
    select: {
        variant: {
            field: 'A value in a form',
            filter: 'Narrows a list; tinted while set',
        },
    },
    dateTimeField: {
        variant: {
            field: 'A date in a form, shown in an input',
            button: 'A bare trigger; the view writes the date out itself',
        },
    },
};
