$(document).on('after-elform-load', function () {
	var $loadFormNumerationes = $('[load-form-numeration]');
	$loadFormNumerationes.each(function (i, e) {
		var numerationName = $(e).attr('load-form-numeration');
		var mapIdAttribute = $(e).attr('map-id') || 'numeration-map-id';
		var loadData = function (target) {
			var number = getText(target);
			if (number && !isNaN(+number) && +number > 0) {
				$.ajax({
					type: 'POST',
					url: getUrl('SI/GetFormNumerationData'),
					data: {
						numerationName: numerationName,
						number: +number
					},
					success: function (resp) {
						if (resp && resp.success && resp.data && resp.data.length) {
							$('[' + mapIdAttribute + ']').each(function (i, e) {
								var id = $(e).attr(mapIdAttribute);
								var filtered = resp.data.filter(function (item) { return item.id == id; });
								if (filtered.length > 0) {
									setText(e, filtered[0].value);
								}
							});
						}
					}
				});
			}
		};
		$(e).on('change', function (event) { loadData(event.target); });
		loadData(e);
	});
});