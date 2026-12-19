function initEditableSelect(element, data) {
    if (element.is("select")) {
        var parent = element.parent();
        element.find("option").remove();
        for (var i = 0; i < data.length; i++) {
            var option = $('<option value="' + data[i] + '">').text(data[i]);
            element.append(option);
            if (i == 0) {
                option.attr("selected", true);
            }
        }

        element.editableSelect({
            filter: false,
            effects: "slide",
            duration: "200"
        });
        bindTranslate(element);
        parent.find("ul.es-list li:eq(0)").click();
    } else {
        var list = element.next();
        list.find("li").remove();
        for (var i = 1; i < data.length; i++) {
            if (data.indexOf(data[i]) === i) {
                list.append($("<li>").text(data[i]));
            }
        }
        list.find("li:eq(0)").click();
    }
}

function pasteTo(field) {
    field.focus();
    if (document.selection) {
        var range = document.selection.createRange();
        if (range) {
            range.text = this;
        }
    } else if (field.selectionStart != undefined) {
        var scroll = field.scrollTop, start = field.selectionStart, end = field.selectionEnd;
        var value = field.value.substr(0, start) + this + field.value.substr(end, field.value.length);
        field.value = value;
        field.scrollTop = scroll;
        field.setSelectionRange(start + this.length, start + this.length);
    } else {
        field.value += this;
        field.setSelectionRange(field.value.length, field.value.length);
    }
};

function translateCharToKa(char) {
    var symbols = {
        en: "abgdevzTiklmnopJrstufqRySCcZwWxjh",
        ka: unescape("%u10D0%u10D1%u10D2%u10D3%u10D4%u10D5%u10D6%u10D7%u10D8%u10D9%u10DA%u10DB%u10DC%u10DD%u10DE%u10DF%u10E0%u10E1%u10E2%u10E3%u10E4%u10E5%u10E6%u10E7%u10E8%u10E9%u10EA%u10EB%u10EC%u10ED%u10EE%u10EF%u10F0"),
        gt: unescape("%C0%C1%C2%C3%C4%C5%C6%C8%C9%CA%CB%CC%CD%CF%D0%D1%D2%D3%D4%D6%D7%D8%D9%DA%DB%DC%DD%DE%DF%E0%E1%E3%E4")
    };

    var index = symbols.gt.indexOf(char);
    if (index == -1)
        index = symbols.en.indexOf(char);

    if (index > -1)
        return symbols.ka[index];

    return char;
}

function bindTranslate(selection) {
    selection.keypress(function (e) {
        var ch = String.fromCharCode(e.which);
        var translated = self.translateCharToKa(ch);
        if (ch != translated) {
            if (navigator.appName.indexOf("Internet Explorer") != -1) {
                window.event.keyCode = kach.charCodeAt(0);
            } else {
                self.pasteTo.call(translated, e.target);
                e.preventDefault();
            }
        }
    });
}

