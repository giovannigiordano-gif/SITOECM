<?php
/**
 * Contatti (/contatti/): solo i canali diretti (email segreteria, supporto studenti, WhatsApp), senza modulo.
 *
 * @package ecm
 */

defined( 'ABSPATH' ) || exit;

get_header();
the_post();

$ecm_channels = array();
if ( ecm_opt( 'email_segreteria' ) ) {
	$ecm_channels[] = array( 'mail', __( 'Segreteria', 'ecm' ), __( 'Informazioni su corsi, iscrizioni e pagamenti.', 'ecm' ), antispambot( (string) ecm_opt( 'email_segreteria' ) ), 'mailto:' . antispambot( (string) ecm_opt( 'email_segreteria' ) ), true );
}
if ( ecm_opt( 'email_supporto' ) ) {
	$ecm_channels[] = array( 'student', __( 'Supporto studenti', 'ecm' ), __( 'Per chi è già iscritto: accesso alla piattaforma, lezioni, attestati.', 'ecm' ), antispambot( (string) ecm_opt( 'email_supporto' ) ), 'mailto:' . antispambot( (string) ecm_opt( 'email_supporto' ) ), true );
}
if ( ecm_opt( 'whatsapp_number' ) ) {
	$ecm_channels[] = array( 'whatsapp', 'WhatsApp', __( 'La via più rapida per una domanda veloce.', 'ecm' ), (string) ecm_opt( 'whatsapp_display' ), ecm_whatsapp_generic(), false );
}
?>
<?php
$ecm_intro = trim( (string) get_the_content() );
ecm_hero(
	array(
		'size'      => 'compact',
		'title'     => get_the_title(),
		'lead_html' => '' !== $ecm_intro ? apply_filters( 'the_content', $ecm_intro ) : '<p>' . esc_html__( 'Scrivici per informazioni su un corso, sull’iscrizione o sull’accesso alla piattaforma.', 'ecm' ) . '</p>',
		'image'     => 'hero-contatti',
		'ring_text' => __( 'Scrivici', 'ecm' ),
		'scroll'    => '#canali',
	)
);
?>

<section class="channels section-tight" id="canali" aria-label="<?php esc_attr_e( 'Canali di contatto', 'ecm' ); ?>">
	<div class="wrap">
		<ul class="channels__list">
			<?php foreach ( $ecm_channels as $ecm_ch ) : ?>
				<li class="channel" data-reveal="fade">
					<span class="channel__icon" aria-hidden="true"><?php echo ecm_icon( $ecm_ch[0] ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
					<div class="channel__body">
						<h2 class="channel__title"><?php echo esc_html( $ecm_ch[1] ); ?></h2>
						<p class="channel__text"><?php echo esc_html( $ecm_ch[2] ); ?></p>
					</div>
					<div class="channel__actions">
						<a class="channel__value" href="<?php echo esc_url( $ecm_ch[4] ); ?>" <?php echo $ecm_ch[5] ? '' : 'target="_blank" rel="noopener"'; ?>><?php echo esc_html( $ecm_ch[3] ); ?></a>
						<?php if ( $ecm_ch[5] ) : ?>
							<button type="button" class="icon-btn icon-btn--sm" data-copy="<?php echo esc_attr( $ecm_ch[3] ); ?>" aria-label="<?php echo esc_attr( sprintf( /* translators: %s indirizzo */ __( 'Copia %s', 'ecm' ), $ecm_ch[3] ) ); ?>"><?php echo ecm_icon( 'copy' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></button>
						<?php endif; ?>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>

<?php
get_footer();
