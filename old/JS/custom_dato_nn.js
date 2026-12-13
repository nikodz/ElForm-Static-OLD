/*
* WEBMED plugin library
* Author Dato Dgebuadze
* 2019
*/
/*updated on 17/04/2021*/


const disableTimer = 10000;
let groupIndex = 1;
let formConfirmed = false;
function addSwal() {
	var js = document.createElement("script");
	js.type = "text/javascript";
	js.src = 'https://unpkg.com/sweetalert/dist/sweetalert.min.js';
	document.body.appendChild(js);
}

// ყველა ელემემენტის შემოწმება
function checkArbitralClasses(showResult, params) {
	var errors = "";
	let errorCount = 1;
	$("*").removeClass("vbc-error");
	
	
	//თარიღების შემოწმება. ყველა საწყისი თარიღი (vbc-source-dates) უნდა ემთხვეოდეს ან მთავარ თარიღს (vbc-master-date) ან დამატებით თარიღებს (vbc-extension-dates)
	// let sourceDates = $('.vbc-source-dates:visible').filter(function () {
	// 	return this.value.length === 10;
	// });
	let sourceDates = [];
	if (params && params.validateDrugDates) {
		let now = new Date();
		let val = ("0" + now.getDate()).right(2) + "/" + ("0" + (now.getMonth() + 1)).right(2) + "/" + now.getFullYear();
		sourceDates.push(val);
	}
	if (sourceDates.length > 0) {
		let extConsultations;
		let allowedDates = [];
		let masterDate = $(".vbc-master-date").prop("tagName").toUpperCase() === "SPAN" ? $(".vbc-master-date").text() : $(".vbc-master-date").val();
		if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(masterDate)) {
			masterDate = masterDate.substr(0, 10);
		}
		allowedDates.push(masterDate);
		//Add 4 days after master date as accepted date range
		for (let i = 1; i < 5; i++) {
			let mDate = parseDate(masterDate);
			mDate.setDate(mDate.getDate() + i)
			let extDate = ("0" + mDate.getDate()).right(2) + "/" + ("0" + (mDate.getMonth() + 1)).right(2) + "/" + mDate.getFullYear();
			if (allowedDates.indexOf(extDate) === -1)
				allowedDates.push(extDate);
		}
		extConsultations = $('.vbc-extension-dates:visible').filter(function () {
			return this.value.length >= 10;
		});
		$.each(extConsultations, function (i, e) {
			allowedDates.push(this.value.substring(0, 10));
		});
		$.each(sourceDates, function (i, e) {

			if (!allowedDates.includes(e)) {
				//let prevElement = findCaption(this);
				errors += errorCount + ".  შეავსეთ დამატებითი ვიზიტის ველი \n";
				//setError(this);
				errorCount++;
			}
			else {
				setError(this, true);
			}
		});
		if(!showResult)
			return errors.length == 0;
	}

	if ($(".dropdown-template-container:visible").length > 0) {
		$(".btn-save").on("click", function () {
			formConfirmed = true;
			$("#confirmationModal").modal('hide');
		});
		let classedElements = [];
		let totalElements = $(".dropdown-template-container:visible:has(textarea)").length;
		$(".dropdown-template-container:visible:has(textarea)").each(function (index, element) {
			let element1 = $(element).children().eq(0);
			let element2 = $(element).children().eq(1);
			let indexer = "input[value='" + element1.val() + "']";
			if ($(".mutliSelect").children("ul").children().find(indexer).hasClass("vbc-check-required")) {
				classedElements.push(element1.val() + " " + element2.val());
			}
		});
		if (classedElements.length != totalElements && classedElements.length > 0 && !formConfirmed) {
			errors += "დაადასტურეთ თანხმობის ფორმა";
			$("#confirmationModal").find("form").empty();
			let i = 1;
			classedElements.forEach(function (item, index) {
				let cHtml = '\
				<div class="form-group row">\
					<label for="chb'+ i + '" class="col-form-label col-xs-10">' + item + '</label>\
					<input type="checkbox" id="chb'+ i + '"class="col-xs-2 vbc-group-checkbox">\
				</div>';
				$("#confirmationModal").find("form").append(cHtml);
				i++;
			});
			$("#confirmationModal").modal('show');
			$(document).on("change", ".vbc-group-checkbox", function () {
				let nonCheckedCount = 0;
				$("#confirmationModal").find("form").find(":checkbox").each(function (index, element) {
					if (!$(this).is(":checked")) {
						nonCheckedCount++;
					}
				});
				$(".btn-save").prop("disabled", nonCheckedCount != 0);
			});

		}
	}
	$(".vbc-minlength:visible").each(function (index, element) {
		if (NC(element))
			return;
		if ($(this).attr("data-min-length") != undefined && !isNaN($(this).attr("data-min-length"))) {
			let length = parseInt($(this).attr("data-min-length"));
			if ($(this).val().length < length) {
				let prevElement = findCaption(this);
				errors += errorCount + ". " + prevElement + " მინიმალური ზომა არის " + length + "\n";
				setError(this);
				errorCount++;
			}
			else {
				setError(this, true);
			}
		}
	});
	


	$(".vbc-notempty:visible").each(function (index, element) {
		if (NC(element))
			return;
		let $this = $(this);
		let value = $this.is('span') ? $this.text() : $this.val();
		if (value) {
			value = value.trim();
		}
		if (value.length == 0) {
			let prevElement = findCaption(this);

			errors += errorCount + ". " + prevElement + " არ უნდა იყოს ცარიელი" + "\n";
			setError(this);
			errorCount++;
		}
		else {
			setError(this, true);
		}
	});
	// ბლოკი, რომელსაც აქვს კლასი vbc-elements იქნება შემოწმებული სავალდებულო ველების შევსებაზე
	// თუ შვილობილ ელემენტ აქვს კლასი vbc-required
	$(".vbc-elements:visible").each(function (index, element) {
		let found = false;
		$(this).find(".vbc-required:visible").each(function (ind, el) {
			if (NC(el))
				return;
			if ($(el).val() == "") {

				let prevElement = findCaption(el);
				if (!found) {
					errors += errorCount + ". " + prevElement + " არ არის შევსებული" + "\n";
					errorCount++;
				}
				found = true;
				setError(this);
			}
			else {
				setError(this, true);
			}
		});
	});
	// თარიღების შემოწმება
	// ყველა თარიღი, რომელსაც აქვს ქვემოთ მოცემული კლასი და ჩანს გვერდზე უნდა 
	// იყოს დიაპაზონში შემოსვლიდან გაწერამდე
	$(".vbc-date:visible").each(function (index, element) {
		if (NC(element))
			return;
		let inDate = $("#Semosvlis_TariRi").text();
		let outDate = $("#gaweris_TariRi").text();
		let dtStart, dtEnd, checkDate;

		let prevElement = findCaption(element);
		if (outDate == "00:00" || outDate == "") {
			errors += errorCount + ". " + prevElement + " ისტორია არ არის დახურული" + "\n";
			errorCount++;
			return false;
		}
		try {
			dtStart = parseDate(inDate);
			dtEnd = parseDate(outDate);
			if (isNaN(dtStart) || isNaN(dtEnd) || !dtStart || !dtEnd) {
				errors += errorCount + ". " + prevElement + " არასწორი თარიღის ფორმატი" + "\n";
				errorCount++;
				return false;
			}
		}
		catch (err) {
			errors += errorCount + ". " + prevElement + " არასწორი თარიღის ფორმატი" + "\n";
			errorCount++;
			false;
		}
		let selectedDirection = $("#hospitalizaciis_tipi").val();
		if (selectedDirection == "gadaudebeli" || selectedDirection == "saswrafo_dakovnebuli") {
			dtStart.setFullYear(1990);
		}
		let curVal = $(this).val();
		if (curVal.length != 10 && curVal.length != 16) {
			errors += errorCount + ". " + prevElement + " თარიღი არ არის შევსებული " + "\n";
			errorCount++;
			return false;
		}
		try {
			checkDate = parseDate(curVal);
			if (isNaN(checkDate) || !checkDate) {
				errors += errorCount + ". " + prevElement + " არასწორი თარიღის ფორმატი" + "\n";
				errorCount++;
				return false;
			}
		}
		catch (err) {
			errors += errorCount + ". " + prevElement + " არასწორი თარიღის ფორმატი" + "\n";
			errorCount++;
			return false;
		}
		if (dtStart > checkDate || dtEnd < checkDate) {
			errors += errorCount + ". " + prevElement + " თარიღი ცდება ჰოსპიტალიზაციის ეპიზოდს" + "\n";
			errorCount++;
			return false;
		}

	});
	//დაკავშირებული ველების ცნება
	//vbc-chain-[1.2.3....] ელემენტები სავალდებულო შესავსებია წყვილად
	let uniqueIndexes = [];
	$('[class^="vbc-chain"]').each(function (index, element) {
		if (NC(element))
			return;
		let chainIndex = parseInt($(this).attr("class").split(/\s+/)[0].substring(10));
		if (!uniqueIndexes.includes(chainIndex)) {
			uniqueIndexes.push(chainIndex);
		}
	});
	uniqueIndexes.forEach(function (element) {
		let ar = $(".vbc-chain-" + element).map(function () { return $(this).val(); }).get();

		let CheckPassed = true;
		//Check all filled
		for (var i = 0; i < ar.length - 1; i++) {
			if ((ar[i].length > 0 && ar[i + 1].length > 0) || (ar[i].length == 0 && ar[i + 1].length == 0)) {
				setError(".vbc-chain-" + element, true);
			}
			else {
				errors += errorCount + ". " + "შეავსეთ დაკავშირებული ველები" + "\n";
				setError(".vbc-chain-" + element);
				errorCount++;
			}
		}

	});
	//თუ რომელიმე select ში არჩეულია ელემენტი, რომელსაც აქვს "[data-required-element] ატრიბუტი, დაკავშირებული ელემენტი უნდა არსებობდეს და ჩანდეს
	$("select option:selected[data-required-element], input:visible[data-required-element]").each(function (i, e) {
		if (NC(e))
			return;
		if ($(this).attr("data-required-element") !== undefined && $(this).attr("data-required-element").length > 2) {
			if ($($(this).attr("data-required-element") + ":visible").length === 0) {
				let localError = $(this).attr("data-vbc-error-text") ?? "სავალდებულო ველი არ არის დამატებული"
				errors += errorCount + ". " + localError + "\n";
				setError($($(this).attr("data-required-element") + ":visible"));
				errorCount++;
			}
		}
	});

	//თუ რომელიმე select ში არჩეულია ელემენტი, რომელსაც აქვს "[data-excluded-element] ატრიბუტი, დაკავშირებული ელემენტი ან არ უნდა არსებობდეს ან უნდა იყოს ცარიელი
	$("select option:selected[data-excluded-element]").each(function (i, e) {
		if ($(this).attr("data-excluded-element") !== undefined && $(this).attr("data-excluded-element").length > 2) {
			let selectedElements = $($(this).attr("data-excluded-element") + ":visible");
			if (selectedElements.length > 0) {
				let localError = $(this).attr("data-vbc-error-text") ?? "დაკავშირებული ველი არ უნდა არსებობდეს ან უნდა იყოს ცარიელი";
				selectedElements.each(function (ii, ell) {
					if ($(ell).val() !== "") {
						errors += errorCount + ". " + localError + "\n";
						setError(ell);
						errorCount++;
					}
				});
			}
		}
	});

	//vbc-sub-chain-[1.2.3....] ელემენტები სავალდებულო შესავსებია წყვილად select > option
	let uniqueIndexesSub = [];
	$('select > option[class^="vbc-sub-chain"]:selected').each(function (index, element) {
		if (NC(element))
			return;
		let chainIndex = parseInt($(this).attr("class").split(/\s+/)[0].substring(14));
		if (!uniqueIndexesSub.includes(chainIndex)) {
			uniqueIndexesSub.push(chainIndex);
		}


	});
	uniqueIndexesSub.forEach(function (element) {
		let ar = $(".vbc-sub-chain-" + element).map(function () { return $(this).val(); }).get();

		let CheckPassed = true;
		//Check all filled
		for (var i = 0; i < ar.length - 1; i++) {
			if ((ar[i].length > 0 && ar[i + 1].length > 0) || (ar[i].length == 0 && ar[i + 1].length == 0)) {
				setError(".vbc-sub-chain-" + element, true);
			}
			else {
				errors += errorCount + ". " + "შეავსეთ დაკავშირებული ველები" + "\n";
				setError(".vbc-sub-chain-" + element);
				errorCount++;
			}
		}

	});




	//ჯგუფის შემოწმება
	//vbc-group-[1.2.3....] ერთ-ერთი ელემენტი თითო ჯგუფიდან სავალდებულო შესავსებია (input type='radio')
	//ეს კლასი უნდა იყოს სიაში პირველი
	let uniqueIndexesG = [];
	$('[class^="vbc-group"]:visible').each(function (index, element) {
		if (NC(element))
			return;
		let chainIndex = parseInt($(this).attr("class").split(/\s+/)[0].substring(10));
		if (!isNaN(chainIndex) && !uniqueIndexesG.includes(chainIndex)) {
			uniqueIndexesG.push(chainIndex);
		}
	});
	uniqueIndexesG.forEach(function (element, el) {
		let ar = $(".vbc-group-" + element + ":checked:visible").length;
		if (ar == 1) {

			setError(".vbc-group-" + element, true);

		}
		else {
			errors += errorCount + ". " + findCaption(".vbc-group-" + element) + " შეავსეთ ჯგუფიდან ერთ-ერთი და მხოლოდ ერთი" + "\n";
			setError(".vbc-group-" + element);
			errorCount++;
		}
	});
	//ჯგუფის შემოწმება
	//vbc-group-[1.2.3....] ერთ-ერთი ელემენტი თითო ჯგუფიდან სავალდებულო შესავსებია (ნებისმიერი ელემენტი)
	//ეს კლასი უნდა იყოს სიაში პირველი
	let uniqueIndexesGI = [];
	$('[class^="vbc-group-single"]:visible').each(function (index, element) {
		if (NC(element))
			return;
		let chainIndex = parseInt($(this).attr("class").split(/\s+/)[0].substring(17));

		if (!isNaN(chainIndex) && !uniqueIndexesGI.includes(chainIndex)) {
			uniqueIndexesGI.push(chainIndex);
		}
	});
	uniqueIndexesGI.forEach(function (element, el) {
		let ar = $(".vbc-group-single-" + element + ":visible");
		let filledElementCount = 0;
		ar.each(function (index, element) {
			if (($(this).is(":text") || $(this).prop("type").indexOf('select') >= 0 || $(this).prop("type").indexOf('area') >= 0 || $(this).prop("type").indexOf('number') >= 0) && $(this).val().length > 0)
				filledElementCount++;
			if (($(this).is(":radio") || $(this).is(":checkbox")) && $(this).is(":checked"))
				filledElementCount++;
		});
		if (filledElementCount == 1) {

			setError(".vbc-group-single-" + element, true);

		}
		else {
			errors += errorCount + ". " + findCaption(".vbc-group-single" + element) + " შეავსეთ ჯგუფიდან ერთ-ერთი და მხოლოდ ერთი" + "\n";
			setError(".vbc-group-single-" + element);
			errorCount++;
		}
	});
	/*
	
			
			let ar = $(".vbc-chain-"+chainIndex).map(function(){return $(this).val();}).get();
			if((ar[0].length > 0 && ar[1].length > 0) ||(ar[0].length == 0 && ar[1].length == 0)){
				//ok
			}
			else{
				errors += errorCount + ". "+"შეავსეთ დაკავშირებული ველები" + "\n";
				setError(".vbc-chain-"+chainIndex, "შეავსეთ დაკავშირებული ველები");
				errorCount++;
			}
	*/
	$(".vbc-hidden:hidden").each(function(ii, ee){
		let id = $(this).attr("id");
		let isIncrementedElement = isNaN(id.slice(id.length - 1));
		if(!isIncrementedElement)
			return;
		
		let element = "input[id^="+id+"]:visible";
		 element += ", texarea[id^="+id+"]:visible";
	    if ($(element).length == 0 && $(document.forms[0]).is(":visible") ) {
		if (NC(element))
			return;
		
		let prevElement = findCaption("#"+id);
		errors += errorCount + ". " + prevElement + " არ უნდა იყოს ცარიელი " + "\n";
		//setError(".vbc-chain-"+element, "შეავსეთ დასკვნითი დიაგნოზი გამოწერისას");
		errorCount++;
	}	
	});
	
	
	let shouldCheckEmpty = true;
	$(".vbc-prefixes-source:visible").each(function (index, element) {
		if (NC(element))
			return;
		if ($(this).val() != "") {
			let mprefixes = $(this).attr("data-main-prefix").split(",");
			let curPrefix = $(this).val().substring(0, 1);
			shouldCheckEmpty = $(".vbc-prefixes-source:visible").filter(function (index) { return mprefixes.includes($(this).val().substring(0, 1)) }).length == 0;

			$(".vbc-prefix-target#" + $(this).attr("data-target") + ":visible").each(function (index, elem) {
				let secPrefixes = $(this).attr("data-secondary-prefixes").split(",");
				let curSecondaryValue = $(this).val();
				if (!mprefixes.includes(curPrefix)) {
					if (curSecondaryValue.length > 0 && shouldCheckEmpty) {
						let prevElement = findCaption(elem);
						errors += errorCount + ". " + prevElement + "გარეგანი მიზეზის ICD_10 კოდი ივსება მარტო იმ შემთხვევაში, თუ ძირითად დაავადებაში დაფიქსირებული კოდი S ან T სიმბოლოთი იწყება" + "\n";
						errorCount++;
						setError(this);
						return false;
					}
				}
				else {
					if (curSecondaryValue.length == 0) {
						let prevElement = findCaption(elem);
						errors += errorCount + ". " + prevElement + "ძირითად დიაგნოზად არჩეულია S და/ან T კოდი, გთხოვთ შეავსოთ გარეგანი მიზეზის ICD-10 კოდი. გამოიყენეთ: მხოლოდ V, W, X და Y სიმბოლოებით დაწყებული კოდები." + "\n";
						errorCount++;
						setError(this);
						return false;
					}
					else {
						let curStartPrefix = $(this).val().substring(0, 1);
						if (secPrefixes.includes(curStartPrefix)) {
							setError(this, true);
						}
						else {
							let prevElement = findCaption(elem);
							errors += errorCount + ". " + prevElement + "ძირითად დიაგნოზად არჩეულია S და/ან T კოდი, გთხოვთ შეავსოთ გარეგანი მიზეზის ICD-10 კოდი. გამოიყენეთ: მხოლოდ V, W, X და Y სიმბოლოებით დაწყებული კოდები." + "\n";
							errorCount++;
							setError(this);
							return false;
						}
					}

				}
				setError(this, true);
			});

		}
		else {
			$(".vbc-prefix-target#" + $(this).attr("data-target")).each(function (index, elem) {
				if ($(this).val() != "") {
					let prevElement = findCaption(elem);
					errors += errorCount + ". " + prevElement + "გარეგანი მიზეზის ICD_10 კოდი ივსება მარტო იმ შემთხვევაში, თუ ძირითად დაავადებაში დაფიქსირებული კოდი S ან T სიმბოლოთი იწყება" + "\n";
					errorCount++;
					setError(this);
					return false;
				}
			});
		}
	});

	let chosenMainDiagnoses = $(".vbc-prefixes-source:visible").length;
	if (chosenMainDiagnoses == 0) {
		$(".vbc-prefix-target").each(function (index, elem) {
			if (NC(elem))
				return;
			if ($(this).val() != "") {
				let prevElement = findCaption(elem);
				errors += errorCount + ". " + prevElement + "გარეგანი მიზეზის ICD_10 კოდი ივსება მარტო იმ შემთხვევაში, თუ ძირითად დაავადებაში დაფიქსირებული კოდი S ან T სიმბოლოთი იწყება" + "\n";
				errorCount++;
				setError(this);
				return false;
			}
			else {
				setError(this, true);
			}
		});
	}

	if (showResult || errors.length > 0)
		swal(errors);
	return errors.length == 0;
}
// შეცდომის ჩვენება
function setError(element, clear) {
	if (!clear) {
		//let color = $(element).css("background-color");
		//$(element).css({"background-color": "red","box-shadow":"1px 1px 14px red"});
		$(element).addClass("vbc-error");
	}
	else {
		//setTimeout(function () {
		//shemdegi xazi  daakomentare da fers agar sheucvlis
		//	$(element).css({"background-color": "","box-shadow":""});
		$(element).removeClass("vbc-error");
		//}, disableTimer);
	}
}
//Add error css class
function addCssClass() {
	let style = document.createElement('style');
	style.type = 'text/css';
	style.innerHTML = '.vbc-error { background-color: red !important; box-shadow:1px 1px 14px red !important; }';
	document.getElementsByTagName('head')[0].appendChild(style);
}
//შემოწმების ღილაკი
$(document).on("click", ".check-complete", function () {
	$(this).prop("disabled", true);
	let self = this;
	checkArbitralClasses(true);
	setTimeout(function () { $(self).prop("disabled", false) }, disableTimer);
});
// სისტემური ნაწილი
addSwal();

