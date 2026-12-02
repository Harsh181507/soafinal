(function () {
    // Do not run on jobinner.html and BRANCH.html (or branch.html)
    const currentPath = (window.location.pathname || '').toLowerCase();
    const currentPage = currentPath.split('/').pop();
    if (currentPage === 'jobinner.html' || currentPage === 'branch.html' || currentPage === 'contact.html' ||
        currentPath.includes('jobinner') || currentPath.includes('branch') || currentPath.includes('contact')) {
        return;
    }

    // Show the popup at most once a week per visitor, and never again after they submit it.
    const SEEN_KEY = 'soa_popup_seen_at';
    const DONE_KEY = 'soa_popup_submitted';
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

    function store(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* storage blocked: fine */ }
    }

    function read(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    if (read(DONE_KEY) === '1') {
        return;
    }
    const seenAt = Number(read(SEEN_KEY) || 0);
    if (seenAt && Date.now() - seenAt < WEEK_MS) {
        return;
    }

    let hasTriggered = false;

    function getScrollPercentage() {
        const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight || 0;
        const clientHeight = window.innerHeight || document.documentElement.clientHeight || 0;

        const totalScrollable = scrollHeight - clientHeight;
        if (totalScrollable <= 0) return 100;

        return (scrollTop / totalScrollable) * 100;
    }

    function isPopupOpen() {
        const overlay = document.getElementById('soa-popup-modal-overlay');
        return overlay && overlay.classList.contains('soa-popup-active');
    }

   function checkScrollPosition() {
    if (hasTriggered) {
        window.removeEventListener('scroll', checkScrollPosition);
        return;
    }

    if (isPopupOpen()) {
        return;
    }

    const percentage = getScrollPercentage();

    if (percentage >= 75) {
        hasTriggered = true;
        showPopup();
    }
}

    // Inject CSS styles into the document head
    function injectStyles() {
        if (document.getElementById('soa-popup-styles')) return;
        const style = document.createElement('style');
        style.id = 'soa-popup-styles';
        style.textContent = `
            .soa-popup-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background-color: rgba(0, 0, 0, 0.75);
                backdrop-filter: blur(4px);
                -webkit-backdrop-filter: blur(4px);
                z-index: 999999;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                visibility: hidden;
                transition: opacity 0.4s ease, visibility 0.4s ease;
                padding: 15px;
                box-sizing: border-box;
            }

            .soa-popup-overlay.soa-popup-active {
                opacity: 1;
                visibility: visible;
            }

            .soa-popup-container {
                background: #181b22;
                border: 1px solid rgba(255, 19, 19, 0.4);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.7), 0 0 20px rgba(255, 19, 19, 0.2);
                border-radius: 12px;
                width: 100%;
                max-width: 440px;
                max-height: 90vh;
                overflow-y: auto;
                padding: 30px 25px;
                position: relative;
                transform: scale(0.9) translateY(20px);
                transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                color: #ffffff;
                font-family: "Barlow", sans-serif, system-ui, -apple-system;
            }

            .soa-popup-overlay.soa-popup-active .soa-popup-container {
                transform: scale(1) translateY(0);
            }

            .soa-popup-close {
                position: absolute;
                top: 12px;
                right: 15px;
                background: transparent;
                border: none;
                color: #a1a1a1;
                font-size: 24px;
                font-weight: 300;
                cursor: pointer;
                line-height: 1;
                padding: 5px;
                transition: color 0.2s ease, transform 0.2s ease;
            }

            .soa-popup-close:hover {
                color: #ff1313;
                transform: scale(1.15);
            }

            .soa-popup-header {
                text-align: center;
                margin-bottom: 20px;
            }

            .soa-popup-header h3 {
                color: #ffffff;
                font-size: 22px;
                font-weight: 700;
                margin: 0 0 8px 0;
                letter-spacing: 0.5px;
            }

            .soa-popup-header h3 span {
                color: #ff1313;
            }

            .soa-popup-header p {
                color: #a1a1a1;
                font-size: 13px;
                margin: 0;
                line-height: 1.4;
            }

            .soa-popup-form {
                display: flex;
                flex-direction: column;
                gap: 14px;
            }

            .soa-popup-field {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }

            .soa-popup-field label {
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                color: #dcdcdc;
                font-weight: 600;
            }

            .soa-popup-field label .soa-required {
                color: #ff1313;
                margin-left: 2px;
            }

            .soa-popup-field input,
            .soa-popup-field textarea {
                width: 100%;
                padding: 10px 14px;
                background: #0f1115;
                border: 1px solid #292c32;
                border-radius: 6px;
                color: #ffffff;
                font-size: 14px;
                font-family: inherit;
                outline: none;
                box-sizing: border-box;
                transition: border-color 0.3s ease, box-shadow 0.3s ease;
            }

            .soa-popup-field textarea {
                resize: vertical;
                min-height: 70px;
            }

            .soa-popup-field input:focus,
            .soa-popup-field textarea:focus {
                border-color: #ff1313;
                box-shadow: 0 0 8px rgba(255, 19, 19, 0.3);
            }

            .soa-popup-error {
                color: #ff4d4d;
                font-size: 12px;
                display: none;
                margin-top: -4px;
                line-height: 1.4;
            }

            .soa-popup-btn {
                background: #ff1313;
                color: #ffffff;
                border: none;
                padding: 13px 20px;
                font-size: 15px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 1px;
                border-radius: 6px;
                cursor: pointer;
                margin-top: 5px;
                transition: background-color 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease;
            }

            .soa-popup-btn:hover {
                background: #d00f0f;
                box-shadow: 0 4px 15px rgba(255, 19, 19, 0.4);
                transform: translateY(-1px);
            }

            .soa-popup-btn:active {
                transform: translateY(0);
            }

            .soa-popup-success {
                display: none;
                text-align: center;
                padding: 20px 10px;
            }

            .soa-popup-success-icon {
                width: 50px;
                height: 50px;
                background: #28a745;
                color: #fff;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                margin: 0 auto 15px auto;
            }

            .soa-popup-success h4 {
                color: #ffffff;
                font-size: 20px;
                margin: 0 0 8px 0;
            }

            .soa-popup-success p {
                color: #a1a1a1;
                font-size: 14px;
                margin: 0;
            }

            @media (max-width: 480px) {
                .soa-popup-overlay {
                    padding: 10px;
                }
                .soa-popup-container {
                    padding: 22px 16px;
                    max-height: 85vh;
                }
                .soa-popup-header h3 {
                    font-size: 19px;
                }
                .soa-popup-header p {
                    font-size: 12px;
                }
                .soa-popup-field input,
                .soa-popup-field textarea {
                    padding: 11px 12px;
                    font-size: 14px;
                }
                .soa-popup-btn {
                    padding: 12px 16px;
                    font-size: 14px;
                    min-height: 44px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Inject HTML modal structure
    function injectModal() {
        if (document.getElementById('soa-popup-modal-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'soa-popup-modal-overlay';
        overlay.className = 'soa-popup-overlay';

        overlay.innerHTML = `
            <iframe name="soa_jotform_iframe" id="soa_jotform_iframe" style="display:none;" src="about:blank"></iframe>
            <div class="soa-popup-container" id="soa-popup-container">
                <button type="button" class="soa-popup-close" id="soa-popup-close-btn" aria-label="Close">&times;</button>
                <div id="soa-popup-form-body">
                    <div class="soa-popup-header">
                        <h3>Get a <span>Free Consultation</span></h3>
                        <p>Fill out the form below and our experts from <strong>SOAESTATE</strong> will call you back shortly.</p>
                    </div>
                    <form class="soa-popup-form" id="soa-popup-form" novalidate>

    <div class="soa-popup-field">
        <label for="soa-user-name">
            Name <span class="soa-required">*</span>
        </label>
        <input
            type="text"
            id="soa-user-name"
            placeholder="Enter your full name"
            required
        >
    </div>

    <div class="soa-popup-field">
        <label for="soa-user-phone">
            Contact Number <span class="soa-required">*</span>
        </label>
        <input
            type="tel"
            id="soa-user-phone"
            placeholder="Enter your mobile number"
            maxlength="10"
            required
        >
    </div>

    <div class="soa-popup-field">
        <label for="soa-user-city">
            City <span class="soa-required">*</span>
        </label>
        <input
            type="text"
            id="soa-user-city"
            placeholder="Enter your city"
            required
        >
    </div>

    <div
        class="soa-popup-error"
        id="soa-popup-error"
        style="display:none;"
    ></div>

    <button type="submit" class="soa-popup-btn">
        Submit
    </button>

</form>
</div>

              <div class="soa-popup-success" id="soa-popup-success" style="display:none;">
    <div class="soa-popup-success-icon">✓</div>

    <h4>Thank You!</h4>

    <p>
        Your request has been submitted successfully.
        Our team will contact you shortly.
    </p>
</div>
        `;

        document.body.appendChild(overlay);

        // Event listener for close button
        document.getElementById('soa-popup-close-btn').addEventListener('click', hidePopup);

        // Event listener for clicking on backdrop/overlay
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) {
                hidePopup();
            }
        });

        // Event listener for Escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('soa-popup-active')) {
                hidePopup();
            }
        });

        // Event listener for form submission
        document.getElementById('soa-popup-form').addEventListener('submit', handleFormSubmit);
    }

   function showPopup() {
    const overlay = document.getElementById("soa-popup-modal-overlay");

    if (overlay) {
        overlay.classList.add("soa-popup-active");
        store(SEEN_KEY, String(Date.now()));
    }
}

    function hidePopup() {
        const overlay = document.getElementById('soa-popup-modal-overlay');
        if (overlay) {
            overlay.classList.remove('soa-popup-active');
        }
    }

    async function handleFormSubmit(e) {
    e.preventDefault();

    const nameInput = document.getElementById("soa-user-name");
    const phoneInput = document.getElementById("soa-user-phone");
    const cityInput = document.getElementById("soa-user-city");
    const errorEl = document.getElementById("soa-popup-error");

    const nameValue = nameInput.value.trim();
    const phoneValue = phoneInput.value.trim();
    const cityValue = cityInput.value.trim();

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!nameValue) {
        errorEl.style.display = "block";
        errorEl.textContent = "Please enter your name.";
        return;
    }

    if (!phoneRegex.test(phoneValue)) {
        errorEl.style.display = "block";
        errorEl.textContent = "Please enter a valid 10-digit mobile number.";
        return;
    }

    if (!cityValue) {
        errorEl.style.display = "block";
        errorEl.textContent = "Please enter your city.";
        return;
    }

    errorEl.style.display = "none";

    try {

        const response = await fetch("https://soa-backend-w432.onrender.com/leaders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: nameValue,
                contact: phoneValue,
                city: cityValue
            })
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        // Prevent popup from showing again
        store(DONE_KEY, '1');

        // Hide form
        document.getElementById("soa-popup-form-body").style.display = "none";

        // Show success message
        document.getElementById("soa-popup-success").style.display = "block";

        // Reset form
        document.getElementById("soa-popup-form").reset();

        // Close popup after 2.5 seconds
        setTimeout(() => {
            hidePopup();
        }, 2500);

    } catch (err) {

        console.error(err);

        errorEl.style.display = "block";
        errorEl.textContent =
            "Something went wrong. Please try again.";

    }
}

    // Initialize once DOM is ready
    function init() {
    injectStyles();
    injectModal();

    window.addEventListener("scroll", checkScrollPosition, {
        passive: true
    });

    checkScrollPosition();
}

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

