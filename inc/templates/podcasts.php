<?php
/**
 * Template page for shows list
 */
?>

<div class="wrap cfmh cfm-hosting-podcasts">

	<?php require CFMH . 'inc/templates/header.php'; ?>
	
	<?php $shows = cfm_get_shows(); ?>
	
	<div id="cfm-message" class="cfm-message"></div>
	
	<div class="cfm-content-wrap">

		<div class="cfm-shows">

			<div class="row">

				<div class="col-12">
					
					<div class="mb-4">
												
						<?php
						if ( isset( $_GET['page'] ) && ( 'cfm-hosting-publish-episode' != sanitize_text_field( wp_unslash( $_GET['page'] ) ) ) ) :

							if ( ! empty( $shows ) ) {
								echo '<button name="syncShows" class="btn btn-secondary btn-sm mr-4">Manually Sync Show Data</button>';
							}
							?>

							<button type="button" name="CFMPickShows" class="btn btn-secondary btn-sm">Add/Remove Shows</button>
						
						<?php endif; ?>

					</div>

				</div>
			
				<?php

				if ( ! empty( $shows ) ) {

					foreach ( $shows as $show ) {
						?>

						<div class="col-lg-6 mb-4">							

							<div class="media show-object">
								<img class="mr-3" src="<?php echo esc_attr( $show['artwork'] ); ?>" alt="<?php echo esc_attr( $show['title'] ); ?>'s Artwork" width="160px" height="160px">
								<div class="media-body">
									<h5 class="mt-0 mb-1"><?php echo esc_html( cfm_limit_characters( $show['title'], 30 ) ); ?></h5>
									<div class="small last-sync">
										<strong>Last Sync:</strong> <?php echo esc_html( gmdate( 'Y-m-d h:ia', strtotime( $show['last_synchronised'] ) ) ); ?>
									</div>
									<div class="mt-2">
										<?php
										printf(
											__( '%s' ),
											wp_dropdown_pages(
												array(
													'name' => 'page_for_show',
													'id'   => $show['id'],
													'echo' => 0,
													'show_option_none' => __( '&mdash; Page Mapping &mdash;' ),
													'option_none_value' => '0',
													'class' => 'form-control',
													'selected' => cfm_get_show_info(
														$show['id'],
														'index_page'
													),
												)
											)
										);
										?>
									</div>

									<hr>

									<a target="_blank" href="https://my.captivate.fm/dashboard/shows/<?php echo esc_attr( $show['id'] ); ?>" class="btn btn-sm btn-secondary float-left mr-1">Show Settings</a>

									<a href="<?php echo esc_url( admin_url( 'admin.php?page=cfm-hosting-publish-episode&show_id=' . $show['id'] ) ); ?>" class="btn btn-sm btn-primary float-right ml-1">Publish Episode</a>
									
									<div class="clear"></div>

								</div>

							</div>
						</div>

					<?php } ?>
					
				<?php } else { ?>

					<div class="col-12">
						
						<div class="alert alert-warning">
							No shows synchronized to this website, yet.
						</div>
						
					</div>
						

				<?php } ?>	

			</div>

		</div>

		<?php require CFMH . 'inc/templates/footer.php'; ?>

	</div><!--/ .cfm-content-wrap -->
	
</div><!--/ .wrap -->

<!-- Modal -->
<div class="modal fade" id="SyncShows" tabindex="-1" role="dialog">
	<div class="modal-dialog  modal-lg" role="document">
		<div class="modal-content">
			<div class="modal-header">
				<h5 class="modal-title" id="SyncShowsLabel">My Shows</h5>
				<button type="button" class="close" data-dismiss="modal" aria-label="Close">
					<span aria-hidden="true">&times;</span>
				</button>
			</div>
			<div class="modal-body">
				<div class="cfm-sync-progress"></div>
				<ul class="cfm-sync-shows"></ul>
				<div class="cfm-sync-add-show" style="display: none;">
					You haven’t created any podcasts with Captivate yet. <a href="https://my.captivate.fm/dashboard/shows/new-podcast" target="_blank">Create your first show</a>.
				</div>
			</div>
			<div class="modal-footer">
				<button type="button" class="btn btn-secondary float-left" data-dismiss="modal">Close</button>
				<button type="button" class="btn btn-primary select-shows" name="selectShows"><i class="hide fas fa-spinner fa-spin"></i> Select &amp; Sync Shows</button>
			</div>
		</div>
	</div>
</div>
