try {
  const theme = localStorage.getItem('qw_theme')
  if (theme === 'dark' || (!theme && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('app-dark')
  }
} catch (error) {
  console.warn('Theme preference unavailable', error)
}
