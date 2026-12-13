function InitEPrescriptionMedicament($elements) {
    $.ajax({
        url: getUrl("EPrescription/SearchMedicaments"),
        type: "post",
        data: {
            doctorId: DocUser,
            search: search,
            place: Place
        },
        success: function (resp) {
            if (resp.success) {
                callback(resp.data);
            } else {
                PrintException(resp.message);
            }
        }
    });
}