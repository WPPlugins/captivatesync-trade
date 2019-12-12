jQuery( document ).ready(
	function($) {

		/**
		 * Audio uploader
		 */
		var show_id    = $( 'input[name=show_id]' ).val(),
		media_id       = $( 'input[name=media_id]' ),
		media_url      = $( 'input[name=media_url]' ),
		media_size     = $( 'input[name=media_size]' ),
		media_type     = $( 'input[name=media_type]' ),
		media_duration = $( 'input[name=media_duration]' ),
		player         = document.getElementById( 'audio-player' );

		Dropzone.options.podcastDropzone = {
			autoProcessQueue: true,
			uploadMultiple: false,
			parallelUploads: 1,
			maxFiles: 1,
			maxFilesize: 150,
			url: cfm_script.cfm_url + '/shows/' + show_id + '/media',
			acceptedFiles: '.mp3',
			addRemoveLinks: false,
			clickable: '#upload-audio',
			dictDefaultMessage: '<div class="upload-icon"><i class="fal fa-cloud-upload fa-3x" aria-hidden="true"></i></div><div class="upload-click-text">Drag & drop files <br> or <strong>choose files</strong><br><br><small>Please use an MP3 file with a fixed bitrate!</small></div>',

			init: function() {
				var podcastDropzone = this;

				existingFile = media_url.val();

				if ( existingFile ) {

					var mockFile = {
						name: existingFile.replace( /^.*[\\\/] / , '' ),
						size: 1,
						status: 'success',
						accepted: true,
						processing: true
					};

					podcastDropzone.files.push( mockFile );
					podcastDropzone.emit( 'addedfile', mockFile );
					podcastDropzone.emit( 'complete', mockFile );
				}

				podcastDropzone.on(
					'addedfile',
					function(file) {

						var fileName = file.name,
						filesCount   = podcastDropzone.files.length;

						$( '#podcast-dropzone .dz-preview' ).html( '<p><i class="fas fa-check-circle fa-4x" aria-hidden="true"></i></p><p><strong>' + fileName + '</strong><br><br><small>Happy with the file? Click "Upload Audio File"!</small></p>' );

						// remove other files.
						if ( filesCount > 1 ) {
							$.each(
								podcastDropzone.files,
								function(index, file) {
									if ( index < filesCount - 1 ) {
										podcastDropzone.removeFile( file );
									}
								}
							);
						}
					}
				);

				podcastDropzone.on(
					'sending',
					function(file, xhr, formData) {

						xhr.setRequestHeader( "Authorization", "Bearer " + cfm_script.cfm_token );

					}
				);

				podcastDropzone.on(
					'processing',
					function( file, response ) {

						// show episode fields.
						$( '#cfm-episode-uploader' ).fadeOut(
							100,
							function () {

								// show preloader.
								$( '#cfm-episode-upload-preloader' ).show();
								$( '#cfm-episode-upload-preloader .cfm-episode-upload-message' ).html( ' <p>Uploading your audio</p>' );
								$( '#cfm-episode-upload-preloader .cfm-episode-upload-progress' ).show();

								$( '#cfm-episode-details' ).fadeIn(
									500,
									function() {
										$( 'html, body' ).animate( { scrollTop: $( '#cfm-episode-upload-preloader' ).offset().top }, 1000 );
									}
								);
							}
						);

					}
				);

				podcastDropzone.on(
					'uploadprogress',
					function(file, progress, bytesSent) {

						$( '#cfm-episode-upload-preloader .cfm-episode-upload-progress .progress-bar' ).css( 'width', progress + '%' );

					}
				);

				podcastDropzone.on(
					'success',
					function( file, response ) {


						var returned_media = JSON.parse( response ),
						media              = returned_media.media.id,
						file_url           = media.media_url,
						filename           = file_url.replace( /^.*[\\\/] / , '' );

						media_url.val( file_url );
						media_id.val( media.id );
						media_size.val( media.media_size );
						media_duration.val( media.media_duration );
						media_type.val( media.media_type );

						$( '#cfm-episode-upload-preloader .cfm-episode-upload-message' ).html( ' <p><span class="text-success"><i class="fas fa-check"></i></span> Successfully uploaded media file <strong>' + filename + '</strong> to this episode</p>' );
						$( '#cfm-episode-upload-preloader .cfm-episode-upload-progress' ).fadeOut();

						$( '#cfm-episode-details .cfm-submit button[name=episode_publish]' ).prop( 'disabled', false );

						// show uploaded audio.
						$( '.cfm-field.cfm-episode-audio' ).show();
						$( '.cfm-field.cfm-episode-audio .uploaded-audio-name' ).text( filename );
						$( '#audio-player source' ).prop( 'src', file_url );
						player.load();

						// show replace audio option.
						$( '.cfm-field.cfm-episode-audio-replace' ).show();
						$( '#audio-replace' ).prop( 'checked', false );
						
						// remove uplaod error if any
						$( '#upload-audio' ).removeClass( 'cfm-field-error' );
						$( '#upload-audio-error' ).remove();
					}
				);

				podcastDropzone.on(
					'error',
					function( file, response ) {

						$( '#cfm-episode-upload-preloader .cfm-episode-upload-message' ).html( '<p><span class="text-danger"><i class="fas fa-times"></i></span> Media file upload error</p>' );
						$( '#cfm-episode-upload-preloader .cfm-episode-upload-progress' ).fadeOut();

						// show the inline uploader.
						$( '#cfm-episode-uploader' ).show();
						$( '.cfm-field.cfm-episode-audio-upload' ).show();
					}
				);

				podcastDropzone.on(
					'complete',
					function(file, response) {

						// move uploader to episode details.
						$( '#cfm-episode-uploader' ).appendTo( '#cfm-episode-details .cfm-episode-audio-upload' );

						// reset uploader.
						podcastDropzone.removeAllFiles( true );

					}
				);

			}
		};

		$( '#upload-media' ).click(
			function () {
				$( '#cfm-episode-uploader' ).fadeOut(
					100,
					function () {
						$( '#cfm-media-library' ).fadeIn( 300 );

						if ( $( '#cfm-episode-details' ).is( ':visible' ) ) {
							$( '#cfm-episode-details' ).fadeOut( 100 );
							$( 'html, body' ).animate( { scrollTop: $( "#cfm-media-library" ).offset().top }, 1000 );
						}

						// move uploader to episode details.
						$( this ).appendTo( '#cfm-episode-details .cfm-episode-audio-upload' );
					}
				);
			}
		);

		$( document ).on(
			'click',
			'#cfm-media-library .cfm-td-action button',
			function(e) {

				var media_id   = $( this ).data( 'id' ),
				media_url      = $( this ).data( 'url' ),
				media_type     = $( this ).data( 'type' ),
				media_duration = $( this ).data( 'duration' ),
				media_filename = media_url.replace( /^.*[\\\/] / , '' );

				$( 'input[name="media_id"]' ).val( media_id );
				$( 'input[name="media_url"]' ).val( media_url );
				$( 'input[name="media_type"]' ).val( media_type );
				$( 'input[name="media_duration"]' ).val( media_duration );

				// show episode fields.
				$( '#cfm-episode-upload-preloader' ).show();
				$( '#cfm-episode-upload-preloader .cfm-episode-upload-progress' ).hide();
				$( '#cfm-episode-upload-preloader .cfm-episode-upload-message' ).html( '<p><span class="text-success"><i class="fas fa-check"></i></span> Audio file <strong>' + media_filename + '</strong> attached to this episode.</p>' );

				$( '#cfm-media-library' ).fadeOut(
					300,
					function() {
						$( '#cfm-episode-details' ).fadeIn(
							500,
							function() {
								$( 'html, body' ).animate( { scrollTop: $( "#cfm-episode-upload-preloader" ).offset().top }, 1000 );
							}
						);
					}
				);

				// move uploader to episode details.
				$( '#cfm-episode-uploader' ).appendTo( '#cfm-episode-details .cfm-episode-audio-upload' );

				$( '#cfm-episode-details .cfm-submit button[name=episode_publish]' ).prop( 'disabled', false );

				// show uploaded audio.
				$( '.cfm-field.cfm-episode-audio' ).show();
				$( '.cfm-field.cfm-episode-audio .uploaded-audio-name' ).text( media_filename );
				$( '#audio-player source' ).prop( 'src', media_url );
				player.load();

				// show replace audio option.
				$( '.cfm-field.cfm-episode-audio-replace' ).show();
				$( '#audio-replace' ).prop( 'checked', false );

			}
		);

		$( '#upload-skip' ).click(
			function () {
				$( '#cfm-episode-uploader' ).fadeOut(
					100,
					function () {
						// move uploader to episode details.
						$( this ).appendTo( '#cfm-episode-details .cfm-episode-audio-upload' ).show();
						$( '.cfm-field.cfm-episode-audio-upload' ).show();

						$( '#cfm-episode-details' ).fadeIn( 300 );
					}
				);
			}
		);

		$( document ).on(
			'click',
			'.cfm-field.cfm-episode-audio .uploaded-audio-play',
			function(e) {

				if ( $( this ).hasClass( 'playing' ) ) {
					method = 'pause';
					$( this ).removeClass( 'playing' );
					$( this ).removeClass( 'fa-pause-circle' );
					$( this ).addClass( 'fa-play-circle' );
				} else {
					method = 'play';
					$( this ).addClass( 'playing' );
					$( this ).removeClass( 'fa-play-circle' );
					$( this ).addClass( 'fa-pause-circle' );
				}

				player[method]();

			}
		);

		$( document ).on(
			'change',
			'#audio-replace',
			function(e) {
				if ( this.checked ) {
					$( '#cfm-episode-uploader' ).show();
					$( '.cfm-field.cfm-episode-audio-upload' ).show();
				} else {
					$( '#cfm-episode-uploader' ).hide();
					$( '.cfm-field.cfm-episode-audio-upload' ).hide();
				}

				// reset uploader.
				Dropzone.forElement( "#podcast-dropzone" ).removeAllFiles( true );
			}
		);

		/**
		 * Display a different episode title on your website?
		 */
		$( '#post_title_check' ).change(
			function(){
				if ($( '#post_title_check:checked' ).length == $( '#post_title_check' ).length) {
					$( '.cfm-field.cfm-website-episode-title' ).fadeIn( 200 );
				} else {
					$( '.cfm-field.cfm-website-episode-title' ).fadeOut( 200 );
				}
			}
		);

		/**
		 * Would you like to use an iTunes episode summary?
		 */
		$( '#itunes_summary_check' ).change(
			function(){
				if ($( '#itunes_summary_check:checked' ).length == $( '#itunes_summary_check' ).length) {
					$( '.cfm-field.cfm-itunes-summary' ).fadeIn( 200 );
				} else {
					$( '.cfm-field.cfm-itunes-summary' ).fadeOut( 200 );
				}
			}
		);

		/**
		 * Would you like to use a longer show notes?
		 */
		$( '#long_description_check' ).change(
			function(){
				if ($( '#long_description_check:checked' ).length == $( '#long_description_check' ).length) {
					$( '.cfm-field.cfm-long-description' ).fadeIn( 200 );
				} else {
					$( '.cfm-field.cfm-long-description' ).fadeOut( 200 );
				}
			}
		);

		$( '.btn-number' ).click(
			function(e){
				e.preventDefault();

				fieldName      = $( this ).attr( 'data-field' );
				type           = $( this ).attr( 'data-type' );
				var input      = $( "input[name='" + fieldName + "']" );
				var currentVal = parseInt( input.val() );
				if ( ! isNaN( currentVal )) {
					if (type == 'minus') {

						if (currentVal > input.attr( 'min' )) {
							input.val( currentVal - 1 ).change();
						}
						if (parseInt( input.val() ) == input.attr( 'min' )) {
							$( this ).attr( 'disabled', true );
						}

					} else if (type == 'plus') {

						if (currentVal < input.attr( 'max' )) {
							input.val( currentVal + 1 ).change();
						}
						if (parseInt( input.val() ) == input.attr( 'max' )) {
							$( this ).attr( 'disabled', true );
						}

					}
				} else {
					input.val( 0 );
				}
			}
		);
		$( '.input-number' ).focusin(
			function(){
				$( this ).data( 'oldValue', $( this ).val() );
			}
		);
		$( '.input-number' ).change(
			function() {

				minValue     = parseInt( $( this ).attr( 'min' ) );
				maxValue     = parseInt( $( this ).attr( 'max' ) );
				valueCurrent = parseInt( $( this ).val() );

				name = $( this ).attr( 'name' );
				if (valueCurrent >= minValue) {
					$( ".btn-number[data-type='minus'][data-field='" + name + "']" ).removeAttr( 'disabled' )
				} else {
					alert( 'Sorry, the minimum value was reached' );
					$( this ).val( $( this ).data( 'oldValue' ) );
				}
				if (valueCurrent <= maxValue) {
					$( ".btn-number[data-type='plus'][data-field='" + name + "']" ).removeAttr( 'disabled' )
				} else {
					alert( 'Sorry, the maximum value was reached' );
					$( this ).val( $( this ).data( 'oldValue' ) );
				}

			}
		);
		$( ".input-number" ).keydown(
			function (e) {
				// Allow: backspace, delete, tab, escape, enter and ..
				if ($.inArray( e.keyCode, [46, 8, 9, 27, 13, 190] ) !== -1 ||
				// Allow: Ctrl+A.
				(e.keyCode == 65 && e.ctrlKey === true) ||
				// Allow: home, end, left, right.
				(e.keyCode >= 35 && e.keyCode <= 39)) {
					 // let it happen, don't do anything.
					 return;
				}
				// Ensure that it is a number and stop the keypress.
				if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
					e.preventDefault();
				}
			}
		);

		/**
		 * Artwork
		 */
		var imageLoader = document.getElementById( 'artwork-upload' ),
		dropbox,
		dropbox         = document.getElementById( "artwork-dropzone" );

		if (imageLoader !== null && dropbox !== null) {
			imageLoader.addEventListener( 'change', handleImage, false );

			function handleImage(e) {
				var reader    = new FileReader();
				reader.onload = function (event) {
					$( '#artwork-preview' ).attr( 'src',event.target.result ).hide().fadeIn( 650 );
				}
				reader.readAsDataURL( e.target.files[0] );
			}

			dropbox.addEventListener( "dragenter", dragenter, false );
			dropbox.addEventListener( "dragover", dragover, false );
			dropbox.addEventListener( "drop", drop, false );

			function dragenter(e) {
				e.stopPropagation();
				e.preventDefault();
			}

			function dragover(e) {
				e.stopPropagation();
				e.preventDefault();
			}

			function drop(e) {
				e.stopPropagation();
				e.preventDefault();
				// you can check e's properties.
				var dt    = e.dataTransfer;
				var files = dt.files;

				// this code line fires your 'handleImage' function (imageLoader change event).
				imageLoader.files = files;
			}
		}

		/**
		 * Date and time picker
		 */
		function change_publish_button(datetime) {
			var d1 = new Date();
			var d2 = new Date( datetime );

			if (d1 > d2) {
				$( '.cfm-submit button[name=episode_publish]' ).html( "Publish Episode" );
				$( '.cfm-submit button[name=episode_update]' ).html( "Update Episode" );
			} else {
				$( '.cfm-submit button[name=episode_publish]' ).html( "Schedule Episode" );
				$( '.cfm-submit button[name=episode_update]' ).html( "Schedule Episode" );
			}
		}

		$( "#publish_date" ).datepicker(
			{
				changeMonth: true,
				changeYear: true,
				showOtherMonths: true,
				selectOtherMonths: true,
				defaultDate: new Date(),
				dateFormat: 'mm/dd/yy',
				dayNamesMin: [ "Su", "Mo", "Tu", "We", "Th", "Fr", "Sa" ],
				onSelect: function(date) {

					change_publish_button( date + ' ' + $( '#publish_time' ).val() );

				}
			}
		);

		$( "#publish_date" ).prop( "autocomplete", "off" );

		$( document ).on(
			'click',
			'.cfm-timepicker .dropdown-menu a.dropdown-item',
			function(e) {

				var val = $( this ).text();
				change_publish_button( $( "#publish_date" ).val() + ' ' + val );

				$( '#publish_time' ).val( val );
			}
		);

		/**
		 * Featured image uploader
		 */
		$( document ).on(
			'click',
			'#featured-image-upload',
			function(e) {

				e.preventDefault();
				var image_frame;
				if ( image_frame ) {
					image_frame.open();
				}

				// Define image_frame as wp.media object.
				image_frame = wp.media(
					{
						title: 'Select Image',
						multiple : false,
						library : {
							type : 'image',
						}
					}
				);

				image_frame.on(
					'close',
					function() {
						// On close, get selections and save to the hidden input.
						// plus other AJAX stuff to refresh the image preview.
						var selection  = image_frame.state().get( 'selection' );
						var gallery_id = 0;

						if ( gallery_id == 0 ) {
							selection.each(
								function(attachment) {
									gallery_id = attachment['id'];
								}
							);
						}

						if ( gallery_id != 0) {

							$( '#featured-image' ).val( gallery_id );
							$( '#featured-image-preview' ).addClass( 'active' );
							Refresh_Featured_Image( gallery_id );
						}

					}
				);

				image_frame.on(
					'open',
					function() {
						// On open, get the id from the hidden input.
						// and select the appropiate images in the media manager.
						var selection = image_frame.state().get( 'selection' );
						ids           = $( '#featured-image' ).val().split( ',' );
						ids.forEach(
							function(id) {
								attachment = wp.media.attachment( id );
								attachment.fetch();
								selection.add( attachment ? [ attachment ] : [] );
							}
						);

					}
				);

				image_frame.open();
			}
		);

		// Ajax request to refresh the image preview.
		function Refresh_Featured_Image( the_id ) {
			$.ajax(
				{
					url: cfmsync.ajaxurl, // from admin.js.
					type: 'post',
					data: {
						action: 'featured_image_preview',
						id: the_id
					},
					success: function(response) {
						if ( response.success === true ) {
							$( '#featured-image-preview' ).attr( 'src', response.data.image ).hide().fadeIn( 650 );
							$( '#featured-image-upload' ).val( 'Remove featured image' );
							$( '#featured-image-upload' ).prop( 'id', 'featured-image-remove' );
						}
					}
				}
			);
		}

		$( document ).on(
			'click',
			'#featured-image-remove',
			function(e) {
				$( '#featured-image' ).val( '0' );
				$( '#featured-image-preview' ).fadeOut();
				$( '#featured-image-remove' ).val( 'Set featured image' );
				$( '#featured-image-remove' ).prop( 'id', 'featured-image-upload' );
			}
		);

		// change content editor
		$( document ).on(
			'click',
			'#enable_wordpress_editor',
			function(e) {
				if ( this.checked ) {
					$( '.cfm-show-captivate-editor' ).addClass('hidden');
					$( '.cfm-show-wordpress-editor' ).removeClass('hidden');
				} else {
					$( '.cfm-show-captivate-editor' ).removeClass('hidden');
					$( '.cfm-show-wordpress-editor' ).addClass('hidden');
				}
			}
		);

		// submit validation.
		$( document ).on(
			'submit',
			'#cfm-form-publish-episode',
			function(e) {
				var button = e.submittedVia;
				var clicked_button = $(document.activeElement).attr("name");
				var post_title 	 = $( '#post_title' ).val(),
				shownotes        = $( 'textarea[name=post_content]' ).val(),
				wordpress_editor_shownotes = tinymce.activeEditor.getContent(),
				media_id         = $( 'input[name=media_id]' ).val(),
				errors           = 0;
				if ( media_id == '' && clicked_button != "episode_draft") {
					$( '#upload-audio' ).addClass( 'cfm-field-error' );
					$( '<div id="upload-audio-error" class="cfm-field-error-text">You must upload an audio for your episode.</div>' ).insertAfter( '#upload-audio' );
					errors += 1;
				}
				if ( post_title == '' ) {
					$( '#post_title' ).addClass( 'cfm-field-error' );
					$( '<div id="post_title-error" class="cfm-field-error-text">You must enter a title for your episode.</div>' ).insertAfter( '#post_title' );
					errors += 1;
				}
				if ( (shownotes == '' || shownotes == '<p><br></p>') && (wordpress_editor_shownotes == '')) {
					$( '#cfm-field-wpeditor' ).addClass( 'cfm-field-error' );
					$( '.cfm-show-description .ql-toolbar.ql-snow' ).addClass( 'cfm-field-error' );
					$( '<div id="shownotes-error" class="cfm-field-error-text">You must enter show notes for your episode.</div>' ).insertAfter( '#cfm-field-wpeditor' );
					errors += 1;
				}
				
				if ( errors > 0 ) {
				
					$('html, body').animate({
						scrollTop: $("#cfm-episode-details").offset().top
					}, 1000);
					
					return false;
				}
			}
		);
		$( document ).on(
			'keyup',
			'#post_title',
			function(e) {
				if ( $(this).val() != '' ) {
					$(this).removeClass( 'cfm-field-error' );
					$( '#post_title-error' ).remove();
				}
			}
		);

		$ ( document ).on(
			'keyup',
			'#seoDescription',
			function(e) {
				var seo_description_width = $(this).val().length < 155 ? $(this).val().length / 155 * 100 : 100;
				var seo_description_color = "orange";
				if(seo_description_width >= 50 && seo_description_width <= 99) {
					seo_description_color = "#29ab57";
				} else if(seo_description_width >= 100) {
					seo_description_color = "#dc3545";
				}
				$('.cfm-seo-description-progress').css( "background-color", seo_description_color );
				$('.cfm-seo-description-progress').css( "width", seo_description_width + '%' );

			}
		);

		// generate slug.
		$( document ).on(
			'focus',
			'#post_title.post-title-empty',
			function(e) {
				$( this ).blur(
					function() {
						if ( $(this).hasClass( 'post-title-empty' ) ) {
							var post_name = convertToSlug( $( this ).val() );

							$( '#post_name' ).val( post_name );
							$( '#new_post_name' ).val( post_name );
							
							if ( $(this).val() != '' ) {
							
								$(this).removeClass( 'post-title-empty' );
							}
						}
					}
				);
			}
		);

		// edit slug.
		$( document ).on(
			'click',
			'#cfm-edit-slug',
			function(e) {

				var new_post_name = convertToSlug( $( '#post_name' ).val() );

				if ( $( this ).hasClass( "active" ) ) {

					if ( new_post_name == '' ) {
						post_title = convertToSlug( $( '#post_title' ).val() );
						$( '#post_name' ).val( post_title );
					} else {
						$( '#post_name' ).val( new_post_name );
					}

					$( '#new_post_name' ).val( new_post_name );

					$( '#post_name' ).prop( 'disabled', true );
					$( this ).text( 'Edit' );
					$( this ).removeClass( 'active' );

				} else {
					$( '#post_name' ).prop( 'disabled', false );
					$( '#post_name' ).focus();
					$( this ).text( 'Save Permalink' );
					$( this ).addClass( 'active' );
				}
			}
		);

		function convertToSlug(Text) {
			return Text
			.toLowerCase()
			.replace( / /g,'-' )
			.replace( /[^\w-]+/g,'' );
		}

		// add category.
		$( document ).on(
			'click',
			'#add_website_category',
			function(e) {

				e.preventDefault();

				var category_parent   = $( '#category_parent' ).val(),
				category_parent_level = $( '#category_parent :selected' ).prop( 'class' );
				category              = $( '#website_category' ).val();

				if ( category != '' ) {

					$.ajax(
						{
							url: cfmsync.ajaxurl,
							type: 'post',
							dataType: 'json',
							data: {
								action: 'add-webcategory',
								category_parent: category_parent,
								category: category,
								_nonce: cfmsync.ajaxnonce
							},
							success: function( response ) {


								if ( 'error' == response ) {
									alert( "Something went wrong. Please contact support." );
								} else {

									$( '.cfm-website-categories-wrap > ul' ).prepend( response.cat_checklist );

									$( '.cfm-category-parent' ).html( response.cat_parent );

									$( '#category_parent' ).prop( "selectedIndex", 0 );
									$( '#website_category' ).val( "" );
								}
							}
						}
					);
				}

				e.preventDefault();

			}
		);

		// add tags.
		$( document ).on(
			'click',
			'#add_website_tags',
			function(e) {

				e.preventDefault();

				var tags = $( '#website_tags' ).val(),
					tags_array = tags.split(","),
					tags_input = [],
					tags_input_lower = [],
					tags_existing = [];
				
				for (i=0;i<tags_array.length;i++){
					tags_input_lower.push($.trim(tags_array[i].toLowerCase()));
				}
				
				$('.cfm-website-tags-wrap ul li label').each( function() {
					var tags_check = $.trim($(this).text().toLowerCase());
					
					// check mark existing tags
					if($.inArray(tags_check, tags_input_lower) !== -1) {
						$(this).find('input[type="checkbox"]').prop('checked', true);
					}
					/*else {
						// uncheck if removed from input
						if ( $(this).find('input[type="checkbox"]:checked').length > 0 ) {
							$(this).find('input[type="checkbox"]').prop('checked', false);
						}
					}*/
					
					tags_existing.push(tags_check);
				});
				
				// get new tags
				for (i=0;i<tags_array.length;i++){
					var new_tags_lower = $.trim(tags_array[i].toLowerCase());
					
					if($.inArray(new_tags_lower, tags_existing) == -1) {
						tags_input.push($.trim(tags_array[i]));
					}
				
				}
				
				if ( tags_input.length !== 0 ) {

					$.ajax(
						{
							url: cfmsync.ajaxurl,
							type: 'post',
							data: {
								action: 'add-tags',
								tags: tags_input.toString(),
								_nonce: cfmsync.ajaxnonce
							},
							success: function( response ) {
								if ( 'error' == response ) {
									alert( "Something went wrong. Please contact support." );
								} else {
									$( '.cfm-website-tags-wrap > ul' ).prepend( response );

									$( '#website_tags' ).val( "" );
								}
							}
						}
					);
				}
				else {
					$( '#website_tags' ).val( "" );
				}
				
				e.preventDefault();

			}
		);

	}
);
