function allPickerAutoFill(pickerClass, pickerTypeClass) {
					    var $dialog = bootbox.dialog({
					        message: '<input class="'+ (pickerTypeClass || "elform-datepicker") + ' form-control dialog-picker" />',
					        buttons: {
					            ok: {
					                label: "გაუქმება"
					            },
					            cancel: {
					                label: "შევსება",
					                callback: function () {
					                    var value = $dialog.find(".dialog-picker").val();
					                    if (value) {
					                        $("." + pickerClass).val(value).trigger("change");
					                    }
					                }
					            }
					        }
					    });
					    $dialog.on("shown.bs.modal", function () {
					        initElFormDateTimePickerInContainer($dialog);
					    });
					}
