// This file contains functions for API interactions related to the admin dashboard and home page.

const apiBaseUrl = 'https://api.herzheim.com'; // Replace with your actual API base URL

async function fetchData(endpoint) {
    try {
        const response = await fetch(`${apiBaseUrl}/${endpoint}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error('There has been a problem with your fetch operation:', error);
    }
}

async function postData(endpoint, data) {
    try {
        const response = await fetch(`${apiBaseUrl}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return await response.json();
    } catch (error) {
        console.error('There has been a problem with your post operation:', error);
    }
}

// Example function to get home page data
async function getHomePageData() {
    return await fetchData('home');
}

// Example function to update home page content
async function updateHomePageContent(data) {
    return await postData('home/update', data);
}

// Export functions for use in other modules
export { fetchData, postData, getHomePageData, updateHomePageContent };