$(document).ready(function () {
	$.fn.preBind = function (type, data, fn) {
		this.bind(type, data, fn);
		return this;
	};
	//Receptis validacia
	// $("input[recipe-date^=receptis_TariRi]").each(function(i, el){
	// 	let func = this.onclick;
	// 	this.onclick = function() {
	//      return false;
	//    };
	// 	$(this).preBind("click", function(e){
	// 		checkBeforeRecipe(this, e, func);
	// 	});
	// });
	// function checkBeforeRecipe(el, eve, nextHandler){
	// 	checkArbitralClasses(true);
	// 	eve.preventDefault(); 
	// 	eve.stopPropagation(); 
	// 	return false;
	// }	

	addCssClass();
	jQuery.fn.extend({
		prependClass: function (newClasses) {
			return this.each(function () {
				var currentClasses = $(this).prop("class");
				$(this).removeClass(currentClasses).addClass(newClasses + " " + currentClasses);
			});
		}
	});
	$(".vbc-field-selector").each(function (a, b) { $($(this).attr("data-selector")).hide(); });


	$(".vbc-field-selector").on("change", function () {
		let selector = $(this).attr("data-selector");
		$(".vbc-field-selector").each(function (i, e) {
			let sel = $(this).attr("data-selector");
			$(sel).hide();
		});
		$(selector).show();

	});
	//Color picker logic
	$(document).on("click", ".vtb-color-picker", function () {
		let invoker = $(this).attr("data-for");
		$("#vbc-color-picker-modal").data("invoker", invoker).modal("show");
	});
	$(document).on("click", ".vbc-color-btn-confirm", function () {
		let invoker = "#" + $("#vbc-color-picker-modal").data("invoker");
		let selectedVal = $("#vbc-color-picker-modal").find(".vbc-element-color-template").val();
		if (selectedVal != undefined && selectedVal.length > 0) {
			$(invoker).css({ "border-color": selectedVal/*, "color": "white"*/ }).next(".vbc-element-color").val(selectedVal);
		}
		else {
			$(invoker).css({ "border-color": "none", "color": "black" }).next(".vbc-element-color").val(selectedVal);
		}

		$("#vbc-color-picker-modal").data("invoker", undefined).modal("hide");
	});
	setTimeout(function () {
		$(".vbc-element-color").each(function (index, element) {
			let elementSelector = "#" + $(this).attr("data-for");
			let selectedColorValue = $(this).val();
			if (selectedColorValue != undefined && selectedColorValue.length > 0)
				$(this).prev(elementSelector).css({ "border-color": $(this).val(), /*"color": "white"*/ })
		});
	}, 2000);
	$("#hospitalizaciis_Sedegi, #epizodis_Sedegi").on("change", function () {
		if ($(this).val() == 'gadayvanilia_sxva_stacionarSi') {
			$("#stacionaris_dasaxelaba_sadac_gadayvanilia_pacienti").addClass("vbc-notempty");
		}
		else {
			$("#stacionaris_dasaxelaba_sadac_gadayvanilia_pacienti").removeClass("vbc-notempty");
		}
	});
	$(document).on("change", "input[type=checkbox].keyboard-initialized :visible", function () {
		if ($(this).is(":checked")) {
			let s = $(this).parent().next().not(":visible").attr("class").split(" ")[0];
			$("." + s + ":visible").remove();
			$(this).next().prop("disabled", true);
		}
		else {
			$(this).next().prop("disabled", false);
		}



	});
	setTimeout(function () {
		if (typeof LoadAsReadOnly != 'undefined' && LoadAsReadOnly)
			$(".check-complete").hide();
	}, 2000);
	$(document).on("elform.readonly", function () {
		$(".check-complete").hide();
	});

	//setTimeout(function(){$(".vbc-start-click").click();}, 2000);
	//Extend webmed repeatable-buttons functionality
	let old = OnRepeatableButtonClick;
	OnRepeatableButtonClick = function (a, b) {
		var originalResult = old(a, b); // Nikos change
		let c = $(a).attr("repeatable-button");
		groupIndex++;
		$("." + c).last().children().each(function (index, element) {
			//Change vbc-group-single index in any new iteration
			if ($(this).attr("class") != undefined && $(this).attr("class").indexOf('vbc-group-single') >= 0) {
				let oldClass = $(this).attr("class").split(" ").find(function (a) { return a.indexOf('vbc-group') >= 0 });
				let newClass = "vbc-group-single-" + groupIndex;
				$(this).removeClass(oldClass);
				$(this).prependClass(newClass);
			}
			//Change vbc-group-single index in any new iteration
			if ($(this).attr("class") != undefined && $(this).attr("class").indexOf('vbc-chain') >= 0) {
				let oldClass = $(this).attr("class").split(" ").find(function (a) { return a.indexOf('vbc-chain') >= 0 });
				let newClass = "vbc-chain-" + groupIndex;
				$(this).removeClass(oldClass);
				$(this).prependClass(newClass);
			}
		});
		return originalResult; // Nikos change
	};
});

