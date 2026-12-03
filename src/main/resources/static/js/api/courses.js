
export async function fetchCourses() {
    try {
        // 1. send the network request
        const response = await fetch('/api/courses/my-courses', {
            method: 'GET',
            credentials: 'include'
        });

        // 2. check if response status is ok
        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        // 3. parse the stream data into a json object
        const courses = await response.json();
        return {
            success: true,
            data: courses
        }

    } catch (error) {
        console.error('Fetch failed:', error);
        return {
            success: false,
            status: null
        }
    }
}


export async function fetchDashboardCourses() {
    try {
        const response = await fetch('/api/courses/dashboard', {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const dashboardCourses = await response.json();
        return {
            success: true,
            data: dashboardCourses
        }

    } catch (error) {
        console.error('Fetch failed: ', error);
        return {
            success: false,
            status: null
        }
    }
}

export async function fetchCourseDetails(courseId) {
    try {
        const response = await fetch(`/api/courses/${courseId}`, {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const courseDetails = await response.json();
        return {
            success: true,
            data: courseDetails
        }

    } catch (error) {
        console.error('Fetch failed:', error);
        return {
            success: false,
            status: null
        }
    }
}

export async function fetchCourseMembers(courseId) {
    try {
        const response = await fetch(`/api/courses/${courseId}/members`, {
            method: 'GET',
            credentials: 'include'
        });
        
        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const courseMembers = await response.json()
        return {
            success: true,
            data: courseMembers
        }

    } catch(error) {
        console.error('Fetch failed:', error)
        return {
            success: false,
            status: null
        }
    }
}

export async function createCourse(courseName) {
    try {
        const response = await fetch(`/api/courses`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(courseName)
        });

        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const newCourse = await response.json();
        return {
            success: true,
            data: newCourse
        }

    } catch(error) {
        console.error('Error:', error);
        return {
            success: false,
            status: null
        }
    }
}

export async function joinCourse(joinCode) {
    try {
        const response = await fetch('/api/courses/join', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify(joinCode)
        });

        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const joinCourse = await response.json();
        return {
            success: true,
            data: joinCourse
        };

    } catch(error) {
        console.error('Error:', error);
        return {
            success: false,
            status: null
        }
    }
}

export async function leaveCourse(courseId) {
    const response = await fetch(`/api/courses/${courseId}/leave`, {
        method: 'DELETE',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Failed to leave course: ${response.status}`);
    }
}