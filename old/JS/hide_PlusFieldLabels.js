$(document).on('custom.before.print.prepare', function () {
	$('[hide-if-empty]').each(function (i, e) {
		if (!getText(e)) {
			$(e).closest('[container-num]').find('.' + $(e).attr('hide-if-empty')).hide();
		}
	});
});

