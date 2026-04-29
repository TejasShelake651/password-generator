/**
 * Advanced Password Generator
 * Features:
 * - Generate secure random passwords with custom rules
 * - Check password strength
 * - Generate multiple passwords at once
 * - Save to file with optional encryption
 * - Copy to clipboard functionality
 */

// ==================== CONFIGURATION ====================
const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:",.<>?/~`'
};

// ==================== DOM ELEMENTS ====================
const elements = {
    length: document.getElementById('length'),
    lengthInput: document.getElementById('lengthInput'),
    lengthDisplay: document.getElementById('lengthDisplay'),
    uppercase: document.getElementById('uppercase'),
    lowercase: document.getElementById('lowercase'),
    numbers: document.getElementById('numbers'),
    symbols: document.getElementById('symbols'),
    count: document.getElementById('count'),
    generateBtn: document.getElementById('generateBtn'),
    passwordPanel: document.getElementById('passwordPanel'),
    passwordList: document.getElementById('passwordList'),
    copyBtn: document.getElementById('copyBtn'),
    copyAllBtn: document.getElementById('copyAllBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    encryptCheck: document.getElementById('encryptCheck'),
    encryptPasswordGroup: document.getElementById('encryptPasswordGroup'),
    encryptPassword: document.getElementById('encryptPassword'),
    checkPassword: document.getElementById('checkPassword'),
    strengthResult: document.getElementById('strengthResult'),
    strengthFill: document.getElementById('strengthFill'),
    strengthText: document.getElementById('strengthText'),
    strengthDetails: document.getElementById('strengthDetails'),
    feedback: document.getElementById('feedback'),
    feedbackText: document.getElementById('feedbackText')
};

let generatedPasswords = [];

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
    // Length slider and input sync
    elements.length.addEventListener('input', (e) => {
        const value = e.target.value;
        elements.lengthInput.value = value;
        elements.lengthDisplay.textContent = value;
    });

    elements.lengthInput.addEventListener('change', (e) => {
        let value = parseInt(e.target.value);
        value = Math.max(4, Math.min(128, value));
        elements.length.value = value;
        elements.lengthInput.value = value;
        elements.lengthDisplay.textContent = value;
    });

    // Encryption checkbox toggle
    elements.encryptCheck.addEventListener('change', (e) => {
        elements.encryptPasswordGroup.style.display = e.target.checked ? 'block' : 'none';
    });

    // Generate button
    elements.generateBtn.addEventListener('click', generatePasswords);

    // Copy buttons
    elements.copyBtn.addEventListener('click', () => copyToClipboard(generatedPasswords[0]));
    elements.copyAllBtn.addEventListener('click', copyAllToClipboard);
    elements.downloadBtn.addEventListener('click', downloadPasswords);

    // Password strength checker
    elements.checkPassword.addEventListener('input', checkPasswordStrength);
});

// ==================== PASSWORD GENERATION ====================

/**
 * Generates cryptographically secure random password(s)
 * Uses crypto.getRandomValues() for better randomness
 */
function generatePassword(length, options) {
    // Build character set based on options
    let charset = '';
    if (options.uppercase) charset += CHAR_SETS.uppercase;
    if (options.lowercase) charset += CHAR_SETS.lowercase;
    if (options.numbers) charset += CHAR_SETS.numbers;
    if (options.symbols) charset += CHAR_SETS.symbols;

    // Validate at least one character set is selected
    if (charset.length === 0) {
        showFeedback('Please select at least one character type!', 'error');
        return null;
    }

    // Generate password using secure random values
    let password = '';
    const charsetLength = charset.length;
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);

    for (let i = 0; i < length; i++) {
        password += charset[randomValues[i] % charsetLength];
    }

    return password;
}

/**
 * Main function to generate password(s)
 * Validates input and manages UI updates
 */
function generatePasswords() {
    // Get user settings
    const length = parseInt(elements.length.value);
    const count = Math.max(1, Math.min(100, parseInt(elements.count.value) || 1));
    
    const options = {
        uppercase: elements.uppercase.checked,
        lowercase: elements.lowercase.checked,
        numbers: elements.numbers.checked,
        symbols: elements.symbols.checked
    };

    // Validate options
    if (!Object.values(options).some(val => val)) {
        showFeedback('Please select at least one character type!', 'error');
        return;
    }

    // Generate passwords
    generatedPasswords = [];
    for (let i = 0; i < count; i++) {
        const password = generatePassword(length, options);
        if (password) {
            generatedPasswords.push(password);
        }
    }

    // Display generated passwords
    displayPasswords();
    showFeedback(`Generated ${generatedPasswords.length} password(s) successfully!`, 'success');
}

