$(document).on('custom.before.print', function () {
    $('.addminusbefore:not(.addminusbefore-initialized)').each(function (i, e) {
        if ($(e).text().trim()) {
            $('<span> - </span>').insertBefore($(e));
            $(e).addClass("addminusbefore-initialized");
        }
    });
    $('.addminusafter:not(.addminusafter-initialized)').each(function (i, e) {
        if ($(e).text().trim()) {
            $('<span> - </span>').insertAfter($(e));
            $(e).addClass("addminusafter-initialized");
        }
    });
});

