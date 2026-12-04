// This file contains functionality specific to the home page.
// It initializes the home page and sets up event listeners for user interactions.

document.addEventListener('DOMContentLoaded', () => {
    // Initialize the home page
    loadHomePage();

    // Set up event listeners
    document.getElementById('contact-button').addEventListener('click', openContactForm);
    document.getElementById('about-button').addEventListener('click', showAboutSection);
});

function loadHomePage() {
    // Load the main content for the home page
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <header>
            <h1>Welcome to Herzheim</h1>
            <nav>
                <button id="about-button">About Us</button>
                <button id="contact-button">Contact</button>
            </nav>
        </header>
        <section id="about-section" style="display:none;">
            <h2>About Us</h2>
            <p>Herzheim is dedicated to providing the best services...</p>
        </section>
        <section id="contact-form" style="display:none;">
            <h2>Contact Us</h2>
            <form id="contact-form-element">
                <label for="name">Name:</label>
                <input type="text" id="name" required>
                <label for="email">Email:</label>
                <input type="email" id="email" required>
                <button type="submit">Submit</button>
            </form>
        </section>
    `;
}

function openContactForm() {
    document.getElementById('contact-form').style.display = 'block';
    document.getElementById('about-section').style.display = 'none';
}

function showAboutSection() {
    document.getElementById('about-section').style.display = 'block';
    document.getElementById('contact-form').style.display = 'none';
}