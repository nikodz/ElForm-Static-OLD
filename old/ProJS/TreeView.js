function InitializeTreeViewActions($element) {
    $element.find(".wm-treeview-caret").on("click", function (event) {
        event.target.parentElement.querySelector(".wm-treeview-nested").classList.toggle("wm-treeview-active");
        event.target.classList.toggle("wm-treeview-caret-down");
    });
    $element.find(".wm-treeview-open-all").on("click", function () {
        $element.find(".wm-treeview-nested").addClass("wm-treeview-active");
        $element.find(".wm-treeview-caret").addClass("wm-treeview-caret-down");
    });
    $element.find(".wm-treeview-close-all").on("click", function () {
        $element.find(".wm-treeview-nested").removeClass("wm-treeview-active");
        $element.find(".wm-treeview-caret").removeClass("wm-treeview-caret-down");
    });
    $element.find(".wm-treeview-print").on("click", function (event) {
        var $treeview = $(event.target).parent().find("+ .wm-treeview:has(> #myUL)");
        if ($treeview && $treeview.html()) {
            var printWindow = window.open();
            printWindow.document.write("<div>"+$treeview.html()+"</div>");
            printWindow.print();
            setTimeout(function () { printWindow.close(); }, 500);
        }
    });
}