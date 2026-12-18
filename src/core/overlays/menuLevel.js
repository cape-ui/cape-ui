const SUBMENU_CLOSE_DELAY = 150;

export function createMenuLevel(root) {
    let openSubmenu = null;
    let closeTimer = null;

    function cancelClose() {
        clearTimeout(closeTimer);
        closeTimer = null;
    }

    return {
        root,
        openSub(submenu) {
            cancelClose();

            if (openSubmenu && openSubmenu !== submenu) {
                openSubmenu.close();
            }

            openSubmenu = submenu;
        },
        subClosed(submenu) {
            if (openSubmenu === submenu) {
                openSubmenu = null;
            }
        },
        pointerEnteredItem(el) {
            cancelClose();

            if (!openSubmenu || openSubmenu.el?.contains(el)) {
                return;
            }

            const leaving = openSubmenu;

            closeTimer = setTimeout(() => {
                if (openSubmenu === leaving) {
                    leaving.close();
                }
            }, SUBMENU_CLOSE_DELAY);
        },
        holdSub: cancelClose,
    };
}
