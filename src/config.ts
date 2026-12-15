/** Change these two values to open applications for the next cohort. */
export const APPLY_DEADLINE = '2026-07-10T23:59:59+02:00'
export const NEXT_COHORT = 3

export const applicationsOpen = () => Date.now() < new Date(APPLY_DEADLINE).getTime()

export const EMAIL = 'telqAI@stemcsclub.org'
export const SOCIAL = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/telqai-program/' },
  { name: 'Instagram', href: 'https://www.instagram.com/stem_computer_science_club/' },
  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100094026166056' },
]
