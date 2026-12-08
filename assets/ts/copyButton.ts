const copyText = 'Copy';
const copiedText = 'Copied!';

export const renderCopyButton = function () {
    const codeBlocks = document.querySelectorAll('.article-post .highlight');
    codeBlocks.forEach((codeBlock) => {
        const pre = codeBlock.getElementsByTagName('pre');
        if (!pre.length) return;

        const copyButton = document.createElement('button');
        copyButton.type = 'button';
        copyButton.textContent = copyText;
        copyButton.classList.add('copyCodeButton');
        codeBlock.appendChild(copyButton);

        const code = (pre.length > 1 ? pre[1].textContent : pre[0].textContent) || '';

        copyButton.addEventListener('click', () => {
            navigator.clipboard.writeText(code)
                .then(() => {
                    copyButton.textContent = copiedText;
                    setTimeout(() => {
                        copyButton.textContent = copyText;
                    }, 1200);
                })
                .catch((err) => {
                    console.error('Copy failed:', err);
                });
        });
    });
};
