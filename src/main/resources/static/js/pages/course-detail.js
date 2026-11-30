import { fetchCourseDetails, fetchCourseMembers, leaveCourse} from "../api/courses.js";
import { loadNotes } from "../api/notes.js";
import { initializeSaveNoteButton } from "../script.js";
import { formatJoinCode, getCourseInitials, formatRelativeTime, copyToClipboard, showToast } from "../utilities.js";

const noteList = document.getElementById('note-list');
const membersDialogBtn = document.getElementById('members-dialog-btn');
const membersDialog = document.getElementById('members-dialog');
const modalMemberList = document.getElementById('modal-member-list');
const joinCodeBtn = document.getElementById('course-detail-join-code-btn');
const copySvgContainer = document.getElementById('copy-svg-container');
const createNoteBtnEl = document.getElementById('create-note-btn')
const leaveCourseBtnEl = document.getElementById('leave-course-btn');
const leaveDialogEl = document.getElementById('leave-dialog');
const leavingCourseEl = document.getElementById('course-leaving');
const cancelLeaveBtnEl = document.getElementById('cancel-leave-btn');
const confirmLeaveBtnEl = document.getElementById('confirm-leave-btn');

const notesSection = document.getElementById('notes-section-header');

// empty state DOM elements
const emptyStateContainer = document.getElementById('notes-empty-state');

const emptyStateSubHeading = document.getElementById('empty-state-subheading');
const emptyStateMessage = document.getElementById('empty-state-message');
const emptyStateLink = document.getElementById('empty-state-link');
const emptyStateLinkText = document.getElementById('link-text');
const plusIcon = document.getElementById('plus-icon');


const COPY_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" 
                        stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect>
                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
                        </svg>`;

const BOOKMARK = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"></path></svg>`;

let courseNotes = [];
let courseData = null;
let searchQuery = '';
let joinCode = '';
let leavingCourse = '';

document.addEventListener('DOMContentLoaded', () => {
    initailizeCourseDetailPage();
})


function initailizeCourseDetailPage() {
    const queryString = window.location.search
    const urlParams = new URLSearchParams(queryString);
    const courseId = urlParams.get('id');
    const from = urlParams.get('from');
    
    const backATag = document.getElementById('back-link');
    const backDestination = document.getElementById('back-destination');

    if (backATag && backDestination) {
        if (from === 'dashboard') {
            backATag.href = '/dashboard.html';
            backDestination.textContent = 'Dashboard';
        } else {
            backATag.href = '/courses.html';
            backDestination.textContent = 'All courses';
        }
    }
    if (!courseId) {
        showError('No course specified', `This link doesn't point to course. Head back to all courses and pick one from the list.`, 'no-course');
        return;
    }

    if (membersDialogBtn && membersDialog) {
        membersDialogBtn.addEventListener('click', () => {
            document.body.classList.add('no-scroll');
            membersDialog.showModal();
        });
    }

    if (membersDialog) {
        membersDialog.addEventListener('click', (e) => {
            const rect = membersDialog.getBoundingClientRect();
    
            const clickedOutside = 
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY > rect.bottom ||
            e.clientY < rect.top;
    
            if (clickedOutside) {
                membersDialog.close();
            }
        });

        membersDialog.addEventListener('close', () => {
            document.body.classList.remove('no-scroll');
        })
    }

    renderCourseDetail(courseId);
    setUpSearch();
    setUpOptionsDropDown();

    if (!joinCodeBtn) return;

    joinCodeBtn.addEventListener('click', () => {
        copyToClipboard(copySvgContainer, COPY_ICON_SVG, joinCode);
    });

    if (leaveCourseBtnEl && leaveDialogEl) {
        leaveCourseBtnEl.addEventListener('click', () => {
            leavingCourseEl.textContent = leavingCourse;
            document.body.classList.add('no-scroll');
            leaveDialogEl.showModal();
        });
    }

    if (leaveDialogEl) {
        leaveDialogEl.addEventListener('click', (e) => {
            const rect = leaveDialogEl.getBoundingClientRect();
            
            const clickedOutside = 
            e.clientX > rect.right ||
            e.clientX < rect.left ||
            e.clientY > rect.bottom ||
            e.clientY < rect.top;

            if (clickedOutside) {
                leaveDialogEl.close();
            }
        })
    
        leaveDialogEl.addEventListener('close', () => {
            document.body.classList.remove('no-scroll');
        });
    }

    if (cancelLeaveBtnEl && leaveDialogEl) {
        cancelLeaveBtnEl.addEventListener('click', () => {
            leaveDialogEl.close();
        })
    }

    if (confirmLeaveBtnEl && leaveDialogEl) {
        confirmLeaveBtnEl.addEventListener('click', async () => {
            handleLeaveCourse(courseId);
        })
    }

    if (createNoteBtnEl) {
        const url = new URL(createNoteBtnEl.href);
        url.searchParams.set('courseId', courseId);
        createNoteBtnEl.href = url.toString();
    }
}

