// მწვანე ღილაკები - იძლევა საშუალებას ფორმიდან პროგრამაში შეცვალოს ისტორიის და დიაგნოზის თარიღები
$(document).on('after-elform-load', function () {
		if (
		(RequestElements.HistoryType == "0" || RequestElements.HistoryAmbulatoryType == "2")
		) {
			$('.history-dates-container').show();
			WebmedCoreFunctions.HistoryDates.initializeHistoryDates();
			$('.history-start-at')
				.addClass('vbc-master-date')
				.addClass('vbc-notempty');
			$('.history-end-at')
				.addClass('vbc-notempty');
		} else if (
			(RequestElements.HistoryType == "1" && RequestElements.HistoryAmbulatoryType == "1")
			|| (RequestElements.HistoryType == "1" && RequestElements.HistoryAmbulatoryType == "0")
			) {
				$('.diagnosis-dates-container').show();
				WebmedCoreFunctions.DiagnosisDates.initializeDiagnosisDates();
				$('.diagnosis-start-at')
					.addClass('vbc-master-date')
					.addClass('vbc-notempty');
				$('.diagnosis-end-at')
					.addClass('vbc-notempty');
		}
	});