function parseDate(dateString) {
	if (dateString == undefined || dateString == "" || (dateString.length != 16 && dateString.length != 10))
		return false;
	let dateParts, hourParts;
	if (dateString.length == 16) {
		let mainParts = dateString.split(' ');
		dateParts = mainParts[0].split('/');;
		hourParts = mainParts[1].split(':');
		hourParts.push(0);
	}
	else {
		dateParts = dateString.split('/');
		hourParts = [0, 0, 0];
	}

	let resultDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0], hourParts[0], hourParts[1], hourParts[2]);
	return resultDate;
}

function customConfirmValidations() {
	let showResult = false;
	if (LoadAsReadOnly)
		return [];
	let notValid = !checkArbitralClasses(showResult);
	if (notValid) { return false; } return [];

}
function NC(element) {
	return $(element).hasClass("ehr-field-readonly");
}

function findCaption(el) {
	let prevElement = '';
	if ($(el).attr("placeholder") != undefined && $(el).attr("placeholder").length > 0) {
		prevElement = $(el).attr("placeholder");
	}
	if (prevElement.length == 0) {
		prevElement = $(el).parent().prev("span:visible").children("strong").text().trim();
	}
	if (prevElement.length == 0) {
		prevElement = $(el).prevAll("strong:visible").eq(0).text();
	}
	if (prevElement.length == 0) {
		prevElement = $(el).parent().prevAll(".vbc-header").eq(0).find("strong").eq(0).text().trim();
	}
	if (prevElement.length == 0) {
		prevElement = $(el).parent().prevAll().filter(":visible").eq(0).children().eq(0).text()
	}

	if (prevElement.length == 0) {
		if ($(el).attr("placeholder") != undefined && $(el).attr("placeholder").length > 0) {
			prevElement = $(el).attr("placeholder");
		}
		else {
			prevElement = $(el).parents().prevAll("strong").eq(0).text();
		}
	}
	if (prevElement.length == 0) {
		prevElement = $(el).prev().find("strong").eq(0).text();
	}
	if (prevElement.length == 0) {
		prevElement = $(el).prevAll().filter(":visible").eq(0).children("strong").text();
	}
	return prevElement;
}
function beforeRecipeFunc(element, callback) {
	if (checkArbitralClasses(false, { "validateDrugDates": true })) {
		callback();
		return;
	}
	checkArbitralClasses(true, { "validateDrugDates": true })
}
String.prototype.right = function (numPads) {
	return this.slice(this.length - numPads, this.length);
}