async function renderCourseDetail(courseId) {

    // get course details 
    try {

        const [courseDetails, notes, courseMembers] = await Promise.all([
            fetchCourseDetails(courseId),
            loadNotes(courseId),
            fetchCourseMembers(courseId),
        ]);


        if (!courseDetails.data) {
            showError('Course not found', `This course may have been deleted, or the link is incorrect.`, 'no-course');
        }
        courseData = courseDetails.data;
       
        if (!notes.data) return;
         
        if (!courseMembers.data) return;

        const members = courseMembers.data;
        
        courseNotes = notes.data;
        leavingCourse = courseData.name;

        const courseMonogram = document.getElementById('course-monogram');
        const courseName = document.getElementById('course-name');
        const school = document.getElementById('school');
        const memberCount = document.getElementById('member-count');
        const joinCodeEl = document.getElementById('join-code');
        const modalMemberCount = document.getElementById('modal-member-count');


        if (courseMonogram) courseMonogram.textContent = getCourseInitials(courseData.name);
        if (courseName) courseName.textContent = courseData.name;
        if (school) school.textContent = courseData.school;
        
        const count = courseData.memberCount;
        if (memberCount) memberCount.textContent = count === 1 ? '1 member' : `${count} members`;

        joinCode = courseData.joinCode;
        if (joinCodeEl) joinCodeEl.textContent = formatJoinCode(joinCode);
        if (modalMemberCount) modalMemberCount.textContent = courseData.memberCount;

        renderNotesList(courseNotes);
        renderMemberList(members);

    } catch (error) {
        showError(`Couldn't load this course`, `Check your connection and try again.`, 'no-wifi', () => renderCourseDetail(courseId));
        console.log(error);
    }
}

function renderNotesList(notesToRender) {
    noteList.replaceChildren();

    updateNotesCount(notesToRender.length);

    if (notesToRender.length === 0) {
       notesSection.classList.add('hidden');
       noteList.classList.add('hidden');

       emptyStateContainer.classList.remove('hidden');
       emptyStateLink.href = `/create-note.html?courseId=${courseData.id}`;
    } else {
        notesSection.classList.remove('hidden');
        noteList.classList.remove('hidden');

        emptyStateContainer.classList.add('hidden');

        for (const note of notesToRender) {
            const noteElement = addNote(note);
            noteList.append(noteElement);
        }
    }
}

