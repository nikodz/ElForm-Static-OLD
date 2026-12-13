var Workflow = function () {
	function PromptForComment(callback) {
		bootbox.prompt({
			inputType: 'textarea',
			className: 'wm-dialog-textarea-large',
			title: "საჭიროებს დასტურს. მიუთითეთ კომენტარი.",
			placeholder: "კომენტარი",
			callback: function (comment) {
				if (comment) {
					callback(comment || null);
				} else if (comment !== null) {
					return false;
				}
			}
		});
	}

	function RequestWorkflow(parameters) {
		var getData = function (level, comment) {
			var tempData = parameters.requestData;
			tempData["WorkflowRequestApproved"] = true.toString();
			tempData["WorkflowRequestLevel"] = level.toString();
			if (comment) {
				tempData["WorkflowRequestComment"] = comment;
			}
			return tempData;
		};
		var defaultAjaxOptions = {
			type: "post",
			blockUI: true,
			unblockUI: true,
		};
		var ajaxOptionsExtra = parameters.ajaxOptionsExtra ? $.extend(defaultAjaxOptions, parameters.ajaxOptionsExtra) : defaultAjaxOptions;
		$.ajax($.extend(ajaxOptionsExtra, {
			url: parameters.url,
			data: parameters.requestData,
			success: function (resp) {
				if (parameters.onFirstCallSuccessCallback) {
					var callbackResult = parameters.onFirstCallSuccessCallback(resp);
					if (callbackResult === false) {
						return;
					}
				}
				if (resp && resp.Level) {
					PromptForComment(function (comment) {
						$.ajax($.extend(ajaxOptionsExtra, {
							url: parameters.url,
							data: getData(resp.Level, comment),
							success: function (workflowCreateResult) {
								bootbox.hideAll();
								if (workflowCreateResult && workflowCreateResult.IsApproved) {
									if (parameters.successCallback) {
										parameters.successCallback(workflowCreateResult.OriginalResponse);
									}
									if (parameters.anySuccessCallback) {
										parameters.anySuccessCallback();
									}
								} else if (parameters.workflowCreatedCallback) {
									parameters.workflowCreatedCallback();
									if (parameters.anySuccessCallback) {
										parameters.anySuccessCallback();
									}
								} else {
									if (parameters.anySuccessCallback) {
										parameters.anySuccessCallback();
									}
									bootbox.alert("მოთხოვნა გაგზავნილია");
								}
							},
							error: parameters.errorCallback,
							complete: parameters.completeCallback
						}));
					});
					return false;
				} else {
					if (parameters.successCallback) {
						parameters.successCallback(resp);
					}
					if (parameters.anySuccessCallback) {
						parameters.anySuccessCallback();
					}
				}
			},
			error: parameters.errorCallback,
			complete: function (resp) {
				if (!resp || !resp.responseJSON || !resp.responseJSON.Level) {
					if (parameters.completeCallback) {
						parameters.completeCallback();
					}
				}
			}
		}));
	}

	function MakeWorkflowRequest(parameters) {
		PromptForComment(function (comment) {
			$.ajax($.extend(parameters.ajaxOptionsExtra, {
				type: "post",
				url: parameters.url,
				data: parameters.getData(comment),
				blockUI: true,
				unblockUI: true,
				success: function () {
					bootbox.hideAll();
					if (parameters.successCallback) {
						parameters.successCallback();
					} else {
						bootbox.alert("მოთხოვნა გაგზავნილია");
					}
				},
				error: parameters.errorCallback
			}));
		});
	}

	return {
		RequestWorkflow: RequestWorkflow,
		MakeWorkflowRequest: MakeWorkflowRequest
	};
}();