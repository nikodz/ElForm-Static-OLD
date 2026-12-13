$(document).on('custom.before.print.prepare', function () {
	$('[default-print-text]').each(function (i, e) {
		if (!getText(e)) {
			var className = $(e).attr('default-print-class');
			var spanHtml = '<span class="' + className + '">' + $(e).attr('default-print-text') + '</span>';
			$(e).replaceWith(spanHtml);
		}
	});
});