function addNote(newNoteData) {
    const noteLi = document.createElement('li');
    noteLi.classList.add('note-list-element');

    const noteATag = document.createElement('a');
    noteATag.href = `/note-detail.html?id=${newNoteData.id}&from=course&courseId=${newNoteData.courseId}`;

    const noteTitle = document.createElement('span');
    const noteOwnerClsDiv = document.createElement('div');
    const noteCourseDiv = document.createElement('div');
    const noteOwner = document.createElement('span');
    const noteCls = document.createElement('span');

    noteCourseDiv.append(noteCls, noteOwner);

    if (newNoteData.attachmentCount > 0) {
        const noteAttachmentData = document.createElement('span');
        noteAttachmentData.classList.add('note-attachment-data');
        
        const noteAttachmentCount = document.createElement('span');
        noteAttachmentCount.textContent = newNoteData.attachmentCount > 1 ? newNoteData.attachmentCount : '';
        noteAttachmentCount.classList.add('note-attachment-count');
        
        const linkSvgContainer = document.createElement('div');
        linkSvgContainer.innerHTML = `<svg class="attachments-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
                                    </svg>`;
        noteAttachmentData.append(linkSvgContainer, noteAttachmentCount);
        noteCourseDiv.append(noteAttachmentData);
    }


    const saveNoteBtn = document.createElement('button');
    saveNoteBtn.type = 'button';
    const bookmarkSvgContainer = document.createElement('div');
    bookmarkSvgContainer.innerHTML = BOOKMARK;

    saveNoteBtn.appendChild(bookmarkSvgContainer);
    saveNoteBtn.classList.add('save-note-btn');

    const noteTime = document.createElement('span');

    noteATag.classList.add('note-a-tag');
    noteTitle.classList.add('note-title', 'truncate');
    noteOwner.classList.add('note-owner');
    noteTime.classList.add('note-time');
    noteOwnerClsDiv.classList.add('note-owner-cls-div');
    noteCourseDiv.classList.add('note-course-div');
    noteCls.classList.add('note-course-name');

    noteLi.dataset.id = newNoteData.id;

    noteTitle.textContent = newNoteData.title;
    noteOwner.textContent = [newNoteData.ownerFirstName, newNoteData.ownerLastName].filter(Boolean).join(' ');
    noteCls.textContent = `${newNoteData.courseName}`;
    noteTime.textContent = formatRelativeTime(newNoteData.updatedAt);

    
    noteOwnerClsDiv.append(noteTitle, noteCourseDiv);
    noteATag.append(noteOwnerClsDiv, noteTime);
    noteLi.append(noteATag, saveNoteBtn);

    initializeSaveNoteButton(saveNoteBtn, newNoteData.id);

    return noteLi;
}

function updateNotesCount(count) {
    const notesCount = document.getElementById('note-count');
    if (!notesCount) return;

    notesCount.textContent = `${count}`;

}

function setUpSearch() {
    const searchInput = document.getElementById('notes-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        applyFilters();
    })
}

function applyFilters() {
    const query = searchQuery.toLowerCase().trim();

    const filteredNotes = courseNotes.filter(note => {
        if (query) {
            // check for title match
            const titleMatch = note.title?.toLowerCase().includes(query);

            // checkl for author match
            const fullName = [note.ownerFirstName, note.ownerLastName].filter(Boolean).join(' ');
            const authorMatch = fullName.toLowerCase().includes(query);
            if (!titleMatch && !authorMatch) {
                return false;
            }
        }
    
        return true;
    });

    updateNotesCount(filteredNotes.length);
    if (filteredNotes.length == 0) {
        renderEmptyFilteredNotes();
    } else {
        renderNotesList(filteredNotes);
    }
}

function renderEmptyFilteredNotes() {
    noteList.replaceChildren();

    const noResults = document.createElement('div');
    noResults.classList.add('no-results-state');

    const title = document.createElement('p');
    title.classList.add('no-results-title');

    
    title.textContent = searchQuery ? 'No notes match your search' : 'No notes shared in this course yet';


    noResults.append(title);
    noteList.append(noResults);
}

function renderMemberList(members) {
    modalMemberList.replaceChildren()

    for (const member of members) {
        const listElement = document.createElement('li');
        const initials = document.createElement('span');
        const name = document.createElement('span');

        listElement.classList.add('members-modal-li');
        initials.classList.add('members-initials');
        name.classList.add('members-name');

        const firstLetter = member.firstName ? member.firstName[0].toUpperCase() : '';
        const secondLetter = member.lastName ? member.lastName[0].toUpperCase() : '';

        initials.textContent = firstLetter + secondLetter;
        name.textContent = [member.firstName, member.lastName].filter(Boolean).join(' ');

        listElement.append(initials, name);
        modalMemberList.append(listElement);
    }
}


const ERROR_ICONS = {
    // folder icon with x through it
    'no-course': `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"></path>
    <path d="m9.5 10.5 5 5"></path>
    <path d="m14.5 10.5-5 5"></path>
    </svg>`,


    // no wifi icon
    'no-wifi': `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" 
    stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 20h.01"></path><path d="M8.5 16.429a5 5 0 0 1 7 0">
    </path><path d="M5 12.859a10 10 0 0 1 5.17-2.69"></path><path d="M19 12.859a10 10 0 0 0-2.007-1.523">
    </path><path d="M2 8.82a15 15 0 0 1 4.177-2.643"></path><path d="M22 8.82a15 15 0 0 0-11.288-3.764"></path><path d="m2 2 20 20"></path>
    </svg>`
}

function showError(mainMessage, helperMsg, type = 'no-course', retryFn = null) {
    // empty parent container
    const courseDetailContainer = document.getElementById('course-detail-container');

    if (!courseDetailContainer) return;

    courseDetailContainer.replaceChildren();

    // DOM elements for error display
    const backLink = document.createElement('a');
    backLink.href = '/courses.html';
    backLink.classList.add('back-link');

    const backArrowSvgContainer = document.createElement('div');
    backArrowSvgContainer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" 
                                    fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" 
                                    aria-hidden="true"><path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>
                                    </svg>`;

    const backLinkSpan = document.createElement('span');
    backLinkSpan.textContent = "All courses";

    backLink.append(backArrowSvgContainer, backLinkSpan);

    const iconSvg = ERROR_ICONS[type] || ERROR_ICONS['no-course'] || '';
    const errorContainer = document.createElement('div');
    errorContainer.classList.add('error-container');

    const errorSvgContainer = document.createElement('div');

    errorSvgContainer.innerHTML = iconSvg;
    errorSvgContainer.classList.add('error-svg-container');

    const errorTitleMsg = document.createElement('h1');
    const errorHelperMsg = document.createElement('p');

    errorTitleMsg.textContent = mainMessage;
    errorHelperMsg.textContent = helperMsg;

    errorTitleMsg.classList.add('error-title-msg');
    errorHelperMsg.classList.add('error-helper-msg');

    const errorRedirectATag = document.createElement('a');
    errorRedirectATag.textContent = 'Back to All Courses';
    errorRedirectATag.href = "/courses.html";

    errorRedirectATag.classList.add('error-redirect-a-tag');

    const btnsContainer = document.createElement('div');
    btnsContainer.classList.add('btn-container');

    btnsContainer.append(errorRedirectATag);

    if ( typeof retryFn === 'function') {
        // create DOM elements
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.classList.add('retry-btn');
        retryBtn.textContent = 'Try again';
        btnsContainer.prepend(retryBtn);
        retryBtn.addEventListener('click', () => {
            retryFn();
        })
    }

    errorContainer.append(errorSvgContainer, errorTitleMsg, errorHelperMsg, btnsContainer);
    courseDetailContainer.append( backLink, errorContainer);
}

function setUpOptionsDropDown() {
    const trigger = document.getElementById('more-actions-btn');
    const menu = document.getElementById('options-menu');
    const copyLinkBtn = document.getElementById('copy-link-btn');
    
    if (!trigger || !menu || !copyLinkBtn) return;

    // open / close dropdown
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = menu.classList.contains('hidden');
        menu.classList.toggle('hidden', !isHidden);
        trigger.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    });

    // close when clicking outside
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !trigger.contains(e.target)) {
            menu.classList.add('hidden');
            trigger.setAttribute('aria-expanded', 'false');
        }
    });

    copyLinkBtn.addEventListener('click', () => {
        if (!courseData?.joinCode) return;

        const inviteLink = `${window.location.origin}/join.html?code=${formatJoinCode(courseData.joinCode)}`
        navigator.clipboard.writeText(inviteLink);
        showToast('Invite link copied');
        menu.classList.add('hidden');
        trigger.setAttribute('aria-expanded', 'false');
    })
}

async function handleLeaveCourse(courseId) {
    try {
        confirmLeaveBtnEl.disabled = true;
        confirmLeaveBtnEl.textContent = 'Leaving...';

        await leaveCourse(courseId);
        sessionStorage.setItem('pendingToast',  `Left ${leavingCourse}`);
        window.location.href = '/courses.html';
    } catch (error) {
        confirmLeaveBtnEl.disabled = false;
        confirmLeaveBtnEl.textContent = 'Leave course';
        console.error('Error:', error);
        showToast('Unable to leave course', 'error');
    }
}