function ElRec(options) {
    var self = this;
    var searchingDrugStores = false;
    this.Target = options.target;
    this.SearchKeyUpTimeout = null;
    this.TotalQuantity = typeof options.totalQuantity == "undefined" ? null : options.totalQuantity;
    this.RecipeDateElement = options.recipeDateElement;

    this.MedColumns = {
        Country: {
            title: "ქვეყანა"
        },
        DeliveryCode: {
            title: "გაცემის კოდი"
        },
        Factory: {
            title: "ქარხანა"
        },
        FactoryCode: {
            title: "ქარხნის კოდი"
        },
        GenericName: {
            title: "ჯენერიკ სახელი"
        },
        MedicamentUId: {
            title: "მედიცამენტის უნიკალური კოდი"
        },
        Name: {
            title: "სახელი"
        },
        Price: {
            GEL: {
                title: "₾"
            }
        },
        StoreCount: {
            title: "აფთ. რაოდ."
        }
    };

    this.SearchResult = null;
    this.Medicament = null;
    this.ProductInfo = null;
    this.HasGeneric = null;
    this.Dialog = null;
    this.RecipeInfo = null;
    this.PatientInfo = {};

    this.WriteMessage = function (element, findSelector) {
        var dialogBody = self.Dialog.$modalBody;
        var div = dialogBody.find("div.dialog-body-message-main");
        if (typeof (findSelector) != "undefined") {
            div = div.find(findSelector);
        }
        div.html("");
        div.append(element);
    };

    this.MedicamentAsString = function (med) {
        return med.Name
            + (med.GenericName != null ? (" [" + med.GenericName + "]") : "")
            + (med.Country != null ? (" (" + med.Country + ")") : "")
            + (med.Factory != null ? (" (" + med.Factory + ")") : "");
    };

    // F2 (ფორმა №2, psychotropic) prescription, by the same rules as Webmed's e-prescription form.
    // self.ProductInfo.f2 holds the rules; it is null when they do not apply to the product.
    var f2ValidationRequestId = 0;
    this.F2Validation = { state: null, result: null, message: '' };

    this.IsF2 = function () {
        return !!(self.ProductInfo && self.ProductInfo.f2);
    };

    function f2FormatDate(value) {
        var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || '');
        return match ? match[3] + '/' + match[2] + '/' + match[1] : (value || '');
    }

    // completed years from a birth date written as d.M.yyyy or d/M/yyyy, as the recipe is sent; null when it can not be read
    function f2Age(birthDate) {
        var match = /^(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec((birthDate || '').replace(/\s/g, ''));
        if (!match) {
            return null;
        }
        var day = +match[1], month = +match[2], year = +match[3];
        var today = new Date();
        var age = today.getFullYear() - year;
        if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) {
            age--;
        }
        return Math.max(age, 0);
    }

    // the days the prescribed quantity is calculated for, taken from the duration
    this.F2ConsumeDays = function () {
        var modalBody = self.Dialog.$modalBody;
        var number = +(modalBody.find('#durationNumber').val() || 0);
        var days;
        switch (modalBody.find('#durationType').val()) {
            case '0': // საათი
                days = number / 24;
                break;
            case '1': // დღე
                days = number;
                break;
            case '2': // კვირა
                days = number * 7;
                break;
            case '3': // თვე
                days = number * 30;
                break;
            default:
                days = 0;
        }
        return days > 0 ? Math.ceil(days) : null;
    };

    this.F2MaxConsumeDays = function () {
        var modalBody = self.Dialog.$modalBody;
        var settings = self.ProductInfo.f2;
        var age = f2Age(modalBody.find('#elrecPatientBirthDate').val());
        // unknown age gets the higher limit; the server checks it anyway
        return modalBody.find('#elrecExtendedConsumeDaysReason').val() || age === null
            || age <= settings.extendedUntilAge || age >= settings.extendedFromAge
            ? settings.extendedMaxConsumeDays
            : settings.maxConsumeDays;
    };

    // an earlier prescription of the same generic restricts a new one
    this.F2Restricts = function () {
        var validation = self.F2Validation;
        return validation.state === 'done' && !!validation.result && !validation.result.valid;
    };

    this.F2LeftAmountToRecover = function () {
        var result = self.F2Validation.result;
        return result && result.leftAmountToRecover > 0 ? result.leftAmountToRecover : null;
    };

    this.F2RestrictionMessage = function () {
        var result = self.F2Validation.result;
        return result.exclusionBlockedMessage
            || 'არჩეული გენერიკის პროდუქტზე ახალი რეცეპტის გამოწერა შეუძლებელია! გამოწერა შეზღუდა რეცეპტმა ' + (result.restrictiveRecipeId || '')
            + '. ახალი სრული რეცეპტის გამოწერის უახლოესი თარიღია ' + f2FormatDate(result.restrictionTillDate) + '.';
    };

    // asks Webmed's e-prescription whether the product can be prescribed to the patient
    this.RequestF2Validation = function () {
        var patientCode = self.PatientInfo && self.PatientInfo.code;
        var patientCodePromise = patientCode
            ? Promise.resolve(patientCode)
            : fetchUrlGet('/MohEPrescription/GetPatientInfo', { data: { identifyName: IdentifyName } })
                .fetchJsonResponseHandler({ useBlock: false })
                .then(function (resp) {
                    if (resp && resp.hasError === false && resp.data && resp.data.code) {
                        return resp.data.code;
                    }
                    return Promise.reject({ message: (resp && resp.message) || 'პაციენტი არ მოიძებნა.' });
                });
        return patientCodePromise.then(function (code) {
            return fetchJsonPost('/MohEPrescription/ValidatePrescriptionCreation', {
                data: {
                    patientCode: code,
                    productId: self.ProductInfo.productId
                }
            }).fetchJsonResponseHandler({ useBlock: false });
        });
    };

    // checks in the background whether a new prescription can be created; the result is shown on the recipe form
    this.ValidateF2 = function () {
        if (!self.IsF2()) {
            return;
        }
        var requestId = ++f2ValidationRequestId;
        self.F2Validation = { state: 'loading', result: null, message: '' };
        self.RenderF2();
        self.RequestF2Validation()
            .then(function (resp) {
                return resp && resp.hasError === false && resp.data
                    ? { state: 'done', result: resp.data, message: '' }
                    : { state: 'error', result: null, message: (resp && resp.message) || 'დაფიქსირდა შეცდომა.' };
            }, function (error) {
                return { state: 'error', result: null, message: (error && error.message) || 'დაფიქსირდა შეცდომა.' };
            })
            .then(function (validation) {
                if (requestId === f2ValidationRequestId) {
                    self.F2Validation = validation;
                    self.RenderF2();
                }
            });
    };

    this.RenderF2 = function () {
        var modalBody = self.Dialog.$modalBody;
        var isF2 = self.IsF2();
        modalBody.find('.elrec-f2').toggle(isF2);
        if (!isF2) {
            return;
        }

        var consumeDays = self.F2ConsumeDays();
        var maxConsumeDays = self.F2MaxConsumeDays();
        modalBody.find('#elrecConsumeDays')
            .text('დღეების რაოდენობა: ' + (consumeDays || '–') + ' (მაქს. ' + maxConsumeDays + ')')
            .css('color', consumeDays > maxConsumeDays ? 'red' : '');
        modalBody.find('#elrecExtendedConsumeDaysReasonHint')
            .text('მითითებისას დღეების მაქსიმალური რაოდენობა ' + self.ProductInfo.f2.extendedMaxConsumeDays + '-მდე იზრდება');

        var validation = self.F2Validation;
        var status = modalBody.find('.elrec-f2-validation')
            .removeClass('alert-info alert-warning alert-danger alert-success')
            .empty();
        if (validation.state === 'loading') {
            status.addClass('alert-info').text('მოწმდება ახალი რეცეპტის გამოწერის შესაძლებლობა...');
        } else if (validation.state === 'error') {
            status.addClass('alert-warning')
                .text('რეცეპტის გამოწერის შესაძლებლობა ვერ შემოწმდა: ' + validation.message + ' ')
                .append($('<button type="button" class="btn btn-default btn-xs">').text('ხელახლა შემოწმება').on('click', self.ValidateF2));
        } else if (self.F2Restricts()) {
            status.addClass('alert-danger').text(self.F2RestrictionMessage());
        } else if (validation.state === 'done') {
            status.addClass('alert-success').text('ახალი რეცეპტის გამოწერა შესაძლებელია.');
        }
        status.toggle(!!validation.state);

        // an exception is the ground for prescribing while an earlier prescription restricts it
        var exclusionType = modalBody.find('#elrecExclusionType').val();
        modalBody.find('.elrec-f2-exclusion').toggle(self.F2Restricts() || validation.state === 'error' || !!exclusionType);
        modalBody.find('.elrec-f2-exclusion-other').toggle(exclusionType === '2');
        modalBody.find('#elrecExclusionTypeHint').text(
            exclusionType === '1' ? 'დოზის ცვლილების საფუძველზე გამოწერა აუქმებს შემზღუდავ რეცეპტს.'
                : exclusionType === '2' ? 'გამოიწერება მხოლოდ შემდეგ სამუშაო დღემდე საკმარისი რაოდენობა.'
                    : '');
        var leftAmountToRecover = self.F2LeftAmountToRecover();
        modalBody.find('#elrecAmountToRecoverHint')
            .text(leftAmountToRecover ? 'დარჩენილი აღსადგენი რაოდენობა: ' + leftAmountToRecover : '');
    };

    // the F2 fields to send, as { fields }, or { error } with the message to show
    this.F2RequestFields = function () {
        if (!self.IsF2()) {
            return { fields: {} };
        }
        var modalBody = self.Dialog.$modalBody;
        var validation = self.F2Validation;
        if (validation.state === 'loading') {
            return { error: 'მოწმდება ახალი რეცეპტის გამოწერის შესაძლებლობა, სცადეთ რამდენიმე წამში.' };
        }
        var consumeDays = self.F2ConsumeDays();
        if (!consumeDays) {
            return { error: 'ფორმა №2 რეცეპტისთვის მიუთითეთ ხანგრძლივობა: მისგან გამოითვლება დღეების რაოდენობა, რომელზეც გათვლილია გამოწერილი რაოდენობა.' };
        }
        var maxConsumeDays = self.F2MaxConsumeDays();
        if (consumeDays > maxConsumeDays) {
            return { error: 'დღეების რაოდენობა არ უნდა აღემატებოდეს ' + maxConsumeDays + ' დღეს, შეამცირეთ ხანგრძლივობა.' };
        }
        var exclusionType = +modalBody.find('#elrecExclusionType').val() || null;
        if (!exclusionType && self.F2Restricts()) {
            return { error: 'გამოწერა შეზღუდულია, მიუთითეთ გამონაკლისის საფუძველი.' };
        }
        var fields = {
            consumeDays: consumeDays,
            extendedConsumeDaysReason: +modalBody.find('#elrecExtendedConsumeDaysReason').val() || null,
            exclusionType: exclusionType,
            exclusionReason: null,
            amountToRecover: null
        };
        if (exclusionType === 2) {
            if (validation.state === 'done' && validation.result && validation.result.exclusionAllowed === false) {
                var until = f2FormatDate(validation.result.exclusionBlockedUntil);
                return { error: until ? '„სხვა“ საფუძვლით გამოწერა შეუძლებელია ' + until + '-მდე' : '„სხვა“ საფუძვლით გამოწერა ამჟამად შეუძლებელია' };
            }
            fields.exclusionReason = $.trim(modalBody.find('#elrecExclusionReason').val());
            if (!fields.exclusionReason) {
                return { error: 'გამონაკლისის საფუძვლისთვის „სხვა“ მიუთითეთ დოკუმენტის დასახელება და ნომერი.' };
            }
            fields.amountToRecover = +modalBody.find('#elrecAmountToRecover').val();
            if (!(fields.amountToRecover > 0) || fields.amountToRecover % 1 !== 0) {
                return { error: 'აღსადგენი რაოდენობა უნდა იყოს დადებითი მთელი რიცხვი.' };
            }
            var leftAmountToRecover = self.F2LeftAmountToRecover();
            if (leftAmountToRecover && fields.amountToRecover > leftAmountToRecover) {
                return { error: 'აღსადგენი რაოდენობა არ უნდა აღემატებოდეს ' + leftAmountToRecover + '-ს.' };
            }
        }
        return { fields: fields };
    };

    this.StartDialog = function () {
        var showDialog = function () {
            self.Dialog = BootstrapDialog.show({
                closable: false,
                title: "",
                message: $('<div class="dialog-body-message-main"></div>').load('/elform-static/old/ElRec/Search.html'),
                onshow: function (dialog) {
                    dialog.$modalDialog.css("width", "800px");
                },
                onshown: function (dialog) {
                    dialog.$modalBody.find('input.elrec[name=Text]').focus();
                    var tfMedicamentSearch = dialog.$modalBody.find('#MedicamentSearchField')
                    // bindTranslate(tfMedicamentSearch);

                    tfMedicamentSearch.on('keydown', function (e) {
                        clearTimeout(self.SearchKeyUpTimeout);
                    });
                    tfMedicamentSearch.on('keyup', function (e) {
                        clearTimeout(self.SearchKeyUpTimeout);
                        self.SearchKeyUpTimeout = setTimeout(function () {
                            if (tfMedicamentSearch.val().length >= 3) {
                                dialog.indexedButtons.btnElRecSearchMed[0].click();
                            }
                        }, 500);
                    });
                },
                buttons: [{
                    id: "btnElRecSearchMed",
                    label: "ძებნა",
                    hotkey: 13,
                    action: function (dialog) {
                        var dialogBody = self.Dialog.$modalBody;
                        var text = dialogBody.find("input.elrec[name=Text]").val();
                        if (text.length < 3) return;
                        var type = dialogBody.find("select.elrec[name=Type] option:selected").val();
                        self.SearchMedicaments(text, type, function (list) {
                            self.SearchResult = list;
                            var table = $("<table>")
                                .css("width", "100%")
                                .addClass("stripe");
                            self.WriteMessage(table, "div.medicaments-list");

                            table.DataTable({
                                paging: true,
                                ordering: false,
                                info: false,
                                searching: false,
                                lengthChange: false,
                                rowCallback: function (row, data, index) {
                                    var $row = $(row);
                                    if ($row.data("initialized") !== true) {
                                        $row.on("click", function (e) {
                                            $.ajax({
                                                type: 'POST',
                                                url: '/ElRec/GetProductInfo',
                                                data: {
                                                    materId: data.MedicamentUId
                                                },
                                                success: function (resp) {
                                                    if (resp) {
                                                        if (resp.success && resp.productInfo && resp.productInfo.productId) {
                                                            self.Medicament = data;
                                                            self.ProductInfo = resp.productInfo;
                                                            self.HasGeneric = self.ProductInfo.productGeneric
                                                                && self.ProductInfo.productGeneric != '_'
                                                                && self.ProductInfo.productGeneric != '-'
                                                                && self.ProductInfo.productGeneric != 'comb. drug'
                                                                ;
                                                            self.LoadSendRecipeForm();
                                                        } else if (resp.nullProperties) {
                                                            BootstrapDialog.alert('ფარმას სერვისიდან არ დაბრუნდა პარამეტრები: ' + resp.nullProperties);
                                                        } else {
                                                            var buttons = [];
                                                            if (elRecMapProblemToEmail) {
                                                                buttons.push({
                                                                    label: 'EMail-ზე გაგზავნა',
                                                                    cssClass: 'btn-warning',
                                                                    action: function (dialog) {
                                                                        location.assign('mailto:' + elRecMapProblemToEmail + '?subject=გადასაბმელი მედიკამენტი&body=მედიკამენტი: ' + data.MedicamentUId + ' ' + data.Name);
                                                                    }
                                                                });
                                                            }
                                                            buttons.push({
                                                                label: 'დახურვა',
                                                                cssClass: 'btn-primary',
                                                                action: function (dialog) {
                                                                    dialog.close();
                                                                }
                                                            });
                                                            BootstrapDialog.show({
                                                                title: 'მედიკამენტის ბმის ხარვეზი',
                                                                message: 'სამინისტროსთან ბმა არ მოძებნა. მიმართეთ ადმინისტრატორს. მედიკამენტი: ' + data.MedicamentUId + ' ' + data.Name,
                                                                buttons: buttons
                                                            });
                                                        }
                                                    }
                                                }
                                            });
                                        }).on("contextmenu", function (e) {
                                            if (!searchingDrugStores) {
                                                searchingDrugStores = true;
                                                displayDrugStores(data);
                                            }
                                            return false;
                                        }).on("click", "img.display-drug-stores", function (e) {
                                            if (!searchingDrugStores) {
                                                searchingDrugStores = true;
                                                displayDrugStores(data);
                                            }
                                            return false;
                                        }).css("cursor", "pointer");
                                        $row.data("initialized", true);
                                    }
                                },
                                data: list,
                                columns: [
                                    {
                                        data: "Name",
                                        title: self.MedColumns.Name.title
                                    },
                                    {
                                        data: "GenericName",
                                        title: self.MedColumns.GenericName.title
                                    },
                                    {
                                        data: "Country",
                                        title: self.MedColumns.Country.title
                                    },
                                    {
                                        data: "Factory",
                                        title: self.MedColumns.Factory.title
                                    },
                                    {
                                        data: "Price.GEL",
                                        title: self.MedColumns.Price.GEL.title
                                    },
                                    {
                                        data: "StoreCount",
                                        title: self.MedColumns.StoreCount.title
                                    },
                                    {
                                        render: function (data, type, row, meta) {
                                            var img = '<img src="/elform-static/old/Images/less-32.png" class="display-drug-stores" width="32" height="32" alt="აფთიაქები" title="აფთიაქები" style="cursor: pointer;" />';
                                            return img;
                                        }
                                    }
                                ]
                            });
                        });
                    }
                }, {
                    label: 'დახურვა',
                    action: function (dialog) {
                        dialog.close();
                    }
                }]
            });
        };
        var patientPId = getText($("[field-recipe=PatientPId]")[0]);
        var foreignerPId = getText($("[field-recipe=ForeignerPId]")[0]);
        var hasGeoPId = patientPId && /^\d{11}$/.test(patientPId);
        var patientFinalPId = hasGeoPId ? patientPId : foreignerPId;
        if (!patientFinalPId || /^\s*$/.test(patientFinalPId)) {
            fetchBasicUrlGetJson('/MohEPrescription/GetPatientInfo', { data: { identifyName: IdentifyName } })
                .then(resp => {
                    if (resp && resp.hasError === false && resp.data) {
                        self.PatientInfo = resp.data;
                        var patientPId = self.PatientInfo.PId;
                        var foreignerPId = self.PatientInfo.ForeignerPId;
                        var hasGeoPId = patientPId && /^\d{11}$/.test(patientPId);
                        var patientFinalPId = hasGeoPId ? patientPId : foreignerPId;
                        if (!patientFinalPId || /^\s*$/.test(patientFinalPId)) {
                            BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.');
                            return;
                        }
                        showDialog();
                    } else if (resp) {
                        BootstrapDialog.alert(`პაციენტის პირადი ნომერი არ მოიძებნა. [${resp.error}] ${resp.message}`);
                    } else {
                        BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.');
                    }
                }).catch(() => BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.'));
        } else {
            showDialog();
        }
    };

    this.LoadSendRecipeForm = function () {
        var patientPId = self.PatientInfo.PId || getText($("[field-recipe=PatientPId]")[0]);
        var foreignerPId = self.PatientInfo.ForeignerPId || getText($("[field-recipe=ForeignerPId]")[0]);
        var hasGeoPId = patientPId && /^\d{11}$/.test(patientPId);
        var patientFinalPId = hasGeoPId ? patientPId : foreignerPId;
        if (!patientFinalPId || /^\s*$/.test(patientFinalPId)) {
            BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.');
            return;
        }

        var medicamentText = self.MedicamentAsString(self.Medicament);
        var medicamentUId = self.Medicament.MedicamentUId;
        self.Dialog.close();

        self.Dialog = BootstrapDialog.show({
            closable: false,
            title: "რეცეპტი",
            message: $('<div class="dialog-body-message-main"></div>').load('/elform-static/old/ElRec/RecipeForm.html'),
            onshow: function (dialog) {
                dialog.$modalDialog.css("width", "750px");
            },
            onshown: function (dialog) {
                var modalBody = dialog.$modalBody;
                modalBody.find(".datepicker.datetoday").datetimepicker({
                    format: "YYYY-MM-DD",
                    defaultDate: "now"
                });
                modalBody.find(".datepicker").not(".datetoday").datetimepicker({
                    format: "YYYY-MM-DD"
                });

                modalBody.find(".datepicker").mousedown(function (event) {
                    switch (event.which) {
                        case 3:
                            $(this).val('');
                            break;
                    }
                });

                modalBody.find("#MedicamentName").text(medicamentText);
                modalBody.find("#GenericDisplay").text(self.ProductInfo.drugNameForPrescription);
                if (!self.HasGeneric) {
                    modalBody.find("#GenericDisplay").css('color', 'red');
                }
                modalBody.find("#medicamentUId").val(medicamentUId);

                bindTranslate(dialog.$modalBody.find('#recipeComment'));
                bindTranslate(dialog.$modalBody.find('#elrecExclusionReason'));

                if (typeof (DocPId) == "undefined" || DocPId.length == 0) {
                    fetchBasicUrlPostJson('/ElRec/GetMohUserName', { data: { doctorId: UseCurrentUserForEPrescription ? UserId : DocUser } })
                        .then(resp => {
                            if (resp.success) {
                                modalBody.find("#doctorPId").val(resp.username);
                            } else {
                                PrintException(resp.message);
                            }
                        });
                } else {
                    modalBody.find("#doctorPId").attr("disabled", "disabled").val(DocPId);
                }

                modalBody.find("#patientPId").attr("disabled", "disabled").val(patientFinalPId);
                modalBody.find(".is-georgian-citizen")
                    .css('background-color', hasGeoPId ? 'lightgreen' : 'red')
                    .css('color', hasGeoPId ? 'black' : 'white')
                    .data('value', hasGeoPId ? '1' : '0')
                    .text(hasGeoPId ? 'საქართველოს მოქალაქე' : 'უცხო ქვეყნის მოქალაქე');

                var patientBirthDate = self.PatientInfo.DateOfBirth || getText($("[field-recipe=PatientBirthDate]")[0]);
                modalBody.find("#elrecPatientBirthDate").attr("disabled", "disabled").val(patientBirthDate);

                var patientPhoneNumber = self.PatientInfo.Mobile || self.PatientInfo.OtherContact || getText($("[field-recipe=PatientPhoneNumber]")[0]);
                modalBody.find("#elrecPatientPhoneNumber").val(patientPhoneNumber);

                var patientEmail = self.PatientInfo.Email || getText($("[field-recipe=PatientEmail]")[0]);
                modalBody.find("#elrecPatientEmail").val(patientEmail);


                var patientFullName = self.PatientInfo.Firstname || self.PatientInfo.Lastname
                    ? self.PatientInfo.Firstname + ' ' + self.PatientInfo.Lastname
                    : null;
                if (!patientFullName) {
                    var elPatientFullName = $("[field-recipe=PatientFullName]");
                    if (elPatientFullName.length > 0) {
                        patientFullName = getText(elPatientFullName[0]);
                    } else {
                        patientFullName = getText($("[field-recipe=PatientFirstName]")[0]) + " " + getText($("[field-recipe=PatientLastName]")[0]);
                    }
                }
                modalBody.find("#patientFullName").attr("disabled", "disabled").val(patientFullName);

                var $isGeneric = self.Dialog.$modalDialog.find("#elrecIsGeneric");
                if (self.HasGeneric) {
                    $isGeneric.val('0');
                    $isGeneric.find('option[value=2]').remove();
                    $isGeneric.attr('readonly', 'readonly');
                } else {
                    $isGeneric.val('2');
                    $isGeneric.find('option[value=0]').remove();
                    $isGeneric.attr('readonly', 'readonly');
                }

                if (self.ProductInfo.isPsychotropic) {
                    modalBody
                        .find('#recipeDuration')
                        .val('14')
                        .attr('disabled', 'disabled');
                }

                var changeFunction = function () {
                    var unitNumber = +(self.Dialog.$modalBody.find("#unitNumber").val() || 0);
                    var unitType = self.Dialog.$modalBody.find("#unitType").val();

                    var frequencyNumber = +(self.Dialog.$modalBody.find("#frequencyNumber").val() || 0);
                    var frequencyType = self.Dialog.$modalBody.find("#frequencyType option:selected").text();

                    var durationNumber = +(self.Dialog.$modalBody.find("#durationNumber").val() || 0);
                    var durationType = self.Dialog.$modalBody.find("#durationType option:selected").text();

                    var frequency = self.Dialog.$modalBody.find("#frequency").val();
                    var takeTimeType = self.Dialog.$modalBody.find("#takeTimeType").val();

                    var recipeResult = "";
                    if (unitNumber != 0) {
                        recipeResult += unitNumber + " " + unitType + ", ";
                    }
                    if (frequencyNumber != 0) {
                        recipeResult += frequencyNumber + "-ჯერ " + frequencyType + ", ";
                    }
                    if (durationNumber != 0) {
                        recipeResult += durationNumber + " " + durationType + ", ";
                    }
                    recipeResult += frequency + " " + takeTimeType;

                    modalBody.find('#recipeResult').val(recipeResult);
                };

                self.Dialog.$modalBody.on("change", "#unitNumber, #unitType, #frequencyNumber, #frequencyType, #durationNumber, #durationType, #frequency, #takeTimeType", changeFunction);

                changeFunction();

                // F2 (psychotropic) prescription
                self.F2Validation = { state: null, result: null, message: '' };
                self.Dialog.$modalBody.on("change keyup", "#durationNumber, #durationType, #elrecExtendedConsumeDaysReason, #elrecExclusionType", self.RenderF2);
                self.RenderF2();
                self.ValidateF2();
            },
            buttons: [{
                label: "გადაგზავნა",
                action: function (dialog) {
                    $(dialog.$modalContent).block({
                        message: '<img src="/elform-static/old/Images/Loading.gif" />',
                        overlayCSS: {
                            opacity: 0
                        }, css: {
                            border: "none",
                            backgroundColor: "transparent"
                        }
                    });
                    self.RecipeInfo = {
                        doctorPId: DocPId,//self.Dialog.$modalBody.find("#doctorPId").val(),
                        patientPId: self.Dialog.$modalBody.find("#patientPId").val(),
                        patientFullName: self.Dialog.$modalBody.find("#patientFullName").val(),
                        patientBirthDate: self.Dialog.$modalBody.find("#elrecPatientBirthDate").val(),
                        patientPhoneNumber: self.Dialog.$modalBody.find("#elrecPatientPhoneNumber").val(),
                        patientEmail: self.Dialog.$modalBody.find("#elrecPatientEmail").val(),

                        //recipeFromDate: self.Dialog.$modalBody.find("#recipeFromDate").val(),
                        //recipeToDate: self.Dialog.$modalBody.find("#recipeToDate").val(),
                        recipeDuration: self.Dialog.$modalBody.find('#recipeDuration').val(),

                        medicamentUId: self.Dialog.$modalBody.find("#medicamentUId").val(),
                        quantity: self.Dialog.$modalBody.find("#quantity").val(),

                        comment: self.Dialog.$modalBody.find('#recipeComment').val(),

                        unitNumber: self.Dialog.$modalBody.find("#unitNumber").val(),
                        unitType: self.Dialog.$modalBody.find("#unitType").val(),

                        frequencyNumber: self.Dialog.$modalBody.find("#frequencyNumber").val(),
                        frequencyType: self.Dialog.$modalBody.find("#frequencyType option:selected").text(),

                        durationNumber: self.Dialog.$modalBody.find("#durationNumber").val(),
                        durationType: self.Dialog.$modalBody.find("#durationType option:selected").text(),

                        frequency: self.Dialog.$modalBody.find("#frequency").val(),
                        takeTimeType: self.Dialog.$modalBody.find("#takeTimeType").val(),
                        isGeneric: self.Dialog.$modalDialog.find("#elrecIsGeneric").val()
                    };

                    if (!isPositiveNumber(self.RecipeInfo.quantity)) {
                        $(dialog.$modalContent).unblock();
                        PrintException('დასანიშნი რაოდენობა უნდა იყოს 0-ზე მეტი');
                        return;
                    }

                    var f2 = self.F2RequestFields();
                    if (f2.error) {
                        $(dialog.$modalContent).unblock();
                        PrintException(f2.error);
                        return;
                    }

                    var recipeItems = [
                        self.RecipeInfo.unitNumber || 0,
                        self.RecipeInfo.unitType,
                        self.RecipeInfo.frequencyNumber || 0,
                        self.RecipeInfo.frequencyType,
                        self.RecipeInfo.durationNumber || 0,
                        self.RecipeInfo.durationType,
                        self.RecipeInfo.frequency + ' ' + self.RecipeInfo.takeTimeType
                    ];

                    var recipeDS = recipeItems.join('^');

                    function getRecipeDS() {
                        var unitNumber = +(self.RecipeInfo.unitNumber || 0);
                        var frequencyNumber = +(self.RecipeInfo.frequencyNumber || 0);
                        var durationNumber = +(self.RecipeInfo.durationNumber || 0);
                        var recipeDS = "";
                        if (unitNumber != 0) {
                            recipeDS += unitNumber + " " + self.RecipeInfo.unitType + ", ";
                        }
                        if (frequencyNumber != 0) {
                            recipeDS += frequencyNumber + "-ჯერ " + self.RecipeInfo.frequencyType + ", ";
                        }
                        if (durationNumber != 0) {
                            recipeDS += durationNumber + " " + self.RecipeInfo.durationType + ", ";
                        }
                        recipeDS += self.RecipeInfo.frequency + ' ' + self.RecipeInfo.takeTimeType + ", " + self.RecipeInfo.comment;
                        return recipeDS;
                    }
                    var recipeDisplay = getRecipeDS();

                    var displayName = self.RecipeInfo.isGeneric === "0" ? self.ProductInfo.drugNameForPrescription : self.Medicament.Name;
                    fetchBasicJsonPostJson('/ElRec/SendRecipe', {
                        data: $.extend({
                            identifyName: IdentifyName,
                            place: Place,

                            doctorId: UseCurrentUserForEPrescription ? UserId : DocUser,
                            patientPId: self.RecipeInfo.patientPId,
                            patientFullName: self.RecipeInfo.patientFullName,
                            patientBirthDate: self.RecipeInfo.patientBirthDate,
                            patientPhoneNumber: self.RecipeInfo.patientPhoneNumber,
                            patientEmail: self.RecipeInfo.patientEmail,

                            //recipeFromDate: self.RecipeInfo.recipeFromDate,
                            //recipeToDate: self.RecipeInfo.recipeToDate,
                            recipeDuration: self.RecipeInfo.recipeDuration,

                            medicamentUId: self.RecipeInfo.medicamentUId,
                            quantity: self.RecipeInfo.quantity,
                            recipeDS: recipeDisplay,//recipeDS,

                            comment: self.RecipeInfo.comment,
                            clinicId: isNaN(+receptid) ? null : +receptid,
                            isGeneric: self.RecipeInfo.isGeneric,
                            fieldId: self.Target ? self.Target.id : null,
                            blockPrescription: BlockPrescription,
                            medicamentName: displayName,
                            recipeDisplay: recipeDisplay,
                            isGeorgianCitizen: self.Dialog.$modalDialog.find(".is-georgian-citizen").data('value') === '1'
                        }, f2.fields)
                    }).then(resp => {
                        if (resp.success) {
                            var data = [
                                resp.recipeNumber,
                                displayName,
                                recipeDisplay
                            ].join(", ");

                            if (self.TotalQuantity != null) {
                                setText(self.TotalQuantity[0], self.RecipeInfo.quantity);
                            } else {
                                data += ' (რაოდ. ' + self.RecipeInfo.quantity + ')';
                            }

                            self.Finalize(data, resp.researchId, resp.recipeDate);
                            if (!resp.prescriptionUniqueID) {
                                bootbox.alert('<div>1. რეცეპტი გამოიწერა ფარმაში.</div><div style="color: red; font-weight: bold;">2. ფარმადან ვერ გამოიწერა სამინისტროს პორტალზე.</div><div>მიმართეთ ადმინისტრატორს.</div>');
                            }
                            // } else if (typeof (resp.passProblem) != "undefined") {
                            //     BootstrapDialog.show({
                            //         title: "ავტორიზაცია",
                            //         message: $("<div>").load('/elform-static/old/ElRec/MohAuth.html'),
                            //         closable: false,
                            //         onshown: function (dlg) {
                            //             var modalBody = dlg.$modalBody;
                            //             if (typeof (DocPId) == "undefined" || DocPId.length == 0) {
                            //                 var username = dialog.$modalBody.find("#doctorPId").val();
                            //                 modalBody.find("#mohDocPId").val(username);
                            //                 modalBody.find("#mohDocPId").change(function () {
                            //                     dialog.$modalBody.find("#doctorPId").val($(this).val());
                            //                 });
                            //             } else {
                            //                 modalBody.find("#mohDocPId").attr("disabled", "disabled").val(DocPId);
                            //             }
                            //         },
                            //         buttons: [{
                            //             label: "გაგრძელება",
                            //             action: function (dlg) {
                            //                 $.ajax({
                            //                     url: getUrl("ElRec/UpdateMohUserPassword"),
                            //                     type: "post",
                            //                     data: {
                            //                         doctorId: UseCurrentUserForEPrescription ? UserId : DocUser,
                            //                         doctorPId: dlg.$modalBody.find("#mohDocPId").val(),
                            //                         password: dlg.$modalBody.find("#mohDocPass").val()
                            //                     },
                            //                     success: function (resp) {
                            //                         if (resp.success) {
                            //                             dlg.close();
                            //                         } else {
                            //                             PrintException(resp.message);
                            //                         }
                            //                     }
                            //                 });
                            //             }
                            //         }, {
                            //             label: "დახურვა",
                            //             action: function (dlg) {
                            //                 dlg.close();
                            //                 dialog.close();
                            //             }
                            //         }]
                            //     });
                        } else {
                            PrintException(resp.message);
                        }
                    }).finally(() => {
                        $(dialog.$modalContent).unblock();
                    });
                }
            }, {
                label: 'დახურვა',
                action: function (dialog) {
                    dialog.close();
                }
            }]
        });
    };

    this.Finalize = function (data, researchId, recipeDate) {
        if (self.Target) {
            setText(self.Target, data);
        }
        if (recipeDate && self.RecipeDateElement) {
            setText(self.RecipeDateElement, recipeDate);
        }
        if (self.Target) {
            $(self.Target).attr('disabled', true);
        }
        var barcodeImage = $('img[elrec-barcode]');
        var src = '/Barcode/GenerateCode128?content=' + researchId;
        if (barcodeImage.attr('src') != src) {
            barcodeImage.attr('src', src);
        }
        self.Dialog.close();

        var verticalScrolled = $(window).scrollTop();

        load.blockScope(function () {
            Save(1, function () {
                $(window).scrollTop(verticalScrolled);
            }, true);
        });
        $(document).trigger('prescriptions-update');
    };

    this.SearchMedicaments = async function (search, type, callback) {
        try {
            let resp = await fetchBasicJsonPostJson('/ElRec/SearchMedicaments', {
                data: {
                    search: search,
                    searchParam: type
                }
            });
            if (resp && resp.hasError === false && resp.data) {
                callback(resp.data);
            } else if (resp) {
                PrintException(resp.message || 'მედიკამენტების ძიებისას დაფიქსირდა შეცდომა');
            } else {
                PrintException('მედიკამენტების ძიებისას დაფიქსირდა შეცდომა');
            }
        } catch (error) {
            PrintException('მედიკამენტების ძიებისას დაფიქსირდა შეცდომა');
        }
    };

    async function displayDrugStores(data) {
        try {
            let resp = await fetchBasicJsonPostJson('ElRec/GetMedInDrugstores', {
                data: {
                    medicamentId: data.MedicamentUId,
                    factoryId: data.FactoryCode
                }
            });
            if (resp && resp.hasError === false && resp.data) {
                BootstrapDialog.show({
                    closable: true,
                    title: "აფთიაქები",
                    message: $("<table>", {
                        id: "DrugStoresTable"
                    }).addClass("stripe"),
                    onshown: function (dialog) {
                        var drugStoresTable = dialog.$modalBody.find("#DrugStoresTable");
                        drugStoresTable.DataTable({
                            paging: true,
                            ordering: true,
                            info: false,
                            searching: true,
                            lengthChange: false,
                            data: resp.data,
                            columns: [
                                {
                                    data: "Name",
                                    title: "სახელი"
                                },
                                {
                                    data: "City",
                                    title: "ქალაქი"
                                },
                                {
                                    data: "Address",
                                    title: "მისამართი"
                                },
                                {
                                    data: "PhoneNumber",
                                    title: "ტელეფონი"
                                }
                            ],
                            initComplete: function () {
                                var searchField = dialog.$modalBody.find("[type='search']");
                                self.bindTranslate(searchField);
                                searchField.focus();
                            }
                        });
                    }
                });
            } else if (resp) {
                PrintException(resp.message || 'აფთიაქების მოძებნისას დაფიქსირდა შეცდომა');
            } else {
                PrintException('აფთიაქების მოძებნისას დაფიქსირდა შეცდომა');
            }
        } catch (error) {
            PrintException('აფთიაქების მოძებნისას დაფიქსირდა შეცდომა');
        } finally {
            searchingDrugStores = false;
        }
    }

    // if (self.Target) {
    //     $.ajax({
    //         type: "post",
    //         url: getUrl("ElRec/CheckFieldPrescription"),
    //         data: {
    //             identifyName: IdentifyName,
    //             fieldId: self.Target.id
    //         },
    //         success: function (resp) {
    //             if (resp) {
    //                 if (resp.success) {
    //                     self.StartDialog();
    //                 } else {
    //                     if (resp.message) {
    //                         bootbox.alert(resp.message);
    //                     } else {
    //                         bootbox.alert("რეცეპტის გამოწერაში დაფიქსირდა შეცდომა");
    //                     }
    //                 }
    //             }
    //         }
    //     });
    // } else {
    self.StartDialog();
    // }
    return this;
};