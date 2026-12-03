import { demoLogin } from "../api/auth.js";

document.addEventListener('DOMContentLoaded', () => {
    initializeIndexPage();
});

function initializeIndexPage() {
    if (history.scrollRestoration) { 
        history.scrollRestoration = 'manual'; 
        window.scrollTo(0,0);
    }

    setupStickyHeader();
    setupRotatingHeroText();
    setupCopyCodeButton();
    setupDemoWorkspaceButton();
}

function setupStickyHeader() {
    const header = document.querySelector('.index-header');

    if (!header) return;

    function syncScrollState() {
        header.classList.toggle('scrolled', window.scrollY > 10);
    }
    syncScrollState();
    window.addEventListener('scroll', syncScrollState, {passive: true});
}

const subjects = ['Organic Chemistry', 'midterms', 'English Literature','Data Structures', 'finals','Pathophysiology', 'World History']

function setupRotatingHeroText() {
    const rotatingSubject = document.getElementById('rotating-subject');

    if (!rotatingSubject) return;

    let currentIndex = 0;

    function rotateSubject() {
        rotatingSubject.classList.add('fade-out');

        setTimeout(() => {
            
            rotatingSubject.textContent = subjects[currentIndex];
            currentIndex = (currentIndex + 1) % subjects.length;

            rotatingSubject.classList.remove('fade-out');
            rotatingSubject.classList.add('snap-bottom');

            void rotatingSubject.offsetWidth;

            rotatingSubject.classList.remove('snap-bottom');
        }, 300)
       
    }

    setInterval(rotateSubject, 2000);
}

function setupCopyCodeButton() {
    let copyTimeout = null;

    const copyBtn = document.getElementById('demo-join-code-btn');
    const btnText = document.getElementById('copy-text');

    const copyIconContainer = document.getElementById('icon-container');
    
    const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2">
    </rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
    </svg>`;

    const checkIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`

    if(!copyBtn) return;

    copyBtn.addEventListener('click', async () => {
        const code = copyBtn.dataset.code;

        try {
            await navigator.clipboard.writeText(code); 
            btnText.textContent = 'Copied!';
            copyIconContainer.innerHTML = checkIcon;

            clearTimeout(copyTimeout);
            copyTimeout = setTimeout(() => {
                btnText.textContent = 'Copy code';
                copyIconContainer.innerHTML = copyIcon;
            }, 1500)
        } catch (error) {
            console.error('Unable to copy join code:', error);
        }
    });
}

function setupDemoWorkspaceButton() {
    // get workspace buttons
    const sampleBtns = document.querySelectorAll('.sample-btn');

    sampleBtns.forEach((button) => {
        button.addEventListener('click', async () => {
            try {
                sampleBtns.forEach(b => {
                    b.disabled = true;
                    b.textContent = "Entering workspace...";
                });
                await demoLogin();
                window.location.href = '/dashboard.html';
                
            } catch (error) {
                sampleBtns.forEach(b => {
                    b.disabled = false;
                    b.textContent = "Explore workspace";
                })
                console.error('Unable to log in to demo workspace:', error);
            }
        })
    })
}