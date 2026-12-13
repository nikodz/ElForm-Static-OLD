function InitDataPreview() {
    if (typeof (dataPreviewData) != typeof (undefined) && dataPreviewData != null && dataPreviewData.length) {
        for (var i = 0; i < dataPreviewData.length; i++) {
            var item = dataPreviewData[i];
            if (item.Section > 0) {
                var $element = $("[Preview-" + item.Section + "=" + item.Index + "_" + item.FieldId + "]");
                if ($element.length > 0) {
                    $element.text(item.FieldValue);
                }
            } else {
                var $element = $("[Preview=" + item.Index + "_" + item.FieldId + "]");
                if ($element.length > 0) {
                    $element.text(item.FieldValue);
                }
            }
        }
    }
}