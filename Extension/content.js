function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji ao0 v7 T-I-atl L3 ai-reply-button';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}

function getEmailContent() {
    const selectors = [
        '.h7',
        '.a3s.ail',
        '.gmail_quote',
        '[role="presentation"]'
    ];

    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if (content) {
            return content.innerText.trim();
        }
    }
    return 'null';
}

function findComposeToolbar() {
    const selectors = [
        '.btC',
        '.aDh',
        '.dC',
        '[role="toolbar"]',
        '.gU.Up'
    ];

    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if (toolbar) return toolbar;
    }
    return null;
}

function injectButton() {
    const existingButton = document.querySelector('.ai-reply-button');
    if (existingButton) existingButton.remove();

    const toolbar = findComposeToolbar();
    if (!toolbar) {
        console.log("Toolbar not found.");
        return;
    }

    const button = createAIButton();

    button.addEventListener('click', () => {
        button.innerHTML = 'Generating...';
        button.style.opacity = "0.6";

        const emailContent = getEmailContent();

        chrome.runtime.sendMessage(
            {
                type: "GENERATE_EMAIL",
                payload: {
                    emailContent: emailContent,
                    tone: "professional"
                }
            },
            (response) => {
                button.innerHTML = 'AI Reply';
                button.style.opacity = "1";

                if (!response || !response.success) {
                    alert("Failed to generate reply.");
                    return;
                }

                const generatedReply = response.data;

                const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');
                if (composeBox) {
                    composeBox.focus();
                    document.execCommand("insertText", false, generatedReply);
                }
            }
        );
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = [...mutation.addedNodes];
        const hasComposeElements = addedNodes.some(node =>
            node.nodeType === 1 && 
            (node.matches('.aDh, .btC, [role="dialog"]') || node.querySelector('.aDh, .btC, [role="dialog"]'))
        );

        if (hasComposeElements) {
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, { childList: true, subtree: true });
