<!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<header class="header" id="site-header">
  <div class="container nav">
    <a class="logo" href="<?php echo esc_url(home_url('/')); ?>" aria-label="Trang chủ Swift Go">
      <?php if (function_exists('the_custom_logo') && has_custom_logo()): ?>
        <?php the_custom_logo(); ?>
      <?php else: ?>
        Swift Go
      <?php endif; ?>
    </a>
    <nav class="nav-links" aria-label="Điều hướng chính">
      <?php wp_nav_menu([
        'theme_location' => 'primary',
        'container' => false,
        'items_wrap' => '%3$s'
      ]); ?>
    </nav>
    <div class="auth">
      <a class="btn btn-ghost" href="#">Đăng ký</a>
      <a class="btn btn-primary" href="#">Đăng nhập</a>
    </div>
  </div>
</header>
<main>
