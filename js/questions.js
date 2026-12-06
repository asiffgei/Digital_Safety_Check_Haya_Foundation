/**
 * Digital Safety Check - question bank and roles
 * Haya Foundation | IT Innovation Wing
 *
 * Each question:
 *   topic   - short topic label (shown as a chip)
 *   emoji   - decorative emoji
 *   q       - question text
 *   options - exactly 4 short answer options
 *   answer  - index of the correct option in `options`
 *
 * Options are shuffled at runtime for every attempt, so the position
 * (letter) of the correct answer changes each time.
 */
(function (root) {
  'use strict';

  var QUESTIONS = [
    { topic: 'Malware', emoji: '🦠',
      q: 'Which type of malware is likely to be the most impactful?',
      options: ['Worm', 'Dropper', 'Ransomware', 'Virus'], answer: 2 },

    { topic: 'Social Engineering', emoji: '💬',
      q: 'What type of social engineering attack uses SMS (text messages) to communicate with the victim?',
      options: ['Smishing', 'Vishing', 'Phishing', 'Kishing'], answer: 0 },

    { topic: 'Authentication', emoji: '🔐',
      q: 'When two or more authentication methods are used, what is it called?',
      options: ['Multitiered authentication factor', 'Multifactor authentication', 'Multicommon factor authentication', 'Multiauthentication factor'], answer: 1 },

    { topic: 'Biometrics', emoji: '👆',
      q: 'Which of these is NOT used for biometrics?',
      options: ['Voice', 'Iris', 'Hair', 'Fingerprint'], answer: 2 },

    { topic: 'Password Strength', emoji: '🔑',
      q: 'Which password is more secure?',
      options: ['keepyourpasswordsecuretoyourself', 'pass123!!', 'P@$$w0rD', 'KeepY0urPasswordSafe!'], answer: 3 },

    { topic: 'Malware Spread', emoji: '🪱',
      q: 'Which of the following malware does not need a host file or human interaction to spread and disrupt systems?',
      options: ['Worm', 'Virus', 'Trojan', 'Malware'], answer: 0 },

    { topic: 'Password Attacks', emoji: '🔨',
      q: 'What is the act of guessing every possible password combination of an account?',
      options: ['Brute-force attack', 'Pass the hash', 'Dictionary attack', 'Social engineering'], answer: 0 },

    { topic: 'CIA Triad', emoji: '💾',
      q: 'Which security principle is violated if data is corrupted by faulty memory while being stored on a hard disk?',
      options: ['Availability', 'Confidentiality', 'Integrity', 'Possession'], answer: 2 },

    { topic: 'Phishing', emoji: '🎣',
      q: 'A company employee receives an email asking them to click a link and enter their login credentials on a fake company website. What type of attack is this?',
      options: ['DDoS attack', 'Phishing attack', 'Brute-force attack', 'Man-in-the-middle attack'], answer: 1 },

    { topic: 'Pass-the-Hash', emoji: '🕵️',
      q: 'A security administrator discovers that an attacker has gained access to a user\'s password hash and uses it to authenticate without knowing the original password. Which attack is being performed?',
      options: ['Dictionary attack', 'Password spraying', 'Pass-the-hash attack', 'Shoulder surfing'], answer: 2 }
  ];

  /* Roles awarded by percentage (highest first) */
  var BANDS = [
    { minPct: 90, role: 'Cyber Guardian',  range: '90 – 100%', level: 'Achievement',   emoji: '🏆', color: '#15803d',
      msg: 'Outstanding! You think like a security expert. Share your knowledge with others.' },
    { minPct: 70, role: 'Security Defender', range: '70 – 89%', level: 'Achievement',  emoji: '🥇', color: '#1d4ed8',
      msg: 'Very good! Your defences are strong. A little more practice and you will be a Guardian.' },
    { minPct: 50, role: 'Safety Explorer', range: '50 – 69%', level: 'Achievement',    emoji: '🥈', color: '#b45309',
      msg: 'Good effort! You know the basics. Keep learning and try again.' },
    { minPct: 0,  role: 'Safety Starter',  range: 'Below 50%', level: 'Participation', emoji: '🌱', color: '#be185d',
      msg: 'A great start! Learn the key terms and retake the quiz to level up.' }
  ];

  root.DSC = root.DSC || {};
  root.DSC.QUESTIONS = QUESTIONS;
  root.DSC.BANDS = BANDS;
})(window);