/**
 * Display generated passwords with strength indicators
 */
function displayPasswords() {
    elements.passwordList.innerHTML = '';
    
    generatedPasswords.forEach((password, index) => {
        const strength = checkStrength(password);
        const strengthClass = strength.level;
        
        const item = document.createElement('div');
        item.className = 'password-item';
        item.innerHTML = `
            <div class="password-text">${escapeHtml(password)}</div>
            <div style="display: flex; align-items: center; gap: 10px;">
                <div class="password-strength strength-${strengthClass}">
                    ${strength.level.toUpperCase()}
                </div>
                <button class="copy-btn-small" onclick="copyToClipboard('${escapeHtml(password, true)}')">
                    Copy
                </button>
            </div>
        `;
        elements.passwordList.appendChild(item);
    });

    elements.passwordPanel.style.display = 'block';
}

// ==================== PASSWORD STRENGTH CHECKER ====================

/**
 * Analyze password strength
 * Returns: {level: 'weak'|'medium'|'strong', score: number, details: array}
 */
function checkStrength(password) {
    let score = 0;
    const details = [];

    // Length checks
    if (password.length >= 8) {
        score += 10;
        details.push({ text: 'At least 8 characters', passed: true });
    } else {
        details.push({ text: 'At least 8 characters', passed: false });
    }

    if (password.length >= 12) {
        score += 10;
        details.push({ text: 'At least 12 characters', passed: true });
    } else {
        details.push({ text: 'At least 12 characters', passed: false });
    }

    if (password.length >= 16) {
        score += 10;
        details.push({ text: 'At least 16 characters', passed: true });
    } else {
        details.push({ text: 'At least 16 characters', passed: false });
    }

    // Character type checks
    if (/[A-Z]/.test(password)) {
        score += 15;
        details.push({ text: 'Contains uppercase letters', passed: true });
    } else {
        details.push({ text: 'Contains uppercase letters', passed: false });
    }

    if (/[a-z]/.test(password)) {
        score += 15;
        details.push({ text: 'Contains lowercase letters', passed: true });
    } else {
        details.push({ text: 'Contains lowercase letters', passed: false });
    }

    if (/[0-9]/.test(password)) {
        score += 15;
        details.push({ text: 'Contains numbers', passed: true });
    } else {
        details.push({ text: 'Contains numbers', passed: false });
    }

    if (/[!@#$%^&*()_+\-=\[\]{}|;:",.<>?/~`]/.test(password)) {
        score += 25;
        details.push({ text: 'Contains special symbols', passed: true });
    } else {
        details.push({ text: 'Contains special symbols', passed: false });
    }

    // Determine level
    let level = 'weak';
    if (score >= 70) {
        level = 'strong';
    } else if (score >= 40) {
        level = 'medium';
    }

    return { level, score, details };
}

/**
 * Display password strength checker results
 */
function checkPasswordStrength() {
    const password = elements.checkPassword.value;

    if (password.length === 0) {
        elements.strengthResult.style.display = 'none';
        return;
    }

    const strength = checkStrength(password);
    elements.strengthResult.style.display = 'block';

    // Update strength bar
    elements.strengthFill.style.width = strength.score + '%';
    elements.strengthFill.style.backgroundColor = 
        strength.level === 'weak' ? '#c62828' :
        strength.level === 'medium' ? '#e65100' :
        '#2e7d32';

    // Update strength text
    elements.strengthText.textContent = `Password Strength: ${strength.level.toUpperCase()} (${strength.score}/100)`;
    elements.strengthText.className = `strength-text strength-${strength.level}-text`;

    // Update details
    elements.strengthDetails.innerHTML = '';
    strength.details.forEach(detail => {
        const li = document.createElement('li');
        li.textContent = detail.text;
        li.className = detail.passed ? 'pass' : 'fail';
        elements.strengthDetails.appendChild(li);
    });
}

// ==================== CLIPBOARD & DOWNLOAD ====================

/**
 * Copy text to clipboard using modern Clipboard API
 */
function copyToClipboard(text) {
    // Unescape HTML entities
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    const unescaped = textarea.value;

    navigator.clipboard.writeText(unescaped).then(() => {
        showFeedback('✓ Password copied to clipboard!', 'success');
    }).catch(err => {
        // Fallback for older browsers
        fallbackCopyToClipboard(unescaped);
    });
}

/**
 * Fallback copy method for older browsers
 */
function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        showFeedback('✓ Password copied to clipboard!', 'success');
    } catch (err) {
        showFeedback('Failed to copy to clipboard', 'error');
    }
    document.body.removeChild(textarea);
}

/**
 * Copy all generated passwords to clipboard
 */
function copyAllToClipboard() {
    const allPasswords = generatedPasswords.join('\n');
    navigator.clipboard.writeText(allPasswords).then(() => {
        showFeedback('✓ All passwords copied to clipboard!', 'success');
    }).catch(err => {
        fallbackCopyToClipboard(allPasswords);
    });
}

/**
 * Simple XOR encryption for passwords
 * Note: This is basic encryption for convenience, not cryptographically secure
 * For production use, implement proper encryption like AES
 */
function simpleEncrypt(text, password) {
    let encrypted = '';
    for (let i = 0; i < text.length; i++) {
        encrypted += String.fromCharCode(
            text.charCodeAt(i) ^ password.charCodeAt(i % password.length)
        );
    }
    return btoa(encrypted); // Base64 encode
}

/**
 * Download passwords to file with optional encryption
 */
function downloadPasswords() {
    if (generatedPasswords.length === 0) {
        showFeedback('No passwords to download!', 'error');
        return;
    }

    const shouldEncrypt = elements.encryptCheck.checked;
    const encryptionPassword = elements.encryptPassword.value;

    if (shouldEncrypt && !encryptionPassword) {
        showFeedback('Please enter an encryption password!', 'error');
        return;
    }

    let content = 'ADVANCED PASSWORD GENERATOR - Generated Passwords\n';
    content += '=' .repeat(50) + '\n';
    content += `Generated: ${new Date().toLocaleString()}\n`;
    content += 'Total Passwords: ' + generatedPasswords.length + '\n';
    content += '=' .repeat(50) + '\n\n';

    if (shouldEncrypt) {
        content += '⚠️ ENCRYPTED CONTENT ⚠️\n';
        content += 'Use your encryption password to decrypt\n\n';
        const encrypted = simpleEncrypt(generatedPasswords.join('\n'), encryptionPassword);
        content += encrypted;
    } else {
        content += 'UNENCRYPTED PASSWORDS:\n\n';
        generatedPasswords.forEach((pwd, index) => {
            content += `${index + 1}. ${pwd}\n`;
        });
    }

    // Create and download file
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `passwords_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showFeedback('✓ Passwords downloaded successfully!', 'success');
}

// ==================== UTILITY FUNCTIONS ====================

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(text, forAttribute = false) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    const escaped = text.replace(/[&<>"']/g, m => map[m]);
    
    // For attributes, also escape quotes for safe onclick usage
    if (forAttribute) {
        return escaped.replace(/'/g, "\\'");
    }
    return escaped;
}

/**
 * Show feedback message
 */
function showFeedback(message, type = 'info') {
    elements.feedbackText.textContent = message;
    elements.feedback.className = 'feedback ' + type;
    elements.feedback.style.display = 'block';

    // Auto-hide after 4 seconds
    setTimeout(() => {
        elements.feedback.style.display = 'none';
    }, 4000);
}

// ==================== ADDITIONAL UTILITIES ====================

/**
 * Generate password strength meter percentage
 */
function getStrengthPercentage(level) {
    return level === 'weak' ? 33 : level === 'medium' ? 66 : 100;
}

/**
 * Validate user inputs
 */
function validateInputs() {
    const length = parseInt(elements.length.value);
    const count = parseInt(elements.count.value);

    if (isNaN(length) || length < 4 || length > 128) {
        showFeedback('Password length must be between 4 and 128', 'error');
        return false;
    }

    if (isNaN(count) || count < 1 || count > 100) {
        showFeedback('Number of passwords must be between 1 and 100', 'error');
        return false;
    }

    return true;
}

/**
 * Export passwords with statistics
 */
function exportWithStats() {
    if (generatedPasswords.length === 0) return;

    const stats = {
        total: generatedPasswords.length,
        generatedAt: new Date().toISOString(),
        avgLength: generatedPasswords.reduce((sum, pwd) => sum + pwd.length, 0) / generatedPasswords.length,
        strengthDistribution: {
            weak: generatedPasswords.filter(pwd => checkStrength(pwd).level === 'weak').length,
            medium: generatedPasswords.filter(pwd => checkStrength(pwd).level === 'medium').length,
            strong: generatedPasswords.filter(pwd => checkStrength(pwd).level === 'strong').length
        }
    };

    return stats;
}

console.log('Advanced Password Generator loaded successfully! 🔐');
