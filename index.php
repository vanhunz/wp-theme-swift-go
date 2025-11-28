<?php
/**
 * The main template file
 * Fallback template for all pages
 */

get_header(); ?>

<section class="container" style="padding: 40px 0;">
  <?php if (have_posts()) : ?>
    <?php while (have_posts()) : the_post(); ?>
      <article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
        <h1><?php the_title(); ?></h1>
        <div class="entry-content">
          <?php the_content(); ?>
        </div>
      </article>
    <?php endwhile; ?>
  <?php else : ?>
    <p>Không tìm thấy nội dung.</p>
  <?php endif; ?>
</section>

<?php get_footer(); ?>
