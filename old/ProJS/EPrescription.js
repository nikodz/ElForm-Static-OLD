function EPrescription(options) {
    var self = this;
    this.ButtonElement = options.buttonElement;
    this.Target = options.target;
    this.Index = options.index;
    this.SearchKeyUpTimeout = null;
    this.RecipeDateElement = options.recipeDateElement;

    this.SearchResult = null;
    this.Medicament = null;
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

    this.StartDialog = function () {
        var showDialog = function () {
            self.Dialog = BootstrapDialog.show({
                closable: false,
                title: "",
                message: $('<div class="dialog-body-message-main"></div>').load(getUrl("Resource/EPrescriptionForm/Search")),
                onshow: function (dialog) {
                    dialog.$modalDialog.css("width", "800px");
                },
                onshown: function (dialog) {
                    dialog.$modalBody.find('input.EPrescription[name=Text]').focus();
                    var tfMedicamentSearch = dialog.$modalBody.find('#MedicamentSearchField')
                    // bindTranslate(tfMedicamentSearch);

                    var lastSearchValue = null;
                    tfMedicamentSearch.on('change', function (e) {
                        if (tfMedicamentSearch.val().length >= 3
                            && (
                                !lastSearchValue
                                || lastSearchValue != tfMedicamentSearch.val()
                            )
                        ) {
                            lastSearchValue = tfMedicamentSearch.val();
                            dialog.indexedButtons.btnEPrescriptionSearchMed[0].click();
                        }
                    });


                    tfMedicamentSearch.on('keydown', function (e) {
                        clearTimeout(self.SearchKeyUpTimeout);
                    });
                    tfMedicamentSearch.on('keyup', function (e) {
                        if (e.keyCode === 13) {
                            clearTimeout(self.SearchKeyUpTimeout);
                            if (tfMedicamentSearch.val().length >= 3
                                && (
                                    !lastSearchValue
                                    || lastSearchValue != tfMedicamentSearch.val()
                                )
                            ) {
                                lastSearchValue = tfMedicamentSearch.val();
                                dialog.indexedButtons.btnEPrescriptionSearchMed[0].click();
                            }
                        } else {
                            clearTimeout(self.SearchKeyUpTimeout);
                            self.SearchKeyUpTimeout = setTimeout(function () {
                                if (tfMedicamentSearch.val().length >= 3
                                    && (
                                        !lastSearchValue
                                        || lastSearchValue != tfMedicamentSearch.val()
                                    )
                                ) {
                                    lastSearchValue = tfMedicamentSearch.val();
                                    dialog.indexedButtons.btnEPrescriptionSearchMed[0].click();
                                }
                            }, 1000);
                        }
                    });
                },
                buttons: [{
                    id: "btnEPrescriptionSearchMed",
                    label: "ძებნა",
                    action: function (dialog) {
                        var dialogBody = self.Dialog.$modalBody;
                        var text = dialogBody.find("input.EPrescription[name=Text]").val();
                        if (text.length < 3) return;
                        self.SearchMedicaments(text, function (list) {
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
                                            self.Medicament = data;
                                            self.HasGeneric = data.GenericName
                                                && data.GenericName != '_'
                                                && data.GenericName != '-'
                                                && data.GenericName != 'comb. drug'
                                                ;
                                            self.GenericDisplay = (data.GenericName || '') + ' / ' + (data.Api || '') + ' / ' + (data.OtherDetailsGeo || '');
                                            self.LoadSendRecipeForm();
                                        }).css("cursor", "pointer");
                                        $row.data("initialized", true);
                                    }
                                    $row.find('[data-toggle="tooltip"]').tooltip();
                                },
                                data: list,
                                columns: [
                                    {
                                        data: "Name",
                                        title: "სახელი",
                                        render: function (data, type, row, meta) {
                                            return '<span data-toggle="tooltip" data-placement="right" title="' + row.Country + '. ' + row.Factory + '">' + data + '</span>';
                                        }
                                    },
                                    {
                                        data: "GenericName",
                                        title: "ჯენერიკ სახელი"
                                    },
                                    {
                                        data: "OtherDetailsGeo",
                                        title: "აღწერა"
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
        var patientPId = getText($("[field-eprescription=PatientPId]")[0]);
        var foreignerPId = getText($("[field-eprescription=ForeignerPId]")[0]);
        var hasGeoPId = patientPId && /^\d{11}$/.test(patientPId);
        var patientFinalPId = hasGeoPId ? patientPId : foreignerPId;
        if (!patientFinalPId || /^\s*$/.test(patientFinalPId)) {
            $.ajax({
                type: 'POST',
                url: getUrl('EPrescription/GetPatientInfo'),
                data: {
                    baseUrl: baseUrl,
                    identifyName: IdentifyName
                },
                success: function (resp) {
                    self.PatientInfo = resp;
                    var patientPId = self.PatientInfo.PId;
                    var foreignerPId = self.PatientInfo.ForeignerPId;
                    var hasGeoPId = patientPId && /^\d{11}$/.test(patientPId);
                    var patientFinalPId = hasGeoPId ? patientPId : foreignerPId;
                    if (!patientFinalPId || /^\s*$/.test(patientFinalPId)) {
                        BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.');
                        return;
                    }
                    showDialog();
                },
                error: function () {
                    BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.');
                }
            })
        } else {
            showDialog();
        }
    };

    this.LoadSendRecipeForm = function () {
        var patientPId = self.PatientInfo.PId || getText($("[field-eprescription=PatientPId]")[0]);
        var foreignerPId = self.PatientInfo.ForeignerPId || getText($("[field-eprescription=ForeignerPId]")[0]);
        var hasGeoPId = patientPId && /^\d{11}$/.test(patientPId);
        var patientFinalPId = hasGeoPId ? patientPId : foreignerPId;
        if (!patientFinalPId || /^\s*$/.test(patientFinalPId)) {
            BootstrapDialog.alert('პაციენტის პირადი ნომერი არ მოიძებნა.');
            return;
        }

        var medicamentText = self.MedicamentAsString(self.Medicament);
        var medicamentDescription = self.Medicament.OtherDetailsGeo;
        var medicamentId = self.Medicament.ProductId;
        self.Dialog.close();

        self.Dialog = BootstrapDialog.show({
            closable: false,
            title: "რეცეპტი",
            message: $('<div class="dialog-body-message-main"></div>').load(getUrl("Resource/EPrescriptionForm/RecipeForm")),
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
                modalBody.find("#MedicamentDescription").text(medicamentDescription);
                modalBody.find("#eprescriptionProductId").val(medicamentId);
                modalBody.find("#GenericDisplay").text(self.GenericDisplay);
                if (!self.HasGeneric) {
                    modalBody.find("#GenericDisplay").css('color', 'red');
                }

                bindTranslate(dialog.$modalBody.find('#recipeComment'));

                if (typeof (DocPId) == "undefined" || DocPId.length == 0) {
                    $.ajax({
                        url: getUrl("EPrescription/GetMohUserName"),
                        type: "post",
                        data: {
                            doctorId: DocUser
                        },
                        success: function (resp) {
                            if (resp.success) {
                                modalBody.find("#doctorPId").val(resp.username);
                            } else {
                                PrintException(resp.message);
                            }
                        }
                    });
                } else {
                    modalBody.find("#doctorPId").attr("disabled", "disabled").val(DocPId);
                }

                modalBody.find("#eprescriptionPatientPId").attr("disabled", "disabled").val(patientFinalPId);
                modalBody.find(".is-georgian-citizen")
                    .css('background-color', hasGeoPId ? 'lightgreen' : 'red')
                    .css('color', hasGeoPId ? 'black' : 'white')
                    .data('value', hasGeoPId ? '1' : '0')
                    .text(hasGeoPId ? 'საქართველოს მოქალაქე' : 'უცხო ქვეყნის მოქალაქე');

                var patientBirthDate = self.PatientInfo.DateOfBirth || getText($("[field-eprescription=PatientBirthDate]")[0]);
                modalBody.find("#eprescriptionPatientBirthDate").attr("disabled", "disabled").val(patientBirthDate);

                var patientPhoneNumber = self.PatientInfo.Mobile || self.PatientInfo.OtherContact || getText($("[field-eprescription=PatientPhoneNumber]")[0]);
                modalBody.find("#eprescriptionPatientPhoneNumber").val(patientPhoneNumber);

                var patientEmail = self.PatientInfo.Email || getText($("[field-eprescription=PatientEmail]")[0]);
                modalBody.find("#eprescriptionPatientEmail").val(patientEmail);

                var patientFullName = self.PatientInfo.Firstname || self.PatientInfo.Lastname
                    ? self.PatientInfo.Firstname + ' ' + self.PatientInfo.Lastname
                    : null;
                if (!patientFullName) {
                    var elPatientFullName = $("[field-eprescription=PatientFullName]");
                    if (elPatientFullName.length > 0) {
                        patientFullName = getText(elPatientFullName[0]);
                    } else {
                        patientFullName = getText($("[field-eprescription=PatientFirstName]")[0]) + " " + getText($("[field-eprescription=PatientLastName]")[0]);
                    }
                }
                modalBody.find("#eprescriptionPatientFullName").attr("disabled", "disabled").val(patientFullName);

                var $isGeneric = self.Dialog.$modalDialog.find("#eprescriptionIsGeneric");
                if (self.HasGeneric) {
                    $isGeneric.val('0');
                    $isGeneric.find('option[value=2]').remove();
                    $isGeneric.attr('readonly', 'readonly');
                } else {
                    $isGeneric.val('2');
                    $isGeneric.find('option[value=0]').remove();
                    $isGeneric.attr('readonly', 'readonly');
                }

                if (self.Medicament.NumerusUnit && self.Medicament.NumerusAmount && +self.Medicament.NumerusAmount) {
                    modalBody.find('.medicament-numerus-unit').text(self.Medicament.NumerusUnit);
                    modalBody.find('.medicament-numerus-amount').text(self.Medicament.NumerusAmount);
                    modalBody.find('.medicament-numerus-checkbox').on('click', function () {
                        if (modalBody.find('.medicament-numerus-checkbox').is(':checked')) {
                            modalBody.find('.medicament-numerus-container').show();
                        } else {
                            modalBody.find('.medicament-numerus-container').hide();
                        }
                    });
                    modalBody.find('#quantity').on('change', function (event) {
                        var quantity = modalBody.find('#quantity').val();
                        if (quantity && +quantity && !isNaN(+quantity)) {
                            var numerusQuantity = +quantity / +self.Medicament.NumerusAmount;
                            modalBody.find('.medicament-numerus-quantity').text(numerusQuantity);
                        }
                    });
                } else {
                    modalBody.find('.medicament-numerus-checkbox').parent().hide();
                }
                modalBody.find('#quantity').on('change', function (event) {
                    var quantity = modalBody.find('#quantity').val();
                    if (quantity && +quantity && !isNaN(+quantity)) {
                        var roundedFiveDigit = Math.round(+quantity * 100000) / 100000;
                        if (roundedFiveDigit !== +quantity) {
                            modalBody.find('#quantity').val(roundedFiveDigit).trigger('change');

                            if (roundedFiveDigit != Math.round(roundedFiveDigit)) {
                                modalBody.find('.quantity-must-be-integer').show();
                            } else {
                                modalBody.find('.quantity-must-be-integer').hide();
                            }
                        }
                    }
                });

                var changeFunction = function () {
                    var unitNumber = +(self.Dialog.$modalBody.find("#unitNumber").val() || 0);
                    var unitType = self.Dialog.$modalBody.find("#unitType").val();

                    var frequencyNumber = +(self.Dialog.$modalBody.find("#frequencyNumber").val() || 0);
                    var frequencyType = self.Dialog.$modalBody.find("#frequencyType option:selected").text();

                    var durationNumber = +(self.Dialog.$modalBody.find("#durationNumber").val() || 0);
                    var durationType = self.Dialog.$modalBody.find("#durationType option:selected").text();

                    var frequency = self.Dialog.$modalBody.find("#frequency").val();
                    var takeTimeType = self.Dialog.$modalBody.find("#takeTimeType").val();

                    var eprescriptionStyle = self.Dialog.$modalBody.find('.eprescription-container').hasClass('eprescription-style-2') ? 2 : 1;
                    var recipeResult = "";
                    if (eprescriptionStyle == 2) {
                        recipeResult += unitType + ', ';
                    } else {
                        if (unitNumber != 0) {
                            recipeResult += unitNumber + " " + unitType + ", ";
                        }
                        if (frequencyNumber != 0) {
                            recipeResult += frequencyNumber + "-ჯერ " + frequencyType + ", ";
                        }
                    }
                    if (durationNumber != 0) {
                        recipeResult += durationNumber + " " + durationType + ", ";
                    }
                    recipeResult += frequency + " " + takeTimeType;

                    modalBody.find('#recipeResult').val(recipeResult);
                };

                self.Dialog.$modalBody.on("change", "#unitNumber, #unitType, #frequencyNumber, #frequencyType, #durationNumber, #durationType, #frequency, #takeTimeType", changeFunction);

                var getNumberValue = function (id) {
                    var value = $('[id="' + id + '"]').val();
                    if (value && !isNaN(+value) && +value) {
                        return +value;
                    }
                    return 0;
                };
                var product = function (fields, productField) {
                    var numbers = fields
                        .map(getNumberValue);
                    if (numbers.length > 0) {
                        $('[id="' + productField + '"]')
                            .val(numbers.reduce(function (t, i) { return t * i; }, 1))
                            .trigger('change');
                    }
                };
                // self.Dialog.$modalBody.on("change", "#unitNumber, #frequencyNumber, #durationNumber", function () {
                //     product(['unitNumber', 'frequencyNumber', 'durationNumber'], 'quantity');
                // });
                self.Dialog.$modalBody.on("change", ".eprescription-style-1 #unitNumber, .eprescription-style-1 #frequencyNumber, .eprescription-style-1 #durationNumber", function () {
                    product(['unitNumber', 'frequencyNumber', 'durationNumber'], 'quantity');
                });
                self.Dialog.$modalBody.on("change", ".eprescription-style-2 #unitNumber, .eprescription-style-2 #quantity, .eprescription-style-2 #durationNumber", function () {
                    var unitNumber = getNumberValue('unitNumber');
                    if (!unitNumber) {
                        $('#unitNumber').val(1);
                        unitNumber = 1;
                    }
                    var durationNumber = getNumberValue('durationNumber');
                    var quantity = getNumberValue('quantity');
                    $('#frequencyNumber')
                        .val(quantity / (unitNumber * durationNumber))
                        .trigger('change');
                });

                changeFunction();

                var $styleVersionCheckbox = dialog.$modalBody.find('.eprescription-style-version-checkbox');
                $styleVersionCheckbox.on('click', function () {
                    if ($styleVersionCheckbox.is(':checked')) {
                        $('.eprescription-container')
                            .removeClass('eprescription-style-1')
                            .addClass('eprescription-style-2')
                        setEPrescriptionStyle(2);
                        self.Dialog.$modalBody.find('.eprescription-style-2 #quantity').focus();
                    } else {
                        $('.eprescription-container')
                            .removeClass('eprescription-style-2')
                            .addClass('eprescription-style-1')
                        setEPrescriptionStyle(null);
                        self.Dialog.$modalBody.find('.eprescription-style-1 #unitNumber').focus();
                    }
                    changeFunction();
                });
                if (getEPrescriptionStyle() === 2) {
                    $styleVersionCheckbox.trigger('click');
                }

                var unitTypeKeywordsKeys = Object.keys(unitTypeKeywords);
                for (var i = 0; i < unitTypeKeywordsKeys.length; i++) {
                    var key = unitTypeKeywordsKeys[i];
                    var exp = new RegExp('[^a-zA-Zა-ჰ]' + key + '[^a-zA-Zა-ჰ]');
                    if (exp.test(self.Medicament.Name) || exp.test(self.Medicament.OtherDetailsGeo)) {
                        $("#unitType").val(key);
                        break;
                    }
                    var item = unitTypeKeywords[key];
                    if (item && item.length) {
                        var unitTypeSelected = false;
                        for (var j = 0; j < item.length; j++) {
                            var unitSearch = item[j];
                            var exp = new RegExp('[^a-zA-Zა-ჰ]' + unitSearch.replace(/\./g, '\\.') + '[^a-zA-Zა-ჰ]');
                            if (exp.test(self.Medicament.Name) || exp.test(self.Medicament.OtherDetailsGeo)) {
                                $("#unitType").val(key);
                                unitTypeSelected = true;
                                break;
                            }
                        }
                        if (unitTypeSelected) {
                            break;
                        }
                    }
                }

                self.Dialog.$modalBody.find('.eprescription-style-1 #unitNumber').focus();
                self.Dialog.$modalBody.find('.eprescription-style-2 #quantity').focus();
            },
            buttons: [{
                label: "გადაგზავნა",
                action: function (dialog) {
                    $(dialog.$modalContent).block({
                        message: '<img src="' + getUrl("Images/Loading.gif") + '" />',
                        overlayCSS: {
                            opacity: 0
                        }, css: {
                            border: "none",
                            backgroundColor: "transparent"
                        }
                    });
                    self.RecipeInfo = {
                        doctorPId: DocPId,//self.Dialog.$modalBody.find("#doctorPId").val(),
                        patientPId: self.Dialog.$modalBody.find("#eprescriptionPatientPId").val(),
                        patientFullName: self.Dialog.$modalBody.find("#eprescriptionPatientFullName").val(),
                        patientBirthDate: self.Dialog.$modalBody.find("#eprescriptionPatientBirthDate").val(),
                        patientPhoneNumber: self.Dialog.$modalBody.find("#eprescriptionPatientPhoneNumber").val(),
                        patientEmail: self.Dialog.$modalBody.find("#eprescriptionPatientEmail").val(),

                        dosagePriv: self.Dialog.$modalBody.find("#eprescriptionPatientDosagePriv").is(":checked"),

                        //recipeFromDate: self.Dialog.$modalBody.find("#recipeFromDate").val(),
                        //recipeToDate: self.Dialog.$modalBody.find("#recipeToDate").val(),
                        recipeDuration: self.Dialog.$modalBody.find('#recipeDuration').val(),

                        productId: self.Dialog.$modalBody.find("#eprescriptionProductId").val(),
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
                        isGeneric: self.Dialog.$modalDialog.find("#eprescriptionIsGeneric").val()
                    };

                    if (!isPositiveNumber(self.RecipeInfo.quantity)) {
                        PrintException('დასანიშნი რაოდენობა უნდა იყოს 0-ზე მეტი');
                        $(dialog.$modalContent).unblock();
                        return;
                    }

                    //var recipeItems = [
                    //    self.RecipeInfo.unitNumber || 0,
                    //    self.RecipeInfo.unitType,
                    //    self.RecipeInfo.frequencyNumber || 0,
                    //    self.RecipeInfo.frequencyType,
                    //    self.RecipeInfo.durationNumber || 0,
                    //    self.RecipeInfo.durationType,
                    //    self.RecipeInfo.frequency + ' ' + self.RecipeInfo.takeTimeType
                    //];

                    //var recipeDS = recipeItems.join("^");

                    var unitNumber = +(self.RecipeInfo.unitNumber || 0);
                    var frequencyNumber = +(self.RecipeInfo.frequencyNumber || 0);
                    var durationNumber = +(self.RecipeInfo.durationNumber || 0);
                    var eprescriptionStyle = self.Dialog.$modalBody.find('.eprescription-container').hasClass('eprescription-style-2') ? 2 : 1;
                    var recipeDS = "";
                    if (eprescriptionStyle == 2) {
                        recipeDS += self.RecipeInfo.unitType + ', ';
                    } else {
                        if (unitNumber != 0) {
                            recipeDS += unitNumber + " " + self.RecipeInfo.unitType + ", ";
                        }
                        if (frequencyNumber != 0) {
                            recipeDS += frequencyNumber + "-ჯერ " + self.RecipeInfo.frequencyType + ", ";
                        }
                    }
                    if (durationNumber != 0) {
                        recipeDS += durationNumber + " " + self.RecipeInfo.durationType + ", ";
                    }
                    recipeDS += self.RecipeInfo.frequency + ' ' + self.RecipeInfo.takeTimeType + ", " + self.RecipeInfo.comment;

                    var displayName = self.RecipeInfo.isGeneric === "0" ? self.GenericDisplay : (self.Medicament.Name + ' / ' + (self.Medicament.OtherDetailsGeo || ''));
                    $.ajax({
                        url: getUrl("EPrescription/CreatePrescription"),
                        type: "post",
                        data: {
                            identifyName: IdentifyName,
                            place: Place,
                            prescriptionIndex: isNaN(self.Index) ? null : self.Index,

                            doctorId: DocUser,
                            patientPId: self.RecipeInfo.patientPId,
                            patientFullName: self.RecipeInfo.patientFullName,
                            patientBirthDate: self.RecipeInfo.patientBirthDate,
                            patientPhoneNumber: self.RecipeInfo.patientPhoneNumber,
                            patientEmail: self.RecipeInfo.patientEmail,

                            productId: self.RecipeInfo.productId,
                            productCount: self.RecipeInfo.quantity,
                            duration: self.RecipeInfo.recipeDuration,

                            ds: recipeDS,
                            dosagePriv: self.RecipeInfo.dosagePriv,

                            comment: self.RecipeInfo.comment,
                            hospitlaId: isNaN(+hospitalid) ? null : +hospitalid,
                            isGeneric: self.RecipeInfo.isGeneric,
                            fieldId: self.Target ? self.Target.id : null,
                            blockPrescription: BlockPrescription,
                            medicamentName: displayName,
                            isGeorgianCitizen: self.Dialog.$modalDialog.find(".is-georgian-citizen").data('value') === '1'
                        },
                        success: function (resp) {
                            if (resp.success) {
                                var data = [
                                    resp.data.uniqueId,
                                    resp.data.recipeNumber,
                                    displayName,
                                    recipeDS
                                ].join(", ");

                                if (self.Medicament.OtherDetailsGeo) {
                                    data += " (" + self.Medicament.OtherDetailsGeo + ")";
                                }

                                if (self.TotalQuantity != null) {
                                    setText(self.TotalQuantity[0], self.RecipeInfo.quantity);
                                } else {
                                    data += ' (რაოდ. ' + self.RecipeInfo.quantity + ')';
                                }

                                self.Finalize(data, resp.recipeDate);
                                var recipeNumberElementID = $(self.ButtonElement).attr("recipe-number");
                                if (recipeNumberElementID) {
                                    setText($("#" + recipeNumberElementID)[0], resp.data.recipeNumber);
                                }
                                var medicamentNameElementID = $(self.ButtonElement).attr("medicament-name");
                                if (medicamentNameElementID) {
                                    setText($("#" + medicamentNameElementID)[0], displayName);
                                }
                                var recipeDSElementID = $(self.ButtonElement).attr("recipe-ds");
                                if (recipeDSElementID) {
                                    setText($("#" + recipeDSElementID)[0], recipeDS);
                                }
                                var recipeDurationElementID = $(self.ButtonElement).attr("recipe-duration");
                                if (recipeDurationElementID && /^\d+$/.test(self.RecipeInfo.recipeDuration)) {
                                    var afterDurationDate = new Date();
                                    afterDurationDate.setDate(afterDurationDate.getDate() + +self.RecipeInfo.recipeDuration);
                                    setText($("#" + recipeDurationElementID)[0], afterDurationDate.toString("dd/MM/yyyy"));
                                }
                                if ($('.btn-eprescription').is('[med-preview]')) {
                                    var medPreviewClass = $('.btn-eprescription').attr('med-preview');
                                    if (medPreviewClass && $('.' + medPreviewClass).length > 0) {
                                        var previewElement = $('.' + medPreviewClass)[0];
                                        var newHtml = '\n- ' + self.Medicament.Name;
                                        if (self.Medicament.OtherDetailsGeo) {
                                            newHtml += ' (' + self.Medicament.OtherDetailsGeo + ')';
                                        }
                                        newHtml += ' ' + recipeDS.replace(/(,\s+){2,}/g, ', ');
                                        if (self.RecipeInfo.quantity) {
                                            data += ' (რაოდ. ' + self.RecipeInfo.quantity + ')';
                                        }
                                        setText(previewElement, getText(previewElement) + newHtml);
                                        Save(1);
                                    }
                                }
                            } else if (typeof (resp.passProblem) != "undefined") {
                                BootstrapDialog.show({
                                    title: "ავტორიზაცია",
                                    message: $("<div>").load(getUrl("Resource/ElRecForm/MohAuth")),
                                    closable: false,
                                    onshown: function (dlg) {
                                        var modalBody = dlg.$modalBody;
                                        if (typeof (DocPId) == "undefined" || DocPId.length == 0) {
                                            var username = dialog.$modalBody.find("#doctorPId").val();
                                            modalBody.find("#mohDocPId").val(username);
                                            modalBody.find("#mohDocPId").change(function () {
                                                dialog.$modalBody.find("#doctorPId").val($(this).val());
                                            });
                                        } else {
                                            modalBody.find("#mohDocPId").attr("disabled", "disabled").val(DocPId);
                                        }
                                    },
                                    buttons: [{
                                        label: "გაგრძელება",
                                        action: function (dlg) {
                                            $.ajax({
                                                url: getUrl("ElRec/UpdateMohUserPassword"),
                                                type: "post",
                                                data: {
                                                    doctorId: DocUser,
                                                    doctorPId: dlg.$modalBody.find("#mohDocPId").val(),
                                                    password: dlg.$modalBody.find("#mohDocPass").val()
                                                },
                                                success: function (resp) {
                                                    if (resp.success) {
                                                        dlg.close();
                                                    } else {
                                                        PrintException(resp.message);
                                                    }
                                                }
                                            });
                                        }
                                    }, {
                                        label: "დახურვა",
                                        action: function (dlg) {
                                            dlg.close();
                                            dialog.close();
                                        }
                                    }]
                                });
                            } else {
                                PrintException(resp.message);
                            }
                        },
                        complete: function () {
                            $(dialog.$modalContent).unblock();
                        }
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


    this.Finalize = function (data, recipeDate) {
        if (self.Target) {
            setText(self.Target, data);
        }
        if (recipeDate && self.RecipeDateElement) {
            setText(self.RecipeDateElement, recipeDate);
        }
        if (self.Target) {
            $(self.Target).attr('disabled', true);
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

    this.SearchMedicaments = function (search, callback) {
        $.ajax({
            url: getUrl("EPrescription/SearchMedicaments"),
            type: "post",
            data: {
                baseUrl: baseUrl,
                doctorId: DocUser,
                search: search,
                place: Place
            },
            blockUI: false,
            success: function (resp) {
                if (resp.success) {
                    callback(resp.data);
                } else {
                    PrintException(resp.message);
                }
            }
        });
    };

    if (self.Target) {
        $.ajax({
            type: "post",
            url: getUrl("EPrescription/CheckFieldPrescription"),
            data: {
                identifyName: IdentifyName,
                fieldId: self.Target.id
            },
            success: function (resp) {
                if (resp) {
                    if (resp.success) {
                        self.StartDialog();
                    } else {
                        if (resp.message) {
                            bootbox.alert(resp.message);
                        } else {
                            bootbox.alert("რეცეპტის გამოწერაში დაფიქსირდა შეცდომა");
                        }
                    }
                }
            }
        });
    } else {
        self.StartDialog();
    }
    return this;
}

async function getMohMedicamentsByProductIds(productIds) {
    var response = await fetch(getUrl("SI/SearchMohMedicaments"), {
        method: "post",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: getRequestQueryGenerator({
            baseUrl: baseUrl,
            doctorId: DocUser,
            productIds: productIds,
            place: Place,
        })
    });
    var responseJson = await response.json();
    var result = {};
    if (responseJson.success && responseJson.data && responseJson.data.length > 0) {
        for (var i = 0; i < responseJson.data.length; i++) {
            result[responseJson.data[i].ProductId] = responseJson.data[i];
        }
    }
    return result;
}

async function getPrescriptionsMedPreview($element) {
    var prescriptionLevel = getPrescriptionDataLevel($element);

    let resp = await fetchBasicUrlGetJson('/MohEPrescription/GetPrescriptions', {
        data: {
            place: Place,
            level: prescriptionLevel,
            fromForms: ''
        }
    });
    let prescriptionData = resp && resp.hasError === false ? resp.data : [];
    var productIds = prescriptionData.map(function (prescriptionItem) { return prescriptionItem.DrugId; });
    var products = await getMohMedicamentsByProductIds(productIds);
    var previewText = prescriptionData
        .filter(function (prescriptionItem) { return products[prescriptionItem.DrugId]; })
        .map(function (prescriptionItem) {
            var product = products[prescriptionItem.DrugId];
            var name = `<strong>${product.Name}`;
            if (product.OtherDetailsGeo) {
                name += " (" + product.OtherDetailsGeo + ")";
            }
            name += '</strong>';
            if (prescriptionItem.TotalQuantity) {
                name += " (სულ " + prescriptionItem.TotalQuantity + ")";
            }
            name += "<br/>მიღების წესი: " + prescriptionItem.DS;
            return name;
        });
    return previewText;
}

async function updateMedPreview(medPreview, prescriptionData) {
    var arr = await getPrescriptionsMedPreview($('.' + prescriptionData));
    var value = arr.map(function (i) { return '- ' + i; }).join('<br/>');
	if ($('#' + medPreview).is('span')) {
		$('#' + medPreview).html(value);
	} else {
		setText($('#' + medPreview)[0], value);
	}
}