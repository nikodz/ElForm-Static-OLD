var WebmedCoreFunctions = function () {
	return {
		HistoryDates: function () {
			var $historyStartAt, $historyEndAt, initialEndAtHtml;

			function get(callback) {
				$.ajax({
					type: 'post',
					url: getUrl('SI/GetHistoryDates'),
					data: {
						baseUrl: baseUrl,
						historyCode: +HistoryCode
					},
					success: function (resp) {
						if (resp && resp.StartAt) {
							callback(resp.StartAt, resp.EndAt);
						} else if (resp && resp.message) {
							bootbox.alert(resp.message);
						} else {
							bootbox.alert('ისტორიის დროები არ მოიძებნა.');
						}
					},

				});
			}

			function save(startAt, endAt) {
				Workflow.RequestWorkflow({
					url: getUrl('SI/ChangeHistoryDates'),
					requestData: {
						baseUrl: baseUrl,
						historyCode: +HistoryCode,
						startAt: startAt,
						endAt: endAt,
						userId: UserId
					},
					successCallback: function (resp) {
						if (resp) {
							if (resp.success) {
								bootbox.hideAll();
								updateView();
							} else if (resp.message) {
								bootbox.alert(resp.message);
							}
						}
					},
					errorCallback: function (jqXHR, textStatus, errorThrown) {
						if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
							errorThrown = jqXHR.responseJSON.message;
						}
						if (!errorThrown) {
							errorThrown = "დაფიქსირდა შეცდომა.";
						}
						bootbox.alert(errorThrown);
					}
				});
			}

			function updateView() {
				get(setValueToView);
			}

			function setValueToView(startAt, endAt) {
				$historyStartAt.text(moment(startAt).format('DD/MM/YYYY HH:mm'));
				if (endAt) {
					$historyEndAt.text(moment(endAt).format('DD/MM/YYYY HH:mm'));
				} else {
					$historyEndAt.html(initialEndAtHtml);
				}
			}

			function changeDialog(startAt, endAt) {
				var defaultClasses = 'form-control elform-datetimepicker ignore-readonly';
				var defaultStyles = 'color: black; background-color: white;';
				var defaultProperties = 'readonly="readonly" hide-today-button hide-clear-button';
				var startAtFormatted = moment(startAt).format('DD/MM/YYYY HH:mm');
				var endAtFormatted = endAt ? moment(endAt).format('DD/MM/YYYY HH:mm') : '';
				var message = '<div style="position: relative; margin-top: 10px;">';
				message += 'შემოსვლა/დაწყება: <input ' + defaultProperties + ' class="history-start-at-picker ' + defaultClasses + '" style="' + defaultStyles + '" placeholder="დაწყება" value="' + startAtFormatted + '" />';
				message += 'გაწერა/დასრულება: <input ' + defaultProperties + ' class="history-end-at-picker ' + defaultClasses + '" style="' + defaultStyles + '" placeholder="დასრულება" value="' + endAtFormatted + '" />';
				message += '</div>';
				var $dialog = bootbox.dialog({
					title: '<span style="font-size: 22px; font-weight: bold;">ისტორიის დროები</span>',
					message: message,
					size: 'small',
					buttons: {
						save: {
							label: "შენახვა",
							className: "btn-success",
							callback: function () {
								var startAt = $dialog.find('.history-start-at-picker').val();
								var endAt = $dialog.find('.history-end-at-picker').val();
								if (!startAt) {
									bootbox.alert('შეავსეთ შემოსვლის/დაწყების თარიღი.');
								} else if (!endAt) {
									bootbox.alert('შეავსეთ გაწერის/დასრულების თარიღი.');
								} else {
									save(
										moment(startAt, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD HH:mm'),
										moment(endAt, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD HH:mm')
									);
								}
								return false;
							}
						},
						cancel: {
							label: "გაუქმება",
							className: "btn-default",
						}
					}
				});
				$dialog.on("shown.bs.modal", function () {
					initElFormDateTimePickerInContainer($dialog);
				});
			}

			return {
				initializeHistoryDates: function () {
					if (!HistoryCode
						|| !DiaN
						|| +HistoryCode <= 0
						|| +DiaN <= 0
						|| $('span.history-start-at').length != 1
						|| $('span.history-end-at').length != 1
					) {
						return;
					}
					$historyStartAt = $('.history-start-at');
					$historyEndAt = $('.history-end-at');
					initialEndAtHtml = $historyEndAt.html();
					updateView();
				},
				changeHistoryDates: function () {
					if (!$historyStartAt || !$historyEndAt || !baseUrl || UserId <= 0) {
						return;
					}
					get(function (startAt, endAt) {
						changeDialog(startAt, endAt);
					});
				}
			};
		}(),
		DiagnosisDates: function () {
			var $diagnosisStartAt, $diagnosisEndAt, initialEndAtHtml;

			function get(callback) {
				$.ajax({
					type: 'post',
					url: getUrl('SI/GetDiagnosisDates'),
					data: {
						baseUrl: baseUrl,
						historyCode: +HistoryCode,
						diagnosisNumber: +DiaN
					},
					success: function (resp) {
						if (resp && resp.StartAt) {
							callback(resp.StartAt, resp.EndAt);
						} else if (resp && resp.message) {
							bootbox.alert(resp.message);
						} else {
							bootbox.alert('დიაგნოზის დროები არ მოიძებნა.');
						}
					},

				});
			}

			function save(startAt, endAt) {
				Workflow.RequestWorkflow({
					url: getUrl('SI/ChangeDiagnosisDates'),
					requestData: {
						baseUrl: baseUrl,
						historyCode: +HistoryCode,
						diagnosisNumber: +DiaN,
						startAt: startAt,
						endAt: endAt,
						userId: UserId
					},
					successCallback: function (resp) {
						if (resp) {
							if (resp.success) {
								bootbox.hideAll();
								updateView();
							} else if (resp.message) {
								bootbox.alert(resp.message);
							}
						}
					},
					errorCallback: function (jqXHR, textStatus, errorThrown) {
						if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
							errorThrown = jqXHR.responseJSON.message;
						}
						if (!errorThrown) {
							errorThrown = "დაფიქსირდა შეცდომა.";
						}
						bootbox.alert(errorThrown);
					}
				});
			}

			function updateView() {
				get(setValueToView);
			}

			function setValueToView(startAt, endAt) {
				$diagnosisStartAt.text(moment(startAt).format('DD/MM/YYYY HH:mm'));
				if (endAt) {
					$diagnosisEndAt.text(moment(endAt).format('DD/MM/YYYY HH:mm'));
				} else {
					$diagnosisEndAt.html(initialEndAtHtml);
				}
			}

			function changeDialog(startAt, endAt) {
				var defaultClasses = 'form-control elform-datetimepicker ignore-readonly';
				var defaultStyles = 'color: black; background-color: white;';
				var defaultProperties = 'readonly="readonly" hide-today-button hide-clear-button';
				var startAtFormatted = moment(startAt).format('DD/MM/YYYY HH:mm');
				var endAtFormatted = endAt ? moment(endAt).format('DD/MM/YYYY HH:mm') : '';
				var message = '<div style="position: relative; margin-top: 10px;">';
				message += 'შემოსვლა/დაწყება: <input ' + defaultProperties + ' class="diagnosis-start-at-picker ' + defaultClasses + '" style="' + defaultStyles + '" placeholder="დაწყება" value="' + startAtFormatted + '" />';
				message += 'გაწერა/დასრულება: <input ' + defaultProperties + ' class="diagnosis-end-at-picker ' + defaultClasses + '" style="' + defaultStyles + '" placeholder="დასრულება" value="' + endAtFormatted + '" />';
				message += '</div>';
				var $dialog = bootbox.dialog({
					title: '<span style="font-size: 22px; font-weight: bold;">დიაგნოზის დროები</span>',
					message: message,
					size: 'small',
					buttons: {
						save: {
							label: "შენახვა",
							className: "btn-success",
							callback: function () {
								var startAt = $dialog.find('.diagnosis-start-at-picker').val();
								var endAt = $dialog.find('.diagnosis-end-at-picker').val();
								if (!startAt) {
									bootbox.alert('შეავსეთ შემოსვლის/დაწყების თარიღი.');
								} else if (!endAt) {
									bootbox.alert('შეავსეთ გაწერის/დასრულების თარიღი.');
								} else {
									save(
										moment(startAt, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD HH:mm'),
										moment(endAt, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD HH:mm')
									);
								}
								return false;
							}
						},
						cancel: {
							label: "გაუქმება",
							className: "btn-default",
						}
					}
				});
				$dialog.on("shown.bs.modal", function () {
					initElFormDateTimePickerInContainer($dialog);
				});
			}

			return {
				initializeDiagnosisDates: function () {
					if (!HistoryCode
						|| !DiaN
						|| +HistoryCode <= 0
						|| +DiaN <= 0
						|| $('span.diagnosis-start-at').length != 1
						|| $('span.diagnosis-end-at').length != 1
					) {
						return;
					}
					$diagnosisStartAt = $('.diagnosis-start-at');
					$diagnosisEndAt = $('.diagnosis-end-at');
					initialEndAtHtml = $diagnosisEndAt.html();
					updateView();
				},
				changeDiagnosisDates: function () {
					if (!$diagnosisStartAt || !$diagnosisEndAt || !baseUrl || UserId <= 0) {
						return;
					}
					get(function (startAt, endAt) {
						changeDialog(startAt, endAt);
					});
				}
			};
		}()
	};
}();