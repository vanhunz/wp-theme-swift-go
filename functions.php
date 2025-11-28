<?php
/**
 * Swift Go Theme functions
 */

if (!defined('ABSPATH')) { exit; }

add_action('after_setup_theme', function(){
  add_theme_support('title-tag');
  add_theme_support('post-thumbnails');
  add_theme_support('custom-logo', [
    'height' => 64,
    'width' => 200,
    'flex-height' => true,
    'flex-width' => true,
  ]);
  register_nav_menus([
    'primary' => __('Primary Menu', 'swiftgo'),
  ]);
});

add_action('wp_enqueue_scripts', function(){
  $ver = '0.1.0';
  $theme_uri = get_template_directory_uri();

  // Fonts & vendor (CDN)
  wp_enqueue_style('swiftgo-fonts', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap', [], null);
  wp_enqueue_style('swiftgo-flatpickr', 'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css', [], null);

  // Theme styles
  wp_enqueue_style('swiftgo-styles', $theme_uri . '/assets/css/styles.css', ['swiftgo-fonts','swiftgo-flatpickr'], $ver);
  wp_enqueue_style('swiftgo-chat', $theme_uri . '/assets/css/chat.css', ['swiftgo-styles'], $ver);
  if (is_front_page()) {
    wp_enqueue_style('swiftgo-home', $theme_uri . '/assets/css/home.css', ['swiftgo-styles'], $ver);
  }

  // Extra results styles when on search page template
  if (is_page_template('page-search.php')){
    wp_enqueue_style('swiftgo-results', $theme_uri . '/assets/css/results.css', ['swiftgo-styles'], $ver);
  }

  // Scripts
  wp_enqueue_script('swiftgo-flatpickr', 'https://cdn.jsdelivr.net/npm/flatpickr', [], null, true);
  wp_enqueue_script('swiftgo-app', $theme_uri . '/assets/js/app.js', ['swiftgo-flatpickr'], $ver, true);
  wp_enqueue_script('swiftgo-chat-js', $theme_uri . '/assets/js/chat.js', ['swiftgo-app'], $ver, true);
  wp_enqueue_script('swiftgo-img-fallback', $theme_uri . '/assets/js/img-fallback.js', [], $ver, true);

  // Localize URLs for JS
  $search_page = get_page_by_path('search');
  $search_url = $search_page ? get_permalink($search_page) : home_url('/search/');
  wp_localize_script('swiftgo-app', 'swiftgo', [
    'searchUrl' => $search_url,
  ]);
  wp_localize_script('swiftgo-chat-js', 'swiftgoChat', [
    'ajaxUrl' => admin_url('admin-ajax.php'),
  ]);

  if (is_page_template('page-search.php')){
    wp_enqueue_script('swiftgo-search', $theme_uri . '/assets/js/search.js', [], $ver, true);
  }
});

/**
 * AJAX handler cho AI Chat.
 * Yêu cầu: thêm hằng số OPENAI_API_KEY trong wp-config.php (nếu muốn gọi OpenAI).
 * Nếu chưa có key, trả về phản hồi mô phỏng.
 */
function swiftgo_ai_chat_handler(){
  if (!isset($_POST['prompt'])){
    wp_send_json_error(['message' => 'Thiếu prompt'], 400);
  }
  $prompt = sanitize_text_field(wp_unslash($_POST['prompt']));

  // Nếu không có API key -> fallback
  if (!defined('OPENAI_API_KEY') || !OPENAI_API_KEY){
    $reply = "Bạn vừa hỏi: $prompt\n(Hãy cấu hình OPENAI_API_KEY trong wp-config.php để nhận phản hồi AI thực sự.)";
    wp_send_json_success(['reply' => $reply]);
  }

  $body = [
    'model' => 'gpt-4o-mini',
    'messages' => [
      ['role' => 'system', 'content' => 'Bạn là trợ lý du lịch hỗ trợ tiếng Việt ngắn gọn, hữu ích.'],
      ['role' => 'user', 'content' => $prompt],
    ],
    'temperature' => 0.7,
  ];

  $response = wp_remote_post('https://api.openai.com/v1/chat/completions', [
    'headers' => [
      'Authorization' => 'Bearer ' . OPENAI_API_KEY,
      'Content-Type'  => 'application/json',
    ],
    'body'    => wp_json_encode($body),
    'timeout' => 30,
  ]);

  if (is_wp_error($response)){
    wp_send_json_error(['message' => $response->get_error_message()], 500);
  }

  $code = wp_remote_retrieve_response_code($response);
  $raw  = wp_remote_retrieve_body($response);
  $data = json_decode($raw, true);
  if ($code !== 200 || !isset($data['choices'][0]['message']['content'])){
    wp_send_json_error(['message' => 'API lỗi, kiểm tra key hoặc quota'], 500);
  }

  $reply = trim($data['choices'][0]['message']['content']);
  wp_send_json_success(['reply' => $reply]);
}
add_action('wp_ajax_ai_chat', 'swiftgo_ai_chat_handler');
add_action('wp_ajax_nopriv_ai_chat', 'swiftgo_ai_chat_handler');

/**
 * Đăng ký Custom Post Type "room" cho phòng / chỗ nghỉ + taxonomy tag.
 */
add_action('init', function(){
  // CPT Room
  register_post_type('room', [
    'labels' => [
      'name' => 'Phòng',
      'singular_name' => 'Phòng',
      'add_new' => 'Thêm phòng',
      'add_new_item' => 'Thêm phòng mới',
      'edit_item' => 'Sửa phòng',
      'new_item' => 'Phòng mới',
      'view_item' => 'Xem phòng',
      'search_items' => 'Tìm phòng',
    ],
    'public' => true,
    'has_archive' => true,
    'menu_icon' => 'dashicons-building',
    'supports' => ['title','editor','thumbnail','excerpt','custom-fields'],
    'rewrite' => [ 'slug' => 'rooms' ],
    'show_in_rest' => true,
  ]);

  // Taxonomy room_tag
  register_taxonomy('room_tag', 'room', [
    'labels' => [
      'name' => 'Thẻ phòng',
      'singular_name' => 'Thẻ phòng',
      'search_items' => 'Tìm thẻ',
      'all_items' => 'Tất cả thẻ',
      'edit_item' => 'Sửa thẻ',
      'update_item' => 'Cập nhật thẻ',
      'add_new_item' => 'Thêm thẻ mới',
      'new_item_name' => 'Tên thẻ mới',
      'menu_name' => 'Thẻ phòng',
    ],
    'public' => true,
    'hierarchical' => false,
    'show_in_rest' => true,
  ]);
});
