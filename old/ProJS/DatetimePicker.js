function initElFormDateTimePickerInContainer($container) {
    initElFormDateTimePicker($container.find(".elform-datetimepicker, .elform-datepicker, .elform-timepicker, .elform-yearpicker"));
}

function initElFormDateTimePicker($elements) {
    $elements.filter('input').each(function (index, elem) {
        var $this = $(elem);
        $this.attr('autocomplete', 'off');
        var options = {
            useCurrent: false,
            ignoreReadonly: $this.hasClass("ignore-readonly")
        };
        var isDateTimePicker = $this.hasClass("elform-datetimepicker");
        var isDatePicker = $this.hasClass("elform-datepicker");
        var isTimePicker = $this.hasClass("elform-timepicker");
        var isYearPicker = $this.hasClass("elform-yearpicker");
        var includesSeconds = $this.is("[include-seconds]");
        if (isDateTimePicker) {
            options.format = "DD/MM/YYYY HH:mm";
            if (includesSeconds) {
                options.format += ":ss";
            }
        } else if (isDatePicker) {
            options.format = "DD/MM/YYYY";
        } else if (isTimePicker) {
            options.format = "HH:mm";
            if (includesSeconds) {
                options.format += ":ss";
            }
        } else if (isYearPicker) {
            options.format = "YYYY";
            options.viewMode = "years";
        } else {
            return true;
        }
        if (!$this.is("[hide-today-button]")) {
            options.showTodayButton = true;
        }
        if (!$this.is("[hide-clear-button]")) {
            options.showClear = true;
        }
        var firstOpen = true;
        var dtPicker = $this.datetimepicker(options);
        dtPicker.on("dp.show", function () {
            if (firstOpen === true && !$(this).val()) {
                $(this).data("DateTimePicker").date(null);
                firstOpen = false;
            }
        });
        if ($this.is("[limit-range], .limit-range")) {
            try {
                if (isDateTimePicker) {
                    //var seconds = includesSeconds ? ":00" : "";
                    var secondsForTill = includesSeconds ? ":00" : "";
                    var dateFromLimit;
                    if (DateTimeRanges.DateFrom) {
                        dateFromLimit = DateTimeRanges.DateFrom;// + " " + (DateTimeRanges.TimeFrom ? DateTimeRanges.TimeFrom + seconds : "");
                        dateFromLimit = dateFromLimit.trim();
                        $this.data("DateTimePicker").minDate(dateFromLimit);
                    }
                    if (DateTimeRanges.DateTill) {
                        var dateTillLimit = (DateTimeRanges.DateTill + " " + (DateTimeRanges.TimeTill ? DateTimeRanges.TimeTill + secondsForTill : "")).trim();
                        var dateTimeTill = moment(dateTillLimit, options.format);
                        dateTimeTill = dateTimeTill.add(1, "minutes");
                        if (!dateFromLimit || moment(dateFromLimit, options.format).diff(moment(dateTimeTill, options.format)) < 0) {
                            $this.data("DateTimePicker").maxDate(dateTimeTill.format(options.format));
                        }
                    }
                } else if (isDatePicker) {
                    if (DateTimeRanges.DateFrom) {
                        $this.data("DateTimePicker").minDate(DateTimeRanges.DateFrom);
                    }
                    if (DateTimeRanges.DateTill) {
                        if (DateTimeRanges.DateFrom == DateTimeRanges.DateTill) {
                            var maxDatePlusOneDay = moment(DateTimeRanges.DateTill, options.format).add(1, "days").format(options.format);
                            $this.data("DateTimePicker").maxDate(maxDatePlusOneDay);
                            $this.on("dp.change", function () {
                                if ($(this).val() == maxDatePlusOneDay) {
                                    $(this).val(DateTimeRanges.DateTill);
                                }
                            });
                        } else {
                            $this.data("DateTimePicker").maxDate(DateTimeRanges.DateTill);
                        }
                    }
                } else if (isYearPicker) {
                    if (DateTimeRanges.DateFrom) {
                        $this.data("DateTimePicker").minDate(moment(DateTimeRanges.DateFrom, "DD/MM/YYYY").year());
                    }
                    if (DateTimeRanges.DateTill) {
                        $this.data("DateTimePicker").maxDate(moment(DateTimeRanges.DateTill, "DD/MM/YYYY").year());
                    }
                    dtPicker.on('dp.show dp.update', function () {
                        $(".datepicker-years .picker-switch")
                            .removeAttr('title')
                            .css('cursor', 'default')
                            .css('background', 'inherit')
                            .on('click', function (e) {
                                e.stopPropagation();
                            });
                    });
                }
            } catch (ex) { }
        }
    });
}