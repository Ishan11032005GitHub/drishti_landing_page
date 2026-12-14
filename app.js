// Guest-first entry; authentication is handled by the Vedic service, not fake local accounts.
localStorage.removeItem('drishti_account');
window.location.replace(window.DRISHTI_CONFIG.vedicUrl);
