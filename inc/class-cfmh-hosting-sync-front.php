<?php
/**
 * User for front-end output/data
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

if ( ! class_exists( 'CFMH_Hosting_Sync_Front' ) ) :

	/**
	 * Hosting Sync Front class
	 *
	 * @since 1.0
	 */
	class CFMH_Hosting_Sync_Front {

		static $page_id = 0;
		static $is_index_page = false;
		
		/**
		 * Enqueueu assets
		 *
		 * @since 1.1
		 */
		public static function assets() {
			if ( is_singular( 'captivate_podcast' ) ) {
				wp_enqueue_script( 'cfmsync-player-api', CFMH_URL . 'captivate-sync-assets/js/player-api-min.js', array(), '1.1.0', true );
				wp_enqueue_script( 'cfmsync-player-js', CFMH_URL . 'captivate-sync-assets/js/player-js-min.js', array( 'jquery' ), '1.1.0', true );
			}
		}

		/**
		 * Index page
		 *
		 * @since 1.0
		 * @param string $query  Query to search.
		 * @return query_set
		 */
		public static function index_page( $query ) {

			self::$page_id = $query->queried_object_id;

			$shows       = cfm_get_shows();
			$index_pages = array();

			if ( ! empty( $shows ) ) {
				foreach ( $shows as $show ) {
					if ( '' != $show['index_page'] ) {
						$index_pages[ $show['index_page'] ] = $show['id'];
					}
				}
			}
			
			$queried_object_id = $query->queried_object_id; // current page id.

			if ( array_key_exists( $queried_object_id, $index_pages ) && $query->is_main_query() ) {
				
				self::$is_index_page = true;

				add_filter( 'template_include', 'cfm_index_page_template', 99 );

				/**
				 * Index page
				 *
				 * @since 1.0
				 * @param string $template  Template for index.
				 * @return new template
				 */
				function cfm_index_page_template( $template ) {
					
					$captivate_template = locate_template( array( 'captivate.php' ) );
					$index_template = locate_template( array( 'index.php' ) );
					
					if ( '' != $captivate_template ) {
						return $captivate_template;
					} else {
						if ( '' != $index_template ) {
							return $index_template;
						}
					}

				}

				$show_id = $index_pages[ $queried_object_id ];

				add_filter( 'pre_option_page_for_posts', array( 'CFMH_Hosting_Sync_Front', 'pre_option_page_for_posts_function' ) );
				add_filter( 'pre_option_show_on_front', array( 'CFMH_Hosting_Sync_Front', 'pre_option_show_on_front_function' ) );

				$query->set( 'post_type', 'captivate_podcast' );
				$query->is_singular = false;
				$query->is_page     = true;

				$query->set( 'meta_key', 'cfm_show_id' );
				$query->set( 'meta_value', $show_id );

			}

		}

		/**
		 * Page for posts
		 *
		 * @since 1.0
		 * @return int
		 */
		public static function pre_option_page_for_posts_function() {
			return self::$page_id;
		}

		/**
		 * Page for front
		 *
		 * @since 1.0
		 * @return string
		 */
		public static function pre_option_show_on_front_function() {
			return 'page';
		}
		
		/**
		 * Index page title
		 *
		 * @since 1.0
		 * @param array $title_parts
		 * @return $title_parts
		 */
		public static function index_page_title( $title_parts ) {
			
			if ( self::$is_index_page ) {
			
				$title_parts['title'] = get_the_title( self::$page_id );
			
			}
			
			return $title_parts;
			
		}

		/**
		 * Rewrite captivate_podcast slug
		 *
		 * @since 1.0
		 * @param array  $args  Arguements.
		 * @param string $post_type  Post type.
		 * @return array
		 */
		public static function register_post_type_args( $args, $post_type ) {

			if ( 'captivate_podcast' === $post_type ) {

				$post_slug = basename( parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH ) );
				$post_id   = ( $post = get_page_by_path( $post_slug, OBJECT, 'captivate_podcast' ) ) ? $post->ID : 0;

				$cfm_show_id = get_post_meta( $post_id, 'cfm_show_id', true );

				$args['rewrite']['slug'] = cfm_get_show_page( $cfm_show_id, 'slug' );

				if ( ! is_admin() ) {
					flush_rewrite_rules();
				}
			}

			return $args;
		}

		/**
		 * Modify content output
		 *
		 * @since 1.0
		 * @param string $content  Contents.
		 * @return string
		 */
		public static function content_filter( $content ) {
			
			if ( ! class_exists( 'PWFT' ) ) {
				
				$output    = '';
				$page_id   = self::$page_id;
				$post_id   = get_the_ID();
				$post_type = get_post_type( $post_id );

				if ( 'captivate_podcast' == $post_type ) {

					global $wpdb;
					$table_name     = $wpdb->prefix . 'cfm_shows';
					$page_show_id   = $wpdb->get_row( $wpdb->prepare( "SELECT show_id FROM $table_name WHERE cfm_option = %s AND cfm_value = %s", 'index_page', $page_id ) );
					$cfm_episode_id = get_post_meta( $post_id, 'cfm_episode_id', true );

					$index_page = null !== $page_show_id ? cfm_get_show_info( $page_show_id->show_id, 'index_page' ) : 0;

					if ( $page_id === (int) $index_page ) {
						$output .= '<h2 class="entry-title"><a href="' . get_permalink() . '" rel="bookmark">' . get_the_title() . '</a></h2>';
					}

					$output .= '<div style="width: 100%; height: 170px; margin-bottom: 20px; border-radius: 10px; overflow:hidden; border: 1px solid #d6d6d6;"><iframe style="width: 100%; height: 170px;" frameborder="no" scrolling="no" seamless allow="autoplay" src="https://player.captivate.fm/' . $cfm_episode_id . '"></iframe></div>';

					$output .= $content;

					if ( $page_id === (int) $index_page ) {
						$output .= '<p><a href="' . get_permalink() . '" rel="bookmark">Listen to this episode</a></p>';
					}
					
				} else {
					$output .= $content;
				}
				return $output;
			} else {
				return $content;
			}
			
		}
		
		/**
		 * Modify content output to add the auto-timestamp
		 *
		 * @since 1.0
		 * @param string $content  Contents.
		 * @return string
		 */
		public static function content_auto_timestamp( $content ) {
			
			$output = '';

			if ( is_singular( 'captivate_podcast' ) ) {
				
				// auto-timestamp pattern.
                $pattern = '/(?:[0-5]\d|2[0-3]):(?:[0-5]\d):?(?:[0-5]\d)?/';
				
				$found_timestamp = preg_replace_callback(
					$pattern,
					function ($m) {
						  return empty($m[1]) ? '<a href="javascript: void(0);" class="cp-timestamp" data-timestamp="'. $m[0] . '">'. $m[0] . '</a>' : $m[0];
					},
					$content
				);
				
				if ( $found_timestamp ) {
					$output = $found_timestamp;
				}
				
			} else {
				$output .= $content;
			}
			
			return $output;
			
		}

		/**
		 * Edit post link
		 *
		 * @since 1.0
		 * @param string $link Link for episode.
		 * @return string
		 */
		public static function edit_post_link( $link ) {
			global $post;
			$post_id     = $post->ID;
			$cfm_show_id = get_post_meta( $post_id, 'cfm_show_id', true );

			$captivate_edit_link = '<a class="post-edit-link" href="' . esc_url( admin_url( 'admin.php?page=cfm-hosting-edit-episode&show_id=' . $cfm_show_id . '&eid=' . $post_id ) ) . '">Edit <span class="screen-reader-text">' . $post->post_title . '</span></a>';

			return ( 'captivate_podcast' === get_post_type() ) ? $captivate_edit_link : $link;
		}

		/**
		 * Add twitter card
		 *
		 * @since 1.0
		 * @return string
		 */
		public static function add_meta_card() {

			if ( is_singular( 'captivate_podcast' ) ) {

				global $post;
				$post_id = $post->ID;

				$cfm_episode_id        = get_post_meta( $post_id, 'cfm_episode_id', true );
				$cfm_episode_title     = get_the_title( $post_id );
				$cfm_episode_shownotes = cfm_limit_characters( get_the_excerpt(), 140, '' );
				$cfm_episode_content   = cfm_limit_characters( get_the_excerpt(), 152, '' );
				$cfm_episode_artwork   = get_post_meta( $post_id, 'cfm_episode_artwork', true );

				$cfm_episode_seo_title   = get_post_meta( $post_id, 'cfm_episode_seo_title', true );
				$cfm_episode_seo_description   = get_post_meta( $post_id, 'cfm_episode_seo_description', true );


				echo '	<meta property="twitter:card" content="player" />' . "\n";
				echo '	<meta property="twitter:player" content="https://player.captivate.fm/' . esc_attr( $cfm_episode_id ) . '/twitter/">' . "\n";
				echo '	<meta name="twitter:player:width" content="540">' . "\n";
				echo '	<meta name="twitter:player:height" content="177">' . "\n";
				echo '	<meta property="twitter:title" content="' . esc_attr($cfm_episode_seo_title ? $cfm_episode_seo_title : $cfm_episode_title ) . '">' . "\n";
				echo '	<meta property="twitter:description" content="' . esc_attr($cfm_episode_seo_description ? $cfm_episode_seo_description : $cfm_episode_shownotes ) . '">' . "\n";
				echo '	<meta property="twitter:site" content="@CaptivateAudio">' . "\n";
				echo '	<meta property="twitter:image" content="' . esc_attr( $cfm_episode_artwork ) . '" />' . "\n";

				if( $cfm_episode_seo_title || $cfm_episode_title ) {
					echo '	<meta property="og:title" content="' . esc_attr($cfm_episode_seo_title ? $cfm_episode_seo_title : $cfm_episode_title ) . '">' . "\n";
				}

				echo '	<meta property="og:description" content="' . esc_attr($cfm_episode_seo_description ? $cfm_episode_seo_description : $cfm_episode_content . '...' ) . '">' . "\n";
				echo '	<meta property="description" content="' . esc_attr($cfm_episode_seo_description ? $cfm_episode_seo_description : $cfm_episode_content . '...' ) . '">' . "\n";

			}

		}

		/**
		 * Add show feed rss
		 *
		 * @since 1.0
		 * @return string
		 */
		public static function add_show_feed_rss() {
			$shows = cfm_get_shows();
			if ( 1 == count( $shows ) ) {
				echo '<link rel="alternate" type="application/rss+xml" title="RSS feed for ' . esc_attr( $shows[0]['title'] ) . '" href="' . esc_url( $shows[0]['feed_url'] ) . '" />' . "\n";
			}
		}

	}

endif;
