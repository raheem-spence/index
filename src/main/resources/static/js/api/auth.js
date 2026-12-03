// add logout fetch
export async function logoutUser() {
    const response = await fetch(`/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Logout failed with status ${response.status}`);
    }

    return response;
}

// demo login
export async function demoLogin() {
    const response = await fetch(`/api/auth/demo`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error(`Could not log in to demo workspace: ${response.status}`);
    }

    return response;
}