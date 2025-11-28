# Swift Go — WordPress Theme

A lightweight WordPress theme for a travel brand (Swift Go) with a styled homepage and a search results page.

## Features
- Front page with destination/date/occupancy search
- Search page template (`Search`) with filters, sort, and demo data
- Responsive, modern UI (Inter font, flatpickr)
- Custom Logo + Primary Menu

## Install
1. Zip this folder `wp-theme-swift-go`.
2. In WordPress Admin → Appearance → Themes → Add New → Upload Theme → choose the zip → Install → Activate.
3. Go to Appearance → Customize → Site Identity → upload your logo (use the provided Swift Go logo).
4. Create a page named `Search` and assign Template: `Search`. Publish.
5. Go to Settings → Reading → set "Your homepage displays" to "A static page", select any page as Home (or create one named `Home`). This theme provides a custom `front-page.php` as homepage.
6. Appearance → Menus → create and assign to `Primary Menu`.

## Usage
- On the homepage, use the search bar. Submission redirects to your `/search/` page with query params.
- The search page lists demo stays and allows filter/sort on the client side.

## Notes
- This is a starter theme for demo. To make real listings, add a custom post type for stays or integrate with an API.
- Assets live under `assets/`. Modify styles in `assets/css/*.css` and scripts in `assets/js/*.js`.
