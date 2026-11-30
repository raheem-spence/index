import { fetchCurrentUser, updateUserProfile } from "../api/users.js";
import { showToast } from "../utilities.js";
import { renderUserTile } from "../script.js";

const userEmail = document.getElementById('settings-email');
const firstName = document.getElementById('first-name');
const lastName = document.getElementById('last-name');

const profileForm = document.getElementById('profile-form');

document.addEventListener('DOMContentLoaded', () => {
    initializeSettingsPage();
});

async function initializeSettingsPage() {
    const currentUserResponse = await fetchCurrentUser();

    if (!currentUserResponse) return;



    const currentUser = currentUserResponse.data;

    userEmail.value = currentUser.email;
    firstName.value = currentUser.firstName;
    lastName.value = currentUser.lastName;

    profileForm.addEventListener('submit', async(e) => {
        e.preventDefault(); // prevent default full-page browser refresh

        const formData = new FormData(profileForm);
        const settingsFirstName = formData.get('firstName')?.trim();
        const settingsLastName = formData.get('lastName')?.trim();

        if (!settingsFirstName || !settingsLastName) return;

        try {
            const updatedUser = await updateUserProfile(settingsFirstName, settingsLastName);
            renderUserTile(updatedUser);

            showToast('Profile updated!')
        } catch(error) {
            showToast('Unable to update profile', 'error')
        }
    });

}

