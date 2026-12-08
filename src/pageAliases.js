export const placeholderPageRoutes = [
  'course-details-2.html',
  'about.html',
  'instructor-quiz-attempts.html',
  'blog-standard.html',
  'university-program.html',
  'shop.html',
  'contact.html',
  'university-leadership.html',
  'my-profile.html',
  'blog-stories.html',
  'event.html',
  'become-instructor.html',
  'university-about.html',
  'university-campus.html',
  'university-mission.html',
  'university-history.html',
  'event-details.html',
  'instructor.html',
  'up-coming.html',
  'membership-plans.html',
  'privacy-policy.html',
  'error.html',
  'wishlist.html',
  'blog-stories-sidebar.html',
  'blog-list.html',
  'blog-details.html',
  'blog-full-width.html',
  'blog.html',
  'university-admission-overview.html',
  'instructor-quiz-attempts-2.html',
  'course-categories.html',
  'instructor-course-edit.html',
  'university-schedule.html',
  'university-application-form.html',
  'university-apply.html',
  'university-tuition-fees.html',
  'university-financial.html',
  'university-deadlines.html',
  'instructor-my-course-pending.html',
  'instructor-continue-learning.html',
  'instructor-analytics-course.html',
  'instructor-analytics-earning.html',
  'instructor-analytics-statement.html',
  'instructor-analytics-student.html',
  'instructor-active-course.html',
  'instructor-complete-course.html',
  'instructor-reviews-2.html',
  'student-active-course.html',
  'student-complete-course.html',
  'student-reviews-2.html',
  'instructor-setting-password.html',
  'instructor-setting-withdraw.html',
  'instructor-setting-social.html',
  'register.html',
  'student-setting-password.html',
  'student-setting-withdraw.html',
  'student-setting-social.html',
];

export const learningRoutePaths = [
  'parcours',
  'reviser',
  'entrainement',
  'candidat',
  'admin',
];

export function getPlaceholderPageTitle(pageName) {
  return pageName
    .replace(/\.html$/i, '')
    .replace(/-\d+$/, '')
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(' ');
}
