import { fetchSavedNotes, loadAllUserAccessibleNotes } from "../api/notes.js";
import { fetchCourses } from "../api/courses.js";
import { initializeSaveNoteButton } from "../script.js";
import { formatRelativeTime } from "../utilities.js";

const savedNotesSection = document.getElementById('saved-notes-section');
const savedNotesContainer = document.getElementById('saved-notes-container');

// empty state DOM elements
const emptyStateContainer = document.getElementById('saved-notes-empty-state');

const emptyStateSubHeading = document.getElementById('empty-state-subheading');
const emptyStateMessage = document.getElementById('empty-state-message');
const emptyStateLink = document.getElementById('empty-state-link');
const emptyStateLinkText = document.getElementById('link-text');
const bookmarkIcon = document.getElementById('bookmark-icon');
const plusIcon = document.getElementById('plus-icon');


const BOOKMARK = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"></path></svg>`;

let savedNotes = [];

document.addEventListener('DOMContentLoaded', () => {
    initializeSaveNotePage();
})

async function initializeSaveNotePage() {

    const [ savedNotesData, courseData, allNotesData ] = await Promise.all([
        fetchSavedNotes(),
        fetchCourses(),
        loadAllUserAccessibleNotes()
    ]);

    console.log(savedNotesData);

    if (!savedNotesData || !courseData || !allNotesData) return;

    savedNotes = savedNotesData;

    if (courseData.data.length === 0) {
        renderEmptySavedNotes('NO_COURSES');
        return;
    } else if (allNotesData.data.length === 0) {
        renderEmptySavedNotes('NO_NOTES')
    } else if (savedNotes.length === 0) {
        renderEmptySavedNotes('NO_SAVED_NOTES');
        return;
    } else {
        emptyStateContainer.classList.add('hidden');
        savedNotesContainer.classList.remove('hidden');
        renderSavedNotes(savedNotes);
        return;
    }
}

function renderEmptySavedNotes(type) {

    updateNotesCount(0);

    if (type === 'NO_COURSES') {
        emptyStateSubHeading.textContent = 'No course study groups yet';
        emptyStateMessage.textContent = 'Join or create a study group';
        emptyStateLink.href = '/courses.html';
        emptyStateLinkText.textContent = 'Go to courses';
        plusIcon.classList.add('hidden');
        bookmarkIcon.classList.add('hidden');
    } else if (type === 'NO_NOTES') {
        emptyStateSubHeading.textContent = 'No notes available to save';
        emptyStateMessage.textContent = 'Be the first in your study group to create a note';
        emptyStateLink.href = '/create-note.html';
        emptyStateLinkText.textContent = 'Create note';
        plusIcon.classList.remove('hidden');
        bookmarkIcon.classList.add('hidden');
    } else if (type === 'NO_SAVED_NOTES') {
        emptyStateSubHeading.textContent = 'Nothing saved yet';
        emptyStateMessage.textContent = 'Tap the bookmark on any note to keep it here for exam week.';
        emptyStateLink.href = '/notes.html';
        emptyStateLinkText.textContent = 'Browse all notes';
        plusIcon.classList.add('hidden')
        bookmarkIcon.classList.remove('hidden');
    }

    savedNotesContainer.classList.add('hidden');
    emptyStateContainer.classList.remove('hidden');
}

function renderSavedNotes(notesToRender) {

    if (!savedNotesSection) return;

    savedNotesSection.replaceChildren();

    // create list to store notes
    const savedNoteList = document.createElement('ul');

    updateNotesCount(notesToRender.length);

    // loop through saved notes and render them
    for (const note of notesToRender) {
        const noteItem = document.createElement('li');
        noteItem.dataset.id = note.noteId;
        noteItem.classList.add('note-list-element');

        const noteATag = document.createElement('a');
        noteATag.href = `/note-detail.html?id=${note.noteId}&from=saved`;

        const noteOwnerClsDiv = document.createElement('div');

        const saveNoteBtn = document.createElement('button');
        saveNoteBtn.type = 'button';
        const bookmarkSvgContainer = document.createElement('div');
        bookmarkSvgContainer.innerHTML = BOOKMARK;

        saveNoteBtn.appendChild(bookmarkSvgContainer);
        saveNoteBtn.classList.add('save-note-btn');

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
        savedNoteList.classList.add('note-list');

        noteTitle.textContent = note.title;
        noteOwner.textContent = note.ownerFirstName + " " +  note.ownerLastName;
        noteCls.textContent = `${note.courseName}`;
        noteTime.textContent =  formatRelativeTime(note.updatedAt);

        noteOwnerClsDiv.append(noteTitle, noteCourseDiv);
        noteATag.append(noteOwnerClsDiv, noteTime);
        noteItem.append(noteATag, saveNoteBtn);
        savedNoteList.append(noteItem);

        initializeSaveNoteButton(saveNoteBtn, note.noteId, true, (toggleId, savedStatus) => {
            savedNotes = savedNotes.filter(savedNote => savedNote.noteId !== toggleId);
            
            if (savedNotes.length === 0) {
                updateNotesCount(savedNotes.length);
                renderEmptySavedNotes('NO_SAVED_NOTES');
                return;
            } else {
                renderSavedNotes(savedNotes);
                return;
            }
        });
    }

    savedNotesSection.append(savedNoteList);
}

function updateNotesCount(count) {
    const savedNotesCount = document.getElementById('saved-notes-count');
    if (!savedNotesCount) return;

    if (count === 0) {
        savedNotesCount.textContent = ''
    } else {
        savedNotesCount.textContent = `${count} note${count === 1 ? '' : 's'}`;
    }
}
