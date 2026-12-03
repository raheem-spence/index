

export async function loadDashboardNotes() {
    try {
        // 1. send the network request
        const response = await fetch(`/api/notes`, {
            method: 'GET',
            credentials: 'include'
        });


        // 2. check if response is ok
        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        //3. parse the stream data into JSON object
        const recentNotes = await response.json();
        return {
            success: true,
            data: recentNotes
        }
    } catch (error) {
        console.error('Fetch failed: ', error);
        return {
            success: false,
            status: null
        }
    }
}

export async function loadAllUserAccessibleNotes() {
    try {
        const response = await fetch(`/api/notes/all`, {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const allNotes = await response.json();
        return {
            success: true,
            data: allNotes
        }
    } catch (error) {
        console.error('Fetch failed:', error);
        return {
            success: false,
            status: null
        }
    }
}


export async function loadNotes(courseId) {
    try {
        // 1. send the network request
        const response = await fetch(`/api/notes/course/${courseId}`, {
            method: 'GET',
            credentials: 'include'
        });

        // 2. check if response status is OK
        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        // 3. parse the stream data into a JSON object
        const notes = await response.json();
        return {
            success: true,
            data: notes
        }
    } catch (error) {
        // catches network errors or errors thrown above
        console.error('Fetch failed:', error);
        return {
            success: false,
            status: null
        }
    }
}


export async function createNote(courseId, noteData) {
    try {
        const response = await fetch(`/api/notes/course/${courseId}`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(noteData) // converts JS object into a JSON string
        });

        if(!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const newNoteData = await response.json();

        return newNoteData;

    } catch (error) {
        console.error('Error:', error);
        return false;
    } 
}

export async function updateNote(courseId, noteData, noteId) {
    try {
        const response = await fetch(`/api/notes/${courseId}/${noteId}`, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(noteData)
        });

        if (response.status === 403) {
            return false;
        }

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const newEditNoteData = await response.json();
        return newEditNoteData;

    } catch (error) {
        console.log('Error:', error)
    }
}

export async function deleteNote(courseId, noteId) {
    try {
        const response = await fetch(`/api/notes/${courseId}/${noteId}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.status === 403) {
            return false;
        }

        if (!response.ok) {
            throw new Error(`Http error! Status: ${response.status}`);
        }

        return true;

    } catch (error) {
        console.error('Error:', error);
        return false;
    }
}

export async function fetchNoteById(noteId) {

        const response = await fetch(`/api/notes/${noteId}`, {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch note: ${response.status}`);
        }

        return await response.json();   
}

export async function fetchReactionState(noteId) {
    const response = await fetch(`/api/notes/${noteId}/reactions`, {
        method: 'GET',
        credentials: 'include'  
    });

    if (!response.ok) {
        throw new Error(`Failed to get reaction state: ${response.status}`);
    }
    
    return await response.json();
}

export async function toggleReaction(noteId) {
    const response = await fetch(`/api/notes/${noteId}/reactions`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Failed to toggle reaction: ${response.status}`);
    }

    return await response.json();
}

export async function fetchSavedNoteState(noteId) {
    const response = await fetch(`/api/notes/${noteId}/save`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Failed to get saved note state: ${response.status}`);
    }

    return await response.json();
}

export async function fetchSavedNotes() {
    const response = await fetch('/api/notes/saved', {
        method: 'GET',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Failed to get saved notes: ${response.status}`);
    }

    return await response.json();
}

export async function toggleSaveNote(noteId) {
    const response = await fetch(`/api/notes/${noteId}/save`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Failed to toggle save note: ${response.status}`);
    }

    return await response.json();
}

export async function togglePublicNote(noteId, isPublic) {
    const response = await fetch(`/api/notes/${noteId}/share`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
            'Content-Type' : 'application/json'
        },
        body: JSON.stringify({isPublic})
    });

    if (!response.ok) {
        throw new Error(`Failed to update note sharing: ${response.status}`);
    }

    return await response.json();
}

export async function getPublicNote(noteId) {
    const response = await fetch(`/api/notes/public/${noteId}`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!response.ok) {
        const error = new Error(`Failed to get public note: ${response.status}`);
        error.status = response.status;
        throw error;
    }

    return await response.json();
}