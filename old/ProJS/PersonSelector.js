function createWebmedSelector(options) {
	if (!options
		|| !options.name
		|| !options.search
		|| !options.draw
		|| !options.buttonText
		|| !options.selectCallback
		|| !options.openSelectorParams || typeof (options.openSelectorParams) !== typeof (function () { })
	) {
		return null;
	}
	var name = options.name;
	var selectorClass = 'wm-' + name + '-selector';
	var buttonText = options.buttonText;
	var selectCallback = options.selectCallback;
	var openSelectorParams = options.openSelectorParams;

	var abortController;
	var searchFunc = function (search, customRequestData, actionTargetElement, noSignal) {
		if (!noSignal) {
			if (abortController) {
				abortController.abort();
			}
			abortController = new AbortController();
		}
		return options.search(search, customRequestData, actionTargetElement, noSignal ? null : abortController.signal);
	};

	var openSelector = function (actionTargetElement, openSelectorOptions) {
		if (!openSelectorOptions) {
			return;
		}
		var selectorHtml = '<div>' +
			'<div>' +
			'<input class="form-control ' + selectorClass + '-search" placeholder="ძებნა" />' +
			'</div>' +
			'<div class="' + selectorClass + '-list"></div>' +
			'<button type="button" class="btn-small btn-danger ' + selectorClass + '-clear" style="margin-top: 5px;">გასუფთავება</button>' +
			'</div>';
		var $dialog = bootbox.dialog({
			title: options.searchTitle || "ძებნა",
			message: selectorHtml,
			onEscape: true,
			backdrop: true
		});
		$dialog.on("shown.bs.modal", function () {
			var data = [];
			var lastSearch = "";
			var updateFunc = function () {
				var search = $dialog.find('.' + selectorClass + '-search').val();
				if (!search || lastSearch === search) {
					return;
				}
				lastSearch = search;
				$('.' + selectorClass + '-list').html("");
				searchFunc(search, () => Object.assign(options.customRequestData || {}, openSelectorOptions.requestData || {}), actionTargetElement, false).then(function (resp) {
					data = resp;
					options.draw(data, selectorClass);
				});
			};
			$dialog.find('.' + selectorClass + '-search')
				.on('change', updateFunc)
				.on('keypress', function (event) {
					if (event.which == 13) {
						updateFunc();
					}
				});
			$dialog.find('.' + selectorClass + '-search').focus();
			$dialog.on('click', '.' + selectorClass + '-item td', function (event) {
				var index = $(event.target).parent().attr('row-index');
				selectCallback(actionTargetElement, data[index]);
				$dialog.modal('hide');
			});
			$dialog.find('.' + selectorClass + '-clear')
				.on('click', function (event) {
					selectCallback(actionTargetElement, null);
					$dialog.modal('hide');
				});
		});
	};

	$(document).on('click', '.' + selectorClass + '-button', function (event) {
		openSelector(
			event.target,
			openSelectorParams(event.target)
		);
	});

	return {
		initialize: function ($container, sufix) {
			if (!$container || $container.length === 0) {
				$container = $(document);
			}
			var selectorSufix = sufix ? '-' + sufix : '';
			$container.find('.' + selectorClass + selectorSufix + ':not(.initialized-' + selectorClass + ')').each(function (index, element) {
				var $element = $(element);
				$('<button type="button" class="btn btn-primary btn-sm no-print ' + selectorClass + '-button" target-id="' + (element.id || $(element).attr('user-container-id') || element.getAttribute('field-id')) + '" title="' + buttonText + '">' + buttonText + '</button>').insertBefore($element);
				$element.addClass('initialized-' + selectorClass);
			});
		},
		openSelector: openSelector,
		search: function (search) { return searchFunc(search, null, null, true); },
	}
}
let personDataCache = [];
function twoObjectEquals(obj1, obj2) {
	if (Object.keys(obj1).length !== Object.keys(obj2).length) {
		return false;
	}
	for (let key in obj1) {
		if (obj1[key] !== obj2[key]) {
			return false;
		}
	}
	return true;
}
var PersonSelector = createWebmedSelector({
	name: 'person',
	buttonText: 'პიროვნება',
	selectCallback: function (actionTargetElement, item) {
		var $target = $('[id="' + $(actionTargetElement).attr('target-id') + '"]');
		if ($target.length === 0) {
			$target = $(actionTargetElement).parents('[user-container-user][user-container-guid]').find('[user-container-id="' + $(actionTargetElement).attr('target-id') + '"]');
		}
		if ($target.length === 0) {
			$target = $(actionTargetElement).parents('.custom-container').find('[field-id="' + $(actionTargetElement).attr('target-id') + '"]');
		}
		if (item === null) {
			setText($target[0], '');
			$target.trigger('person_selected', null);
			return;
		}
		var resultText = item.firstname + ' ' + item.lastname;
		if (!$target.hasClass('exclude-person-code')) {
			resultText = '[' + item.code + '] ' + resultText;
		}
		setText($target[0], resultText);
		$target.trigger('person_selected', item);
	},
	openSelectorParams: function (target) {
		if (target) {
			let container = target.closest('[user-container-guid][user-container-user]');
			if (!container) {
				container = target.closest('.custom-container');
			}
			let targetId = $(target).attr('target-id');
			let targetField = container ? container.querySelector(`[user-container-id="${targetId}"]`) : document.querySelector(`[id="${targetId}"]`);
			if (targetField) {
				let serviceCodeFieldId = targetField.getAttribute('filter-by-service-code');
				if (serviceCodeFieldId) {
					let serviceCodeField = container ? container.querySelector(`[user-container-id="${serviceCodeFieldId}"]`) : document.querySelector(`[id="${serviceCodeFieldId}"]`);
					let serviceCode = serviceCodeField ? getText(serviceCodeField) : null;
					if (serviceCode) {
						return {
							requestData: {
								serviceCode: serviceCode
							}
						};
					}
				}
			}
		}
		return {};
	},
	search: function (search, customRequestData, actionTargetElement, signal) {
		var requestData = {
			search: search,
			user: UserId
		};
		if (customRequestData && typeof (customRequestData) === typeof (function () { })) {
			requestData = Object.assign(customRequestData(actionTargetElement), requestData);
		}
		if (search.length < 2 && !/^\d+$/.test(search)) {
			return Promise.resolve([]);
		}
		let cache = personDataCache.find(p => twoObjectEquals(p.filter, requestData));
		if (cache) {
			if (cache.data) {
				return Promise.resolve(cache.data);
			}
			if (cache.promise) {
				return cache.promise;
			}
		}
		cache = { filter: requestData };
		personDataCache.push(cache);
		let promise = fetchBasicUrlGetJson('/Person/ElForm_SearchPerson', { data: requestData })
			.then(function (resp) {
				cache.promise = null;
				if (resp && !resp.hasError) {
					cache.data = resp.data;
					return resp.data;
				} else {
					personDataCache.splice(personDataCache.indexOf(cache), 1);
					console.error('დაფიქსირდა შეცდომა: ' + resp.error + ': ' + resp.message);
					return [];
				}
			}).catch(function (error) {
				console.error('დაფიქსირდა შეცდომა: ' + error);
				return [];
			});
		cache.promise = promise;
		return promise;
	},
	draw: function (data, selectorClass) {
		var columns = [
			{ name: 'code' },
			{ name: 'firstname' },
			{ name: 'lastname' }
		];
		var rowsHtml = data.map(function (item, index) {
			var rowHtml =
				'<tr class="' + selectorClass + '-item wm-selector-item" row-index="' + index + '">'
				+ columns
					.map(function (c) {
						return '<td class="' + selectorClass + '-' + c.name + '">' + item[c.name] + '</td>';
					})
					.join('')
				+ '</tr>';
			return rowHtml;
		}).join('');
		var html = '<table class="' + selectorClass + '-list-table wm-selector-list-table">' + rowsHtml + '</table>';
		$('.' + selectorClass + '-list').html(html);
	}
});

$(document).on('custom_before_print_prepare', function () {
	$('.initialized-wm-person-selector, .print-wm-person-selector').each(function (index, element) {
		var text = $(element).text();
		if (/^\[\d+\] .+/.test(text)) {
			$(element).text(text.substr(text.indexOf(']') + 2));
		}
	})
});