
export async function fetchCurrentUser() {
    try {
        const response = await fetch('/api/users/me', {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            return {
                success: false,
                status: response.status
            }
        }

        const user = await response.json();
        return {
            success: true,
            data: user
        }
    } catch (error) {
        console.log('Fetch failed:', error);
        return {
            success: false,
            status: null
        }
    }
}

export async function updateUserProfile(firstName, lastName) {
    const response = await fetch('/api/users/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({firstName, lastName})
    });

    if (!response.ok) {
        throw new Error(`Failed to update profile: ${response.status}`);
    }

    return await response.json()
}