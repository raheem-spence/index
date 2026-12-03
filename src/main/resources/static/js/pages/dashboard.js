import { fetchDashboardCourses } from "../api/courses.js";
import { loadDashboardNotes, } from "../api/notes.js";
import { formatRelativeTime,  getCourseInitials, formatJoinCode, copyToClipboard} from "../utilities.js";
import { loadCurrentUser, renderJoinCourseModal, renderCreateCourseModal, initializeSaveNoteButton} from "../script.js";

// ---------- Configuration ---------- 
const baseCourseUrl = '/course-detail.html';

// ---------- DOM Elements ---------- 
const dashboardContainer = document.getElementById('dashboard-container');
const dashboardTitle = document.getElementById('dashboard-title');
const dashboardMessage = document.getElementById('dashboard-msg');
const createClsBtn = document.getElementById('create-cls-btn');
const joinBtn = document.getElementById('join-btn');
const BOOKMARK = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" 
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" 
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z">
                </path>
                </svg>`;

const allNotesLink = document.getElementById('all-notes-link');
const coursesGrid = document.getElementById('courses-grid');

const notesSection = document.getElementById('notes-section');
const notesList = document.getElementById('notes-list');

const emptyJoinBtn = document.getElementById('empty-join-btn');
const emptyCreateBtn = document.getElementById('empty-create-btn');

const emptyDashboardState = document.getElementById('dashboard-empty-state');
const emptyNotesState = document.getElementById('notes-empty-state');

const emptyDashboardTitle = document.getElementById('empty-dashboard-title');

let recentNotes = null;
let dashboardCourses = null;


async function initializeDashboard() {

    if (createClsBtn) {
        createClsBtn.addEventListener('click', () => {
            const modal = renderCreateCourseModal(refreshDashboard);
            document.body.append(modal);
            modal.showModal();
            document.body.style.overflow = 'hidden';
        });
    }

    if (joinBtn) {
        joinBtn.addEventListener('click', () => {
            const modal = renderJoinCourseModal(refreshDashboard);
            document.body.append(modal);
            modal.showModal();
            document.body.style.overflow = 'hidden';
        });
    }

    // empty state buttons
    if (emptyCreateBtn) {
        emptyCreateBtn.addEventListener('click', () => {
            const modal = renderCreateCourseModal(refreshDashboard);
            document.body.append(modal);
            modal.showModal();
            document.body.style.overflow = 'hidden';
        });
    }

    if (emptyJoinBtn) {
        emptyJoinBtn.addEventListener('click', () => {
            const modal = renderJoinCourseModal(refreshDashboard);
            document.body.append(modal);
            modal.showModal();
            document.body.style.overflow = 'hidden';
        });
    }




    // Show user info
    const user = await loadCurrentUser();

    const isDismissed = sessionStorage.getItem('demo_banner_dismissed');

    if (user?.email === 'alex.rivera@bates.edu' && !isDismissed) {
        const banner = document.getElementById('demo-banner');
        const bannerCloseBtn = document.getElementById('close-banner-btn');

        if (banner && bannerCloseBtn) {
            banner.classList.remove('hidden');

            bannerCloseBtn.addEventListener('click', () => {
                banner.classList.add('hidden');
                sessionStorage.setItem('demo_banner_dismissed', 'true');
            })
        }

    }
    dashboardMessages(user, dashboardTitle, emptyDashboardTitle, dashboardMessage);

    await refreshDashboard();
}

function renderDashboard() {

    const hasCourses = Boolean(dashboardCourses && dashboardCourses.length > 0);
    const hasNotes = Boolean(recentNotes && recentNotes.length > 0);

    if (!hasCourses) {
        emptyDashboardState.classList.remove('hidden');
        dashboardContainer.classList.add('hidden');
    } else {
        dashboardContainer.classList.remove('hidden');
        emptyDashboardState.classList.add('hidden');
        renderDashboardCourses(coursesGrid, dashboardCourses);

        if (hasNotes) {
            emptyNotesState.classList.add('hidden');
            notesList.classList.remove('hidden');
            allNotesLink.classList.remove('hidden');
            renderDashboardNotes(notesSection);
        } else {
            emptyNotesState.classList.remove('hidden');
            allNotesLink.classList.add('hidden');
            notesList.classList.add('hidden');
        }
        
    }
}


// ---------- Initialization ---------- 

// ---------- Dashboard ----------
function renderDashboardCourses(coursesGrid, dashboardCourses) {
    const folderIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" 
                                    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" 
                                    class="lucide lucide-folder preview-icon"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 
                                    0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`;
    const copyIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" 
                        fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" 
                        class="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2">
                        </rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
                        </svg>`;

    coursesGrid.replaceChildren();
    if (dashboardCourses.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.textContent = "You have no courses yet...";
        coursesGrid.appendChild(emptyMsg);
    } else {
     
        for (const course of dashboardCourses) {
        
            const monogram = getCourseInitials(course.name);
            const monogramSpan = document.createElement('span');
            const badgeContent = monogram ? monogram : folderIconSvg;
            monogramSpan.innerHTML = badgeContent;

            const courseATag = document.createElement('a');
            const courseCard = document.createElement('article');
            
            const cardHeader = document.createElement('div');
            const courseNameDiv = document.createElement('div');
            const courseName = document.createElement('p');
            const courseSchool = document.createElement('p');
           
            const courseMetaDataDiv = document.createElement('div');
            const courseCode = document.createElement('button');
            const copyIconDiv = document.createElement('div');
            copyIconDiv.innerHTML = copyIconSvg;
            const courseMetaData = document.createElement('div');
            const courseMembersDiv = document.createElement('div');
            const courseMembers = document.createElement('p');
            const courseNotesDiv = document.createElement('div');
            const courseNotes = document.createElement('p');

            const memberSvgContainer = document.createElement('div');
            const memberSvgString = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" 
                                    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" 
                                    stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users" style="color: var(--muted-foreground);"><circle cx="9" cy="7" r="4">
                                    </circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                    </svg>`;

            const notesSvgContainer = document.createElement('div');
            const notesSvgString = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" 
                                    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" 
                                    stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text" 
                                    style="color: var(--muted-foreground);"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4">
                                    </path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path>
                                    </svg>`;

            memberSvgContainer.innerHTML = memberSvgString;
            notesSvgContainer.innerHTML = notesSvgString;
            courseATag.href = `${baseCourseUrl}?id=${course.id}&from=dashboard`;

            courseCard.dataset.id = course.id;

            const formattedCode = formatJoinCode(course.joinCode);

            courseCode.textContent = formattedCode;
            courseSchool.textContent = course.school;

            courseMembers.textContent = course.memberCount;
            courseNotes.textContent = course.noteCount;

            copyIconDiv.classList.add('copy-icon-svg');
            courseCode.classList.add('course-code');
            monogramSpan.classList.add('monogram');
            courseSchool.classList.add('school', 'truncate');
            cardHeader.classList.add('card-header');
            courseNameDiv.classList.add('course-name-div');
            courseCard.classList.add('course-card');
            courseName.classList.add('course-name', 'truncate');
            courseMetaData.classList.add('course-meta-data');
            courseMembersDiv.classList.add('course-meta-data-div');
            courseNotesDiv.classList.add('course-meta-data-div');
            courseATag.classList.add('course-a-tag');
            courseMetaDataDiv.classList.add('course-card-footer');


            courseName.textContent = course.name;

            courseCode.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                copyToClipboard(copyIconDiv, copyIconSvg, formattedCode);
            })

            courseNameDiv.append(courseName, courseSchool);
            cardHeader.append(monogramSpan, courseNameDiv);
            courseNotesDiv.append(notesSvgContainer, courseNotes);

            courseMembersDiv.append(memberSvgContainer, courseMembers);

            courseMetaData.append(courseMembersDiv, courseNotesDiv);
            courseCode.append(copyIconDiv);
            courseMetaDataDiv.append(courseMetaData, courseCode);
            courseCard.append(cardHeader, courseMetaDataDiv);
            courseATag.append(courseCard);
            coursesGrid.appendChild(courseATag);
        }
    }
}

function renderDashboardNotes(notesSection) {

    notesList.replaceChildren();

    for (const note of recentNotes) {
        const noteItem = document.createElement('li');
        noteItem.dataset.id = note.id;
        noteItem.classList.add('note-list-element');

        const noteATag = document.createElement('a');
        noteATag.href = `/note-detail.html?id=${note.id}&from=dashboard`;

        const noteOwnerClsDiv = document.createElement('div');

        const saveNoteBtn = document.createElement('button');
        saveNoteBtn.type = 'button';
        const bookmarkSvgContainer = document.createElement('div');
        bookmarkSvgContainer.innerHTML = BOOKMARK;

        saveNoteBtn.appendChild(bookmarkSvgContainer);
        saveNoteBtn.classList.add('save-note-btn');

        initializeSaveNoteButton(saveNoteBtn, note.id);

        const noteTime = document.createElement('span');

        const noteTitle = document.createElement('span');
        const noteCourseDiv = document.createElement('div');
        const noteOwner = document.createElement('span');
        const noteCls = document.createElement('span');
        noteCourseDiv.append(noteCls, noteOwner);

        if (note.attachmentCount > 0) {
            const noteAttachmentData = document.createElement('span');
            noteAttachmentData.classList.add('note-attachment-data');
            
            const noteAttachmentCount = document.createElement('span');
            noteAttachmentCount.textContent = note.attachmentCount > 1 ? note.attachmentCount : '';
            noteAttachmentCount.classList.add('note-attachment-count');
            
            const linkSvgContainer = document.createElement('div');
            linkSvgContainer.innerHTML = `<svg class="attachments-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                                        </svg>`;
            noteAttachmentData.append(linkSvgContainer, noteAttachmentCount);
            noteCourseDiv.append(noteAttachmentData);
        }

        noteATag.classList.add('note-a-tag');
        noteTitle.classList.add('note-title', 'truncate');
        noteOwner.classList.add('note-owner');
        noteTime.classList.add('note-time');
        noteOwnerClsDiv.classList.add('note-owner-cls-div');
        noteCls.classList.add('note-course-name');
        noteCourseDiv.classList.add('note-course-div');
        notesList.classList.add('note-list');

        noteTitle.textContent = note.title;
        noteOwner.textContent = note.ownerFirstName + " " +  note.ownerLastName;
        noteCls.textContent = `${note.courseName}`;
        noteTime.textContent =  formatRelativeTime(note.updatedAt);

        noteOwnerClsDiv.append(noteTitle, noteCourseDiv);
        noteATag.append(noteOwnerClsDiv, noteTime);
        noteItem.append(noteATag, saveNoteBtn);
        notesList.append(noteItem);
    }
}


function dashboardMessages(user, dashboardTitle, emptyDashboardTitle = null, dashboardMessage) {
    const now = new Date();
    const hour = now.getHours();

    dashboardMessage.textContent = "Here's what's new in your courses.";

    const name = (user && user.firstName) ? `, ${user.firstName}` : "";

    if (5 <= hour  && hour < 12) {
        dashboardTitle.textContent = `Good morning${name}`;
    } else if (12 <= hour &&  hour < 17) {
        dashboardTitle.textContent = `Good afternoon${name}`;
    } else if (17 <= hour && hour < 23) {
        dashboardTitle.textContent = `Good evening${name}`;
    } else {
        dashboardTitle.textContent = `Welcome back${name}`;
        dashboardMessage.textContent = "Quiet hours. Here's what's new across your courses.";
    }

    if (emptyDashboardTitle) {
        if (5 <= hour  && hour < 12) {
            emptyDashboardTitle.textContent = `Good morning${name}`;
        } else if (12 <= hour &&  hour < 17) {
            emptyDashboardTitle.textContent = `Good afternoon${name}`;
        } else if (17 <= hour && hour < 23) {
            emptyDashboardTitle.textContent = `Good evening${name}`;
        } else {
            emptyDashboardTitle.textContent = `Welcome back${name}`;
        }
    }

}

async function refreshDashboard() {
    const [ coursesResponse, notesResponse ] = await Promise.all([
        fetchDashboardCourses(),
        loadDashboardNotes()
    ]);

    if (!coursesResponse.success || !notesResponse.success) return 
    
    dashboardCourses = coursesResponse.data;
    recentNotes = notesResponse.data;
    renderDashboard();
}

initializeDashboard